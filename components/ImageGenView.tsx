import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { Sparkles, Download, Image as ImageIcon, Loader } from 'lucide-react';

export const ImageGenView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setGeneratedImage(null);
    try {
      const base64Image = await generateImage(prompt, aspectRatio);
      setGeneratedImage(base64Image);
    } catch (e) {
      alert("Failed to generate image");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 p-4">
      {/* Controls */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 h-full flex flex-col">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Sparkles className="text-purple-400" />
                Creative Studio
            </h3>
            
            <div className="space-y-4 flex-1">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Prompt</label>
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="A futuristic city with flying cars, neon lights, cyberpunk style..."
                        className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Aspect Ratio</label>
                    <div className="grid grid-cols-3 gap-2">
                        {['1:1', '16:9', '9:16'].map(ratio => (
                            <button
                                key={ratio}
                                onClick={() => setAspectRatio(ratio)}
                                className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all ${
                                    aspectRatio === ratio 
                                    ? 'bg-purple-600 border-purple-500 text-white'
                                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'
                                }`}
                            >
                                {ratio}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            
            <button
                onClick={handleGenerate}
                disabled={loading || !prompt}
                className="mt-6 w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl font-bold text-white shadow-lg shadow-purple-900/30 hover:shadow-purple-900/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {loading ? <Loader className="animate-spin" /> : <Sparkles />}
                Generate
            </button>
        </div>
      </div>

      {/* Result Area */}
      <div className="flex-1 bg-slate-900 rounded-2xl border border-slate-700 flex items-center justify-center p-6 relative overflow-hidden group">
          {generatedImage ? (
              <div className="relative max-w-full max-h-full flex justify-center items-center">
                  <img src={generatedImage} alt="Generated" className="max-w-full max-h-[80vh] rounded-lg shadow-2xl object-contain" />
                  <a 
                    href={generatedImage} 
                    download={`gemini-${Date.now()}.png`}
                    className="absolute top-4 right-4 p-3 bg-black/50 hover:bg-black/70 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Download Image"
                  >
                      <Download size={24} />
                  </a>
              </div>
          ) : (
              <div className="text-center text-slate-600">
                  {loading ? (
                      <div className="flex flex-col items-center gap-4">
                          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
                          <p className="animate-pulse">Dreaming...</p>
                      </div>
                  ) : (
                      <div className="flex flex-col items-center gap-4">
                          <ImageIcon size={64} className="opacity-20" />
                          <p>Enter a prompt to start creating</p>
                      </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};