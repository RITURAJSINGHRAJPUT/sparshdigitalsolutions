/**
 * Data Store for Sparsh Digital Solutions
 * Handles data persistence using localStorage
 */

const DEFAULT_DATA = {
    services: [
        {
            id: '1',
            title: 'Web Development',
            description: 'Custom, high-performance websites built with modern technologies like React, Next.js, and Tailwind CSS.',
            icon: 'globe',
            link: 'web-projects.html'
        },
        {
            id: '2',
            title: 'App Development',
            description: 'Native and cross-platform mobile applications that deliver seamless user experiences on iOS and Android.',
            icon: 'smartphone',
            link: 'app-projects.html'
        },
        {
            id: '3',
            title: 'Digital Marketing',
            description: 'Data-driven strategies to boost your online presence, SEO ranking, and brand visibility.',
            icon: 'bar-chart-2',
            link: 'contact.html'
        },
        {
            id: '4',
            title: 'UI/UX Design',
            description: 'Intuitive and stunning designs that prioritize user experience and brand identity.',
            icon: 'palette',
            link: 'uiux-projects.html'
        },
        {
            id: '5',
            title: 'Graphics Designing',
            description: 'We craft creative visuals that build your brand identity. Logo, Posters, Social Media Creatives, and more.',
            icon: 'pen-tool',
            link: 'graphics-projects.html'
        }
    ],
    products: [
        {
            id: '1',
            title: 'PVC NFC Card',
            subtitle: 'Standard Edition',
            description: 'Affordable, durable, customizable smart card for students, startups, creators & professionals.',
            features: [
                'High-quality PVC material',
                'Full custom design',
                'Tap-to-share contact details',
                'QR included',
                'Long-lasting print'
            ],
            category: 'NFC Cards',
            image: 'images/pvc (5).jpg',
            images: ['images/pvc (2).jpg', 'images/pvc (3).jpg', 'images/pvc (4).jpg'],
            link: 'contact.html',
            linkText: 'Buy PVC NFC Card',
            btnClass: 'btn-primary',
            price: 499
        },
        {
            id: '2',
            title: 'Metal NFC Card',
            subtitle: 'Premium Edition',
            description: 'A luxury-style NFC card for high-end professionals, CEOs, influencers & premium brands.',
            features: [
                'Stainless steel / matte metal finish',
                'Laser engraving option',
                'Premium visuals',
                'Instant NFC sharing',
                'Highly durable'
            ],
            category: 'NFC Cards',
            image: 'images/metal (5).jpg',
            images: ['images/metal (2).jpg', 'images/metal (3).jpg', 'images/metal (4).jpg'],
            link: 'contact.html',
            linkText: 'Buy Metal NFC Card',
            btnClass: 'btn-primary',
            price: 1499
        },
        {
            id: '3',
            title: 'Team / Enterprise',
            subtitle: 'Bulk Order',
            description: 'Perfect for corporate teams, events, staff IDs, hotels, sales teams & organizations.',
            features: [
                'Unified design for all team members',
                'Dedicated admin dashboard (optional)',
                'Bulk order discount',
                'Corporate customizations',
                'QR + NFC smart integration'
            ],
            category: 'NFC Cards',
            image: 'images/ent.jpg',
            images: ['images/ent (2).jpg', 'images/ent (3).jpg', 'images/ent (4).jpg'],
            link: 'contact.html',
            linkText: 'Request Bulk Pricing',
            btnClass: 'btn-secondary',
            price: 999
        },
        {
            id: '4',
            title: 'POS App',
            subtitle: 'Business Solution',
            description: 'Streamline your sales with our smart Point of Sale application. Manage inventory, sales, and customers effortlessly.',
            features: [
                'Real-time Inventory Management',
                'Sales Analytics & Reporting',
                'Multi-store Support',
                'Secure Payment Integration',
                'User-friendly Interface'
            ],
            category: 'Software',
            image: 'images/pos (1).jpg',
            images: ['images/pos (2).jpg', 'images/pos (3).jpg', 'images/pos (4).jpg'],
            link: 'contact.html',
            linkText: 'Get POS App',
            btnClass: 'btn-primary',
            price: 4999
        },
        {
            id: '5',
            title: 'Eco Track',
            subtitle: 'Logistics Solution',
            description: 'Advanced tracking for cold storage containers. Monitor temperature and location in real-time.',
            features: [
                'GPS Location Tracking',
                'Real-time Temperature Monitoring',
                'Alert Notifications',
                'Data Logging & History',
                'Mobile App Integration'
            ],
            category: 'Software',
            image: 'images/fleet 1.jpg',
            images: ['images/fleet 2.jpg', 'images/fleet 3.jpg', 'images/fleet 4.jpg'],
            link: 'contact.html',
            linkText: 'Get Eco Track',
            btnClass: 'btn-primary',
            price: 9999
        },
        {
            id: '6',
            title: 'AgriIOT',
            subtitle: 'Smart Agriculture',
            description: 'IoT solutions for modern agriculture. Automate irrigation, monitor soil health, and increase yield.',
            features: [
                'Soil Moisture Sensors',
                'Automated Irrigation Control',
                'Weather Monitoring',
                'Crop Health Analysis',
                'Remote Management App'
            ],
            category: 'IoT',
            image: 'images/iot1.jpg',
            images: ['images/iot2.jpg', 'images/iot3.jpg', 'images/iot4.jpg'],
            link: 'contact.html',
            linkText: 'Get AgriIOT',
            btnClass: 'btn-primary',
            price: 7999
        }
    ],
    successStories: [
        {
            id: '1',
            title: 'Retail Revolution with Smart POS',
            description: 'Streamlined operations and increased checkout speed by 40% with our custom POS solution.',
            clientName: 'FreshMart',
            date: '2024-02-15',
            fullStory: 'FreshMart was struggling with slow checkout times and inventory discrepancies. We implemented our custom POS App, integrating real-time inventory management and sales analytics. The result was a 40% reduction in checkout time and a 99% accuracy in stock levels, significantly improving customer satisfaction.',
            beforeImage: 'images/1.jpg',
            afterImage: 'images/1.jpg'
        },
        {
            id: '2',
            title: 'Logistics Efficiency Boost',
            description: 'Real-time tracking and temperature monitoring reduced spoilage by 25% for FastTrack Logistics.',
            clientName: 'FastTrack Logistics',
            date: '2024-03-10',
            fullStory: 'FastTrack Logistics faced challenges with spoilage during cold chain transport. By deploying our Eco Track solution, they gained real-time visibility into temperature and location. This proactive monitoring allowed them to prevent spoilage events, reducing losses by 25% within the first quarter.',
            beforeImage: 'images/3.jpg',
            afterImage: 'images/4.jpg'
        },
        {
            id: '3',
            title: 'Smart Farming Transformation',
            description: 'IoT implementation increased crop yield by 30% through precise irrigation control.',
            clientName: 'GreenAcres',
            date: '2024-04-05',
            fullStory: 'GreenAcres wanted to optimize water usage and improve crop health. Our AgriIOT solution provided soil moisture sensors and automated irrigation control. This data-driven approach optimized water usage by 20% and increased overall crop yield by 30%, proving the value of smart agriculture.',
            beforeImage: 'images/4.jpg',
            afterImage: 'images/3.jpg'
        },
        {
            id: '4',
            title: 'Corporate Identity Upgrade',
            description: 'Unified brand identity across 500+ employees using our Enterprise NFC solutions.',
            clientName: 'TechCorp Global',
            date: '2024-01-20',
            fullStory: 'TechCorp Global needed a modern way to share contact details and maintain brand consistency. We deployed our Team / Enterprise NFC cards for their 500+ staff. The centralized admin dashboard allowed for easy management of profiles, ensuring every employee presented a unified and professional brand image.',
            beforeImage: 'images/team.jpg',
            afterImage: 'images/team.jpg'
        }
    ],
    projects: [],
    cart: []
};

