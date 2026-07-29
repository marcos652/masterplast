import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBMYkG-UJaMseVf42S55ULtRQUHdvmDAP4",
  authDomain: "masterplast-c3ffb.firebaseapp.com",
  projectId: "masterplast-c3ffb",
  storageBucket: "masterplast-c3ffb.firebasestorage.app",
  messagingSenderId: "917210248128",
  appId: "1:917210248128:web:f0704244807793e2278e25",
  measurementId: "G-1P8JQY797G"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
