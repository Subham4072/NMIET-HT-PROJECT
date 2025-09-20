import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your Firebase config (already provided)
const firebaseConfig = {
  apiKey: "AIzaSyA6HswZMMMa66_VGgEeoazRgA0t84Yl0sQ",
  authDomain: "fir-web-61330.firebaseapp.com",
  projectId: "fir-web-61330",
  storageBucket: "fir-web-61330.firebasestorage.app",
  messagingSenderId: "146010545039",
  appId: "1:146010545039:web:c9e12d5305e9b86efc89fa",
  measurementId: "G-JT9XGCNW2D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firestore reference
export const db = getFirestore(app);
