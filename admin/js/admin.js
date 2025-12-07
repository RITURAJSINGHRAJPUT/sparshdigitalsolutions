import { auth, db } from './firebase-config.js';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, getDocs, query, where, orderBy, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Check authentication state
onAuthStateChanged(auth, (user) => {
    const isLoginPage = window.location.pathname.includes('login.html');

    if (user) {
        // User is signed in
        if (isLoginPage) {
            window.location.href = 'dashboard.html';
        }
    } else {
        // User is signed out
        if (!isLoginPage) {
            window.location.href = 'login.html';
        }
    }
});

// Login Handler
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const submitBtn = e.target.querySelector('button[type="submit"]');

            submitBtn.disabled = true;
            submitBtn.textContent = 'Logging in...';

            setPersistence(auth, browserSessionPersistence)
                .then(() => {
                    return signInWithEmailAndPassword(auth, email, password);
                })
                .then((userCredential) => {
                    // Signed in 
                    const user = userCredential.user;
                    console.log("Logged in as:", user.email);
                    window.location.href = 'dashboard.html';
                })
                .catch((error) => {
                    const errorCode = error.code;
                    const errorMessage = error.message;
                    console.error("Login error:", errorCode, errorMessage);
                    alert('Login failed: ' + errorMessage);
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Login';
                });
        });
    }
});

// Logout Handler
if (document.getElementById('logoutBtn')) {
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            signOut(auth).then(() => {
                // Sign-out successful.
                window.location.href = 'login.html';
            }).catch((error) => {
                // An error happened.
                console.error("Logout error:", error);
                alert('Logout failed: ' + error.message);
            });
        }
    });
}

// Dashboard Logic
let currentTab = 'services';
let editingId = null;

const SCHEMAS = {
    services: [
        { name: 'title', label: 'Title', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'icon', label: 'Icon (Lucide Name)', type: 'text' },
        { name: 'link', label: 'Link URL', type: 'text' }
    ],
    products: [
        { name: 'title', label: 'Title', type: 'text' },
        { name: 'subtitle', label: 'Subtitle', type: 'text' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'category', label: 'Category', type: 'select', options: ['NFC Cards', 'Software', 'IoT'] },
        { name: 'features', label: 'Features (comma separated)', type: 'textarea' },
        { name: 'image', label: 'Image URL', type: 'text' },
        { name: 'link', label: 'Link URL', type: 'text' },
        { name: 'linkText', label: 'Button Text', type: 'text' }
    ],
    successStories: [
        { name: 'title', label: 'Title', type: 'text' },
        { name: 'clientName', label: 'Client Name', type: 'text' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'description', label: 'Short Description', type: 'textarea' },
        { name: 'fullStory', label: 'Full Story', type: 'textarea' },
        { name: 'beforeImage', label: 'Before Image URL', type: 'text' },
        { name: 'afterImage', label: 'After Image URL', type: 'text' }
    ],
    projects: [
        { name: 'title', label: 'Title', type: 'text' },
        { name: 'clientName', label: 'Client Name', type: 'text' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'tags', label: 'Tags (comma separated)', type: 'text' },
        { name: 'image', label: 'Image URL', type: 'text' }
    ],
    testimonials: [] // Handled separately
};

function initDashboard() {
    if (!document.getElementById('contentGrid')) return;

    // Check if dataStore is available
    if (!window.dataStore) {
        console.error('DataStore not initialized');
        return;
    }

    // Sidebar Navigation
    document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            currentTab = item.dataset.tab;
            renderContent();
        });
    });

    // Add Item Button
    const addItemBtn = document.getElementById('addItemBtn');
    if (addItemBtn) {
        addItemBtn.addEventListener('click', () => {
            openModal();
        });
    }

    // Initial Render
    renderContent();
    checkAuth();
}

