import { auth, db } from './firebase-config.js';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    setPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
    doc,
    setDoc,
    getDoc,
    collection,
    addDoc,
    query,
    where,
    getDocs,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Auth State Monitor
// Auth State Monitor
onAuthStateChanged(auth, async (user) => {
    // Desktop Elements
    const loginLink = document.getElementById('nav-login-link');
    const logoutBtn = document.getElementById('nav-logout-btn');
    const profileLink = document.getElementById('nav-profile-link');

    // Mobile Elements
    const mobileLoginLink = document.getElementById('mobile-login-link');
    const mobileLogoutBtn = document.getElementById('mobile-logout-btn');
    const mobileProfileLink = document.getElementById('mobile-profile-link');

    if (user) {
        // User is signed in
        console.log('User signed in:', user.email);

        // Hide Login, Show Logout/Profile
        if (loginLink) loginLink.style.display = 'none';
        if (mobileLoginLink) mobileLoginLink.style.display = 'none';

        if (logoutBtn) {
            logoutBtn.style.display = 'inline-block';
            logoutBtn.onclick = logoutUser;
        }
        if (mobileLogoutBtn) {
            mobileLogoutBtn.style.display = 'block'; // Block for mobile menu
            mobileLogoutBtn.onclick = logoutUser;
        }

        if (profileLink) profileLink.style.display = 'inline-block';
        if (mobileProfileLink) mobileProfileLink.style.display = 'block';

        // Check if on login/register page, redirect to checkout or home
        const path = window.location.pathname;
        if (path.includes('login.html')) {
            const params = new URLSearchParams(window.location.search);
            const redirect = params.get('redirect') || 'index.html';
            window.location.href = redirect;
        }
    } else {
        // User is signed out
        console.log('User signed out');

        // Show Login, Hide Logout/Profile
        if (loginLink) loginLink.style.display = 'inline-block';
        if (mobileLoginLink) mobileLoginLink.style.display = 'block';

        if (logoutBtn) logoutBtn.style.display = 'none';
        if (mobileLogoutBtn) mobileLogoutBtn.style.display = 'none';

        if (profileLink) profileLink.style.display = 'none';
        if (mobileProfileLink) mobileProfileLink.style.display = 'none';
    }
});

// Register User
export async function registerUser(email, password, name, phone) {
    try {
        await setPersistence(auth, browserSessionPersistence);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update Profile Display Name
        await updateProfile(user, { displayName: name });

        // Store additional details in Firestore
        await setDoc(doc(db, "users", user.uid), {
            name: name,
            email: email,
            phone: phone,
            createdAt: new Date().toISOString()
        });

        return user;
    } catch (error) {
        console.error("Registration Error:", error);
        throw error;
    }
}

// Login User
export async function loginUser(email, password) {
    try {
        await setPersistence(auth, browserSessionPersistence);
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
    } catch (error) {
        console.error("Login Error:", error);
        throw error;
    }
}

// Logout User
export async function logoutUser() {
    try {
        if (confirm('Are you sure you want to logout?')) {
            await signOut(auth);
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error("Logout Error:", error);
        alert('Logout failed: ' + error.message);
    }
}

// Save Order
export async function saveOrder(orderData) {
    try {
        const docRef = await addDoc(collection(db, "orders"), {
            ...orderData,
            createdAt: new Date().toISOString()
        });
        console.log("Order written with ID: ", docRef.id);
        return docRef.id;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
}

// Get User Orders
export async function getUserOrders(userId) {
    try {
        const q = query(collection(db, "orders"), where("userId", "==", userId));
        // Note: orderBy might require an index, so we might sort client-side if it fails
        const querySnapshot = await getDocs(q);
        const orders = [];
        querySnapshot.forEach((doc) => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        // Sort by date desc
        return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (e) {
        console.error("Error getting orders: ", e);
        throw e;
    }
}

// Check Auth for Protected Routes
export function checkAuthProtection() {
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            const currentPage = window.location.pathname.split('/').pop();
            window.location.href = `login.html?redirect=${currentPage}`;
        }
    });
}
