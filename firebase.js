// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
const analytics = getAnalytics(app);