import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAC9s8hGPONYyE5lYpW83trnkGNrnaXlVA",
  authDomain: "sign-5b66b.firebaseapp.com",
  projectId: "sign-5b66b",
  storageBucket: "sign-5b66b.firebasestorage.app",
  messagingSenderId: "901614799873",
  appId: "1:901614799873:web:128b45b3ed5692cd6f4400",
  measurementId: "G-88H40K8QR8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
});
