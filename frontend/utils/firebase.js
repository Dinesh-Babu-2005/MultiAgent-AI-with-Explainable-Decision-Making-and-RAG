// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "multiagentai-4fcc6.firebaseapp.com",
  projectId: "multiagentai-4fcc6",
  storageBucket: "multiagentai-4fcc6.firebasestorage.app",
  messagingSenderId: "1013249817755",
  appId: "1:1013249817755:web:0e9752f4f29cefa68dda3e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig)
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()