import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBP9irp_rRHozXVB2JIWBexv83egpj-G-Q",
  authDomain: "gemini-drive-24da3.firebaseapp.com",
  projectId: "gemini-drive-24da3",
  storageBucket: "gemini-drive-24da3.firebasestorage.app",
  messagingSenderId: "586292497537",
  appId: "1:586292497537:web:f5c1081ab8704f75915180"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