class DataStore {
    constructor() {
        this.init();
    }

    init() {
        let data = JSON.parse(localStorage.getItem('sparsh_data_v1'));
        if (!data) {
            localStorage.setItem('sparsh_data_v1', JSON.stringify(DEFAULT_DATA));
        } else {
            // Force update success stories to ensure new content is visible
            data.successStories = DEFAULT_DATA.successStories;

            // Merge missing/default product entries so every product has an image and price
            if (!Array.isArray(data.products)) data.products = [];

            DEFAULT_DATA.products.forEach(defaultProd => {
                const idx = data.products.findIndex(p => p.id === defaultProd.id);
                if (idx !== -1) {
                    const prod = data.products[idx];
                    // Copy any missing or empty fields from defaults (e.g., image, price)
                    for (const key in defaultProd) {
                        // Force update image paths to fix case sensitivity issues
                        if (key === 'image' || key === 'images') {
                            prod[key] = defaultProd[key];
                        } else if (!(key in prod) || prod[key] === null || prod[key] === undefined || prod[key] === '') {
                            prod[key] = defaultProd[key];
                        }
                    }
                    data.products[idx] = prod;
                } else {
                    // Add any missing product entirely
                    data.products.push(defaultProd);
                }
            });

            // Initialize cart if missing
            if (!data.cart) data.cart = [];

            localStorage.setItem('sparsh_data_v1', JSON.stringify(data));
        }
    }

