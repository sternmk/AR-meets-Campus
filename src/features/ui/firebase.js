// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC_PCMH8i0N7QKVWunSnV3sZMJ11Wa0ccg",
  authDomain: "campus-mit-kuss.firebaseapp.com",
  projectId: "campus-mit-kuss",
  storageBucket: "campus-mit-kuss.firebasestorage.app",
  messagingSenderId: "802500298514",
  appId: "1:802500298514:web:0a8c677940cf81da9715cb",
};

// Initialize Firebase (prevent multiple initializations)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
