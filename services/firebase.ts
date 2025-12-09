import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBrAO2Hysx6hE6tvzjJcFzlICWlrqeGpYQ",
  authDomain: "call2proposal-generator.firebaseapp.com",
  projectId: "call2proposal-generator",
  storageBucket: "call2proposal-generator.firebasestorage.app",
  messagingSenderId: "797334704090",
  appId: "1:797334704090:web:d1be71469d824235d23ae3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
// Initialize Storage with the explicit bucket URL as requested
export const storage = getStorage(app, "gs://call2proposal-generator.firebasestorage.app");