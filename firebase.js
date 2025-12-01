// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyABbzOdzossNVa1Ye3b5JQejN8YZJo8Zb0",
  authDomain: "restaurante-menu-740ab.firebaseapp.com",
  projectId: "restaurante-menu-740ab",
  storageBucket: "restaurante-menu-740ab.firebasestorage.app",
  messagingSenderId: "604134962638",
  appId: "1:604134962638:web:ea04241429e4e69ac3a79f",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