    getData() {
        return JSON.parse(localStorage.getItem('sparsh_data_v1'));
    }

    saveData(data) {
        localStorage.setItem('sparsh_data_v1', JSON.stringify(data));
        // Dispatch event for real-time updates across tabs/windows
        window.dispatchEvent(new Event('storage'));
    }

    // Generic CRUD helpers
    getItems(collection) {
        const data = this.getData();
        return data[collection] || [];
    }

    addItem(collection, item) {
        const data = this.getData();
        if (!data[collection]) data[collection] = [];
        item.id = Date.now().toString(); // Simple ID generation
        data[collection].push(item);
        this.saveData(data);
        return item;
    }

    updateItem(collection, id, updates) {
        const data = this.getData();
        if (!data[collection]) return null;

        const index = data[collection].findIndex(item => item.id === id);
        if (index !== -1) {
            data[collection][index] = { ...data[collection][index], ...updates };
            this.saveData(data);
            return data[collection][index];
        }
        return null;
    }

    deleteItem(collection, id) {
        const data = this.getData();
        if (!data[collection]) return false;

        const initialLength = data[collection].length;
        data[collection] = data[collection].filter(item => item.id !== id);

        if (data[collection].length !== initialLength) {
            this.saveData(data);
            return true;
        }
        return false;
    }

    // Cart Methods
    getCart() {
        return this.getItems('cart');
    }

    addToCart(product) {
        const data = this.getData();
        if (!data.cart) data.cart = [];

        const existingItemIndex = data.cart.findIndex(item => item.id === product.id);
        if (existingItemIndex !== -1) {
            data.cart[existingItemIndex].quantity += 1;
        } else {
            data.cart.push({ ...product, quantity: 1 });
        }
        this.saveData(data);
    }

    removeFromCart(productId) {
        const data = this.getData();
        if (!data.cart) return;
        data.cart = data.cart.filter(item => item.id !== productId);
        this.saveData(data);
    }

    updateCartQuantity(productId, quantity) {
        const data = this.getData();
        if (!data.cart) return;
        const item = data.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                this.removeFromCart(productId);
            } else {
                this.saveData(data);
            }
        }
    }

    getCartTotal() {
        const cart = this.getCart();
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    clearCart() {
        const data = this.getData();
        data.cart = [];
        this.saveData(data);
    }
}

const dataStore = new DataStore();
window.dataStore = dataStore;
