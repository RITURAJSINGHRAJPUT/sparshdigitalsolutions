import { db, storage, auth } from './firebase-config.js';
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'login.html';
    } else {
        initDashboard();
    }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    signOut(auth).then(() => {
        window.location.href = 'login.html';
    });
});

let currentTab = 'analytics';
let unsubscribe;

function initDashboard() {
    setupTabs();
    setupModals();
    loadContent(currentTab);
}

function setupTabs() {
    // Only one tab now, but keeping structure if we add more later
    document.querySelectorAll('.nav-item[data-tab]').forEach(item => {
        item.addEventListener('click', (e) => {
            // Update active state
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            e.currentTarget.classList.add('active');

            // Update content
            currentTab = e.currentTarget.dataset.tab;
            loadContent(currentTab);
        });
    });

    document.getElementById('addItemBtn').addEventListener('click', () => {
        openModal(currentTab);
    });
}

function setupModals() {
    // Story Form
    document.getElementById('storyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleStorySubmit();
    });

    // Expose closeModal to window for HTML onclick
    window.closeModal = (modalId) => {
        document.getElementById(modalId).classList.remove('active');
    };
}

function openModal(type, data = null) {
    // Removed type check as we only have one modal now
    console.log('Opening modal for:', type, data);

    const modalId = 'storyModal';
    const modal = document.getElementById(modalId);
    modal.classList.add('active');

    // Reset form or populate data
    document.getElementById('storyId').value = data ? data.id : '';
    document.getElementById('storyTitle').value = data ? data.name : ''; // Mapped to name
    document.getElementById('storyDescription').value = data ? data.message : ''; // Mapped to message
    document.getElementById('storyStatus').value = data ? (data.status || 'pending') : 'pending'; // Status
    document.getElementById('storyModalTitle').textContent = data ? 'Edit Testimonial' : 'Add Testimonial';
}
async function loadContent(tab) {
    console.log(`Loading content for tab: ${tab}`);
    const grid = document.getElementById('contentGrid');
    const pageTitle = document.getElementById('pageTitle');
    const addItemBtn = document.getElementById('addItemBtn');

    grid.innerHTML = '<div class="loading">Loading...</div>';

    // Update Header and Content
    if (tab === 'analytics') {
        pageTitle.textContent = 'Analytics';
        addItemBtn.style.display = 'none';
        loadAnalytics(grid);
        return;
    } else if (tab === 'users') {
        pageTitle.textContent = 'Users';
        addItemBtn.style.display = 'none';
        loadUsers(grid);
        return;
    } else if (tab === 'orders') {
        pageTitle.textContent = 'Orders';
        addItemBtn.style.display = 'none';
        loadOrders(grid);
        return;
    } else if (tab === 'successStories') {
        pageTitle.textContent = 'Testimonials';
        addItemBtn.style.display = 'flex';
    }

    let collectionName = 'testimonials';
    console.log(`Querying collection: ${collectionName}`);

    // Unsubscribe from previous listener if exists
    if (unsubscribe) {
        console.log("Unsubscribing from previous listener");
        unsubscribe();
    }

    try {
        const q = collection(db, collectionName);
        unsubscribe = onSnapshot(q, (querySnapshot) => {
            console.log(`Snapshot received. Docs count: ${querySnapshot.size}`);
            grid.innerHTML = '';

            if (querySnapshot.empty) {
                console.log("Snapshot is empty");
                grid.innerHTML = '<div class="no-data">No testimonials found.</div>';
                return;
            }

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                data.id = doc.id;
                const card = createCard(tab, data);
                grid.appendChild(card);
            });

            // Re-initialize Lucide icons
            if (window.lucide) {
                lucide.createIcons();
            }
        }, (error) => {
            console.error("Error getting documents: ", error);
            grid.innerHTML = `<div class="error">Error loading data: ${error.message}</div>`;
        });

    } catch (error) {
        console.error("Error setting up listener:", error);
        grid.innerHTML = `<div class="error">Error loading data: ${error.message}</div>`;
    }
}

async function fetchCollectionCount(collectionName) {
    try {
        const querySnapshot = await getDocs(collection(db, collectionName));
        return querySnapshot.size;
    } catch (error) {
        console.warn(`Error fetching count for ${collectionName}:`, error);
        return 0;
    }
}

