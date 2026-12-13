
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCC2pM-zbEBfQtbQcoKhTyNP8NsRg11lhI",
  authDomain: "eventify-f954d.firebaseapp.com",
  projectId: "eventify-f954d",
  storageBucket: "eventify-f954d.firebasestorage.app",
  messagingSenderId: "997810406034",
  appId: "1:997810406034:web:62e6bab7c59c1e01ec5c4b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