async function renderContent() {
    const grid = document.getElementById('contentGrid');
    const title = document.getElementById('pageTitle');
    const addItemBtn = document.getElementById('addItemBtn');

    title.textContent = currentTab.charAt(0).toUpperCase() + currentTab.slice(1).replace(/([A-Z])/g, ' $1');
    grid.innerHTML = '<p>Loading...</p>';

    // Handle Testimonials separately
    if (currentTab === 'testimonials') {
        addItemBtn.style.display = 'none'; // Cannot add testimonials manually from admin
        await renderTestimonials(grid);
        return;
    } else {
        addItemBtn.style.display = 'block';
    }

    if (!window.dataStore) return;
    const items = window.dataStore.getItems(currentTab);
    grid.innerHTML = '';

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'content-card';

        let imageHtml = '';
        if (item.afterImage || item.image) {
            imageHtml = `<img src="${item.afterImage || item.image}" class="card-image" alt="${item.title}">`;
        } else if (item.icon) {
            imageHtml = `<div class="card-image" style="display:flex;align-items:center;justify-content:center;font-size:2rem;color:var(--text-muted);"><i data-lucide="${item.icon}"></i></div>`;
        }

        card.innerHTML = `
            ${imageHtml}
            <div class="card-body">
                <h3 class="card-title">${item.title}</h3>
                <p class="card-desc">${item.description || ''}</p>
                <div class="card-actions">
                    <button class="btn btn-sm btn-outline" onclick="editItem('${item.id}')">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteItem('${item.id}')">Delete</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    if (window.lucide) {
        lucide.createIcons();
    }
}

async function renderTestimonials(grid) {
    try {
        const q = query(
            collection(db, 'testimonials'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);

        grid.innerHTML = '';
        if (querySnapshot.empty) {
            grid.innerHTML = '<p>No pending testimonials.</p>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const card = document.createElement('div');
            card.className = 'content-card';
            card.innerHTML = `
                <div class="card-body">
                    <h3 class="card-title">${data.name}</h3>
                    <p class="card-desc" style="font-size: 0.9rem; color: var(--primary);">${data.role}</p>
                    <p class="card-desc">"${data.message}"</p>
                    <div class="stars" style="color: #fbbf24; margin: 0.5rem 0;">${'★'.repeat(data.rating)}</div>
                    <div class="card-actions">
                        <button class="btn btn-sm btn-primary" onclick="approveTestimonial('${doc.id}')">Approve</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteTestimonial('${doc.id}')">Delete</button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (error) {
        console.error("Error fetching testimonials:", error);
        grid.innerHTML = `<p style="color:red;">Error loading testimonials: ${error.message}</p>`;
    }
}

window.approveTestimonial = async function (id) {
    if (!confirm('Approve this testimonial?')) return;
    try {
        await updateDoc(doc(db, 'testimonials', id), {
            status: 'approved'
        });
        renderContent(); // Refresh
    } catch (error) {
        alert('Error approving testimonial: ' + error.message);
    }
};

window.deleteTestimonial = async function (id) {
    if (!confirm('Delete this testimonial?')) return;
    try {
        await deleteDoc(doc(db, 'testimonials', id));
        renderContent(); // Refresh
    } catch (error) {
        alert('Error deleting testimonial: ' + error.message);
    }
};

function openModal(item = null) {
    const modal = document.getElementById('itemModal');
    const form = document.getElementById('itemForm');
    const title = document.getElementById('modalTitle');
    const schema = SCHEMAS[currentTab];

    editingId = item ? item.id : null;
    title.textContent = item ? 'Edit Item' : 'Add New Item';
    form.innerHTML = '';

    schema.forEach(field => {
        const div = document.createElement('div');
        div.className = 'form-group';

        const label = document.createElement('label');
        label.className = 'form-label';
        label.textContent = field.label;

        let input;
        if (field.type === 'textarea') {
            input = document.createElement('textarea');
            input.rows = 4;
        } else if (field.type === 'select') {
            input = document.createElement('select');
            field.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                input.appendChild(option);
            });
        } else {
            input = document.createElement('input');
            input.type = field.type;
        }

        input.className = 'form-input';
        input.id = field.name;

        if (item) {
            let value = item[field.name];
            if (Array.isArray(value)) value = value.join(', ');
            input.value = value || '';
        }

        div.appendChild(label);
        div.appendChild(input);
        form.appendChild(div);
    });

    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('itemModal').classList.remove('active');
    editingId = null;
}
window.closeModal = closeModal;

window.editItem = function (id) {
    if (!window.dataStore) return;
    const item = window.dataStore.getItems(currentTab).find(i => i.id === id);
    if (item) openModal(item);
};

window.deleteItem = function (id) {
    if (confirm('Are you sure you want to delete this item?')) {
        if (!window.dataStore) return;
        window.dataStore.deleteItem(currentTab, id);
        renderContent();
    }
};

window.saveItem = function () {
    const schema = SCHEMAS[currentTab];
    const data = {};

    schema.forEach(field => {
        const input = document.getElementById(field.name);
        let value = input.value;

        if (field.name === 'features' || field.name === 'tags') {
            value = value.split(',').map(s => s.trim()).filter(s => s);
        }

        data[field.name] = value;
    });

    if (!window.dataStore) return;

    if (editingId) {
        window.dataStore.updateItem(currentTab, editingId, data);
    } else {
        window.dataStore.addItem(currentTab, data);
    }

    closeModal();
    renderContent();
};

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}