async function loadAnalytics(grid) {
    try {
        // Fetch Firestore counts
        const [usersCount, ordersCount, totalRevenue] = await Promise.all([
            fetchCollectionCount('users'),
            fetchCollectionCount('orders'),
            fetchTotalRevenue()
        ]);

        // Fetch LocalStorage counts (Products & Services)
        let productsCount = 0;
        let servicesCount = 0;

        try {
            const localData = JSON.parse(localStorage.getItem('sparsh_data_v1'));
            if (localData) {
                productsCount = localData.products ? localData.products.length : 0;
                servicesCount = localData.services ? localData.services.length : 0;
            }
        } catch (e) {
            console.warn("Error reading LocalStorage for analytics:", e);
        }

        grid.innerHTML = `
            <div class="stat-card">
                <div class="icon-wrapper"><i data-lucide="users"></i></div>
                <h3>Total Users</h3>
                <div class="value">${usersCount}</div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper"><i data-lucide="package"></i></div>
                <h3>Total Products</h3>
                <div class="value">${productsCount}</div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper"><i data-lucide="briefcase"></i></div>
                <h3>Total Services</h3>
                <div class="value">${servicesCount}</div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper"><i data-lucide="shopping-cart"></i></div>
                <h3>Total Orders</h3>
                <div class="value">${ordersCount}</div>
            </div>
            <div class="stat-card">
                <div class="icon-wrapper"><i data-lucide="indian-rupee"></i></div>
                <h3>Total Revenue</h3>
                <div class="value">₹${totalRevenue.toLocaleString()}</div>
            </div>
        `;

        if (window.lucide) {
            lucide.createIcons();
        }
    } catch (error) {
        console.error("Error loading analytics:", error);
        grid.innerHTML = `<div class="error">Error loading analytics: ${error.message}</div>`;
    }
}

async function fetchTotalRevenue() {
    try {
        const querySnapshot = await getDocs(collection(db, 'orders'));
        let total = 0;
        querySnapshot.forEach(doc => {
            const data = doc.data();
            total += Number(data.totalAmount || data.amount || 0);
        });
        return total;
    } catch (error) {
        console.warn("Error fetching revenue:", error);
        return 0;
    }
}

