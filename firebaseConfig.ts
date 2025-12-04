import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";

// ------------------------------------------------------------------
// 說明：
// 1. 請將下方 firebaseConfig 物件中的內容，替換為您從 Firebase Console 複製的內容。
// 2. 確保字串都有用引號包起來。
// ------------------------------------------------------------------

const firebaseConfig = {
  apiKey: "AIzaSyBhervpbZu9PQr13So3NWtRaeje8V7JNK0",
  authDomain: "pppr-fc7c8.firebaseapp.com",
  projectId: "pppr-fc7c8",
  storageBucket: "pppr-fc7c8.firebasestorage.app",
  messagingSenderId: "1093375356850",
  appId: "1:1093375356850:web:bb706a62b60102afb6beab",
  measurementId: "G-31Q4516BZV"
};

// Initialize Firebase (Namespaced API via Compat libraries)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const app = firebase.app();
export const auth = app.auth();
export const db = app.firestore();

export default app;