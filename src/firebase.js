import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAVhS_qT358DrgxQCG88MN3mh_iScniGUI",
  authDomain: "logogame-98a1e.firebaseapp.com",
  databaseURL: "https://logogame-98a1e-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "logogame-98a1e",
  storageBucket: "logogame-98a1e.firebasestorage.app",
  messagingSenderId: "987157104385",
  appId: "1:987157104385:web:236bbdd7cd71547f93bd00"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);