async function loadUsers(container) {
    try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        if (querySnapshot.empty) {
            container.innerHTML = '<div class="no-data">No users found.</div>';
            return;
        }

        container.innerHTML = ''; // Clear container

        querySnapshot.forEach(doc => {
            const data = doc.data();

            // Handle Date
            let dateStr = 'N/A';
            if (data.createdAt) {
                if (data.createdAt.seconds) {
                    dateStr = new Date(data.createdAt.seconds * 1000).toLocaleDateString();
                } else {
                    dateStr = new Date(data.createdAt).toLocaleDateString();
                }
            }

            const card = document.createElement('div');
            card.className = 'dashboard-card user-card';
            card.innerHTML = `
                <div class="card-content">
                    <div class="card-header">
                        <div class="icon-wrapper"><i data-lucide="user"></i></div>
                        <span class="role-badge">${data.role || 'User'}</span>
                    </div>
                    <h3>${data.name || 'N/A'}</h3>
                    <p class="email">${data.email || 'N/A'}</p>
                    <div class="card-footer">
                        <span class="label">Joined</span>
                        <span class="value">${dateStr}</span>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });

        if (window.lucide) {
            lucide.createIcons();
        }
    } catch (error) {
        console.error("Error loading users:", error);
        container.innerHTML = `<div class="error">Error loading users: ${error.message}</div>`;
    }
}

async function loadOrders(container) {
    try {
        const querySnapshot = await getDocs(collection(db, 'orders'));
        if (querySnapshot.empty) {
            container.innerHTML = '<div class="no-data">No orders found.</div>';
            return;
        }

        container.innerHTML = ''; // Clear container

        querySnapshot.forEach(doc => {
            const data = doc.data();

            // Handle Date
            let dateStr = 'N/A';
            if (data.createdAt) {
                if (data.createdAt.seconds) {
                    dateStr = new Date(data.createdAt.seconds * 1000).toLocaleDateString();
                } else {
                    dateStr = new Date(data.createdAt).toLocaleDateString();
                }
            }

            // Handle Customer Name
            const customerName = data.shippingDetails?.name || data.customerName || 'Guest';
            const currentStatus = data.status || 'Pending';

            const card = document.createElement('div');
            card.className = 'dashboard-card order-card';
            card.innerHTML = `
                <div class="card-content">
                    <div class="card-header">
                        <span class="order-id">#${doc.id.substring(0, 8)}</span>
                        <select class="status-select status-${currentStatus.toLowerCase()}" data-id="${doc.id}">
                            <option value="Pending" ${currentStatus === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Processing" ${currentStatus === 'Processing' ? 'selected' : ''}>Processing</option>
                            <option value="Shipped" ${currentStatus === 'Shipped' ? 'selected' : ''}>Shipped</option>
                            <option value="Delivered" ${currentStatus === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="Cancelled" ${currentStatus === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </div>
                    <h3>${customerName}</h3>
                    <div class="amount">₹${data.totalAmount || data.amount || 0}</div>
                    <div class="card-footer">
                        <span class="label">Date</span>
                        <span class="value">${dateStr}</span>
                    </div>
                </div>
            `;

            // Add change listener
            const select = card.querySelector('.status-select');
            select.addEventListener('change', (e) => updateOrderStatus(doc.id, e.target.value, e.target));

            container.appendChild(card);
        });

        if (window.lucide) {
            lucide.createIcons();
        }
    } catch (error) {
        console.error("Error loading orders:", error);
        container.innerHTML = `<div class="error">Error loading orders: ${error.message}</div>`;
    }
}

async function updateOrderStatus(orderId, newStatus, selectElement) {
    const originalStatus = selectElement.getAttribute('data-original') || 'Pending';

    // Visual feedback
    selectElement.disabled = true;
    selectElement.style.opacity = '0.7';

    try {
        await updateDoc(doc(db, "orders", orderId), {
            status: newStatus,
            updatedAt: new Date()
        });

        // Update class for color
        selectElement.className = `status-select status-${newStatus.toLowerCase()}`;
        selectElement.setAttribute('data-original', newStatus);

    } catch (error) {
        console.error("Error updating status:", error);
        alert("Failed to update status: " + error.message);
        selectElement.value = originalStatus; // Revert
    } finally {
        selectElement.disabled = false;
        selectElement.style.opacity = '1';
    }
}


function createCard(type, data) {
    const div = document.createElement('div');
    div.className = 'dashboard-card';

    const title = data.name || 'Untitled';
    const description = data.message || 'No description';
    const status = data.status || 'pending';
    const statusClass = `status-${status.toLowerCase()}`;

    div.innerHTML = `
        <div class="card-content">
            <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:0.5rem;">
                <h3>${title}</h3>
                <span class="status-badge ${statusClass}">${status}</span>
            </div>
            <p class="description">${description.substring(0, 100)}...</p>
            <div class="card-actions">
                <button class="btn-icon edit-btn"><i data-lucide="edit-2"></i></button>
                <button class="btn-icon delete-btn"><i data-lucide="trash-2"></i></button>
            </div>
        </div>
    `;

    div.querySelector('.edit-btn').addEventListener('click', () => {
        console.log('Edit clicked for:', data.id);
        openModal(type, data);
    });
    div.querySelector('.delete-btn').addEventListener('click', () => deleteItem(type, data.id, data));

    return div;
}

async function handleStorySubmit() {
    const id = document.getElementById('storyId').value;
    const name = document.getElementById('storyTitle').value;
    const message = document.getElementById('storyDescription').value;
    const status = document.getElementById('storyStatus').value;

    const btn = document.querySelector('#storyForm button[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
        const data = {
            name,
            message,
            status,
            updatedAt: new Date()
        };

        if (id) {
            await updateDoc(doc(db, "testimonials", id), data);
        } else {
            data.createdAt = new Date();
            await addDoc(collection(db, "testimonials"), data);
        }

        closeModal('storyModal');
    } catch (error) {
        console.error("Error saving testimonial:", error);
        alert("Error saving testimonial: " + error.message);
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}

async function deleteItem(type, id, data) {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
        await deleteDoc(doc(db, "testimonials", id));
        // No need to call loadContent manually
    } catch (error) {
        console.error("Error deleting item:", error);
        alert("Error deleting item: " + error.message);
    }
}
