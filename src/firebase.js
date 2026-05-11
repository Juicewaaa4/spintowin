import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDHBdxneot-cgLf464gIH7wvY_UPAVQkbc",
  authDomain: "roleta-f88b3.firebaseapp.com",
  projectId: "roleta-f88b3",
  storageBucket: "roleta-f88b3.firebasestorage.app",
  messagingSenderId: "388012768619",
  appId: "1:388012768619:web:36ced36f07059dda36e02e",
  measurementId: "G-NDJYW7GYPW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
