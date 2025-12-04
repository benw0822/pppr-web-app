import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createPCM16Blob, base64ToUint8Array, decodeAudioData } from "./audioUtils";

const API_KEY = process.env.API_KEY || '';

// Singleton instance to be reused
let aiInstance: GoogleGenAI | null = null;

export const getGeminiClient = () => {
  if (!aiInstance) {
    if (!API_KEY) {
      console.error("API Key is missing!");
    }
    aiInstance = new GoogleGenAI({ apiKey: API_KEY });
  }
  return aiInstance;
};

// --- CHAT SERVICE ---
export const streamChatResponse = async (
  history: { role: 'user' | 'model'; parts: { text?: string; inlineData?: any }[] }[],
  newMessage: string,
  image: string | undefined,
  onChunk: (text: string) => void
) => {
  const ai = getGeminiClient();
  const model = "gemini-2.5-flash";

  // Prepare contents from history
  const contents = history.map(msg => ({
    role: msg.role,
    parts: msg.parts
  }));

  // Add new message
  const newParts: any[] = [{ text: newMessage }];
  if (image) {
    // Remove data:image/png;base64, prefix if present
    const base64Data = image.split(',')[1] || image;
    const mimeType = image.match(/data:([^;]+);/)?.[1] || 'image/jpeg';
    newParts.unshift({
      inlineData: {
        mimeType: mimeType,
        data: base64Data
      }
    });
  }

  // We use sendMessageStream via a Chat session for context, or generateContentStream if stateless.
  // Using Chat for history management.
  const chat = ai.chats.create({
    model: model,
    history: contents, 
  });

  const result = await chat.sendMessageStream({
    message: newParts // Use message parameter for multimodal input in chat
  });

  for await (const chunk of result) {
    if (chunk.text) {
      onChunk(chunk.text);
    }
  }
};

// --- IMAGE GEN SERVICE ---
export const generateImage = async (prompt: string, aspectRatio: string = "1:1") => {
  const ai = getGeminiClient();
  const model = "gemini-2.5-flash-image";

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any, 
      }
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

// --- LIVE API SERVICE ---
export class LiveSession {
  private inputContext: AudioContext | null = null;
  private outputContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private processor: ScriptProcessorNode | null = null;
  private sessionPromise: Promise<any> | null = null;
  private nextStartTime = 0;
  private activeSources = new Set<AudioBufferSourceNode>();
  private onStatusChange: (status: string) => void;

  constructor(onStatusChange: (status: string) => void) {
    this.onStatusChange = onStatusChange;
  }

  async connect() {
    this.onStatusChange('CONNECTING');
    try {
      const ai = getGeminiClient();
      
      this.inputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      this.sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "You are a helpful, concise, and friendly AI assistant."
        },
        callbacks: {
          onopen: this.handleOpen.bind(this),
          onmessage: this.handleMessage.bind(this),
          onclose: () => this.onStatusChange('DISCONNECTED'),
          onerror: (e) => {
             console.error(e);
             this.onStatusChange('ERROR');
          },
        }
      });
    } catch (err) {
      console.error("Live connection failed", err);
      this.onStatusChange('ERROR');
    }
  }

  private handleOpen() {
    this.onStatusChange('CONNECTED');
    if (!this.inputContext || !this.stream || !this.sessionPromise) return;

    const source = this.inputContext.createMediaStreamSource(this.stream);
    this.processor = this.inputContext.createScriptProcessor(4096, 1, 1);
    
    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = createPCM16Blob(inputData);
      
      this.sessionPromise?.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    source.connect(this.processor);
    this.processor.connect(this.inputContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
    const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    
    if (audioData && this.outputContext) {
      this.nextStartTime = Math.max(this.nextStartTime, this.outputContext.currentTime);
      
      const audioBuffer = await decodeAudioData(
        base64ToUint8Array(audioData),
        this.outputContext,
        24000,
        1
      );

      const source = this.outputContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputContext.destination);
      
      source.addEventListener('ended', () => {
        this.activeSources.delete(source);
      });

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.activeSources.add(source);
    }

    if (message.serverContent?.interrupted) {
      this.stopAudio();
    }
  }

  private stopAudio() {
    this.activeSources.forEach(source => source.stop());
    this.activeSources.clear();
    this.nextStartTime = 0;
  }

  async disconnect() {
    this.stopAudio();
    this.processor?.disconnect();
    this.stream?.getTracks().forEach(t => t.stop());
    await this.inputContext?.close();
    await this.outputContext?.close();
    
    if (this.sessionPromise) {
      const session = await this.sessionPromise;
      session.close();
    }
    
    this.onStatusChange('DISCONNECTED');
  }
}