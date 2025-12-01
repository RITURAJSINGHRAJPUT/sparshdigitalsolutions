// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAoXd86AR6avsbm-HTKUh9ulPL46EOF9ho",
    authDomain: "sparshdigitalsolutions-33185.firebaseapp.com",
    projectId: "sparshdigitalsolutions-33185",
    storageBucket: "sparshdigitalsolutions-33185.firebasestorage.app",
    messagingSenderId: "347657817034",
    appId: "1:347657817034:web:a8bdbf47b246af553b1d33"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };
