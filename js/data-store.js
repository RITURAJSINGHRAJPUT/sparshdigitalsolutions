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
            image: 'https://via.placeholder.com/300x200?text=PVC+NFC+Card',
            link: 'contact.html',
            linkText: 'Buy PVC NFC Card',
            btnClass: 'btn-primary'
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
            image: 'https://via.placeholder.com/300x200?text=Metal+NFC+Card',
            link: 'contact.html',
            linkText: 'Buy Metal NFC Card',
            btnClass: 'btn-primary'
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
            image: 'https://via.placeholder.com/300x200?text=Team+Enterprise',
            link: 'contact.html',
            linkText: 'Request Bulk Pricing',
            btnClass: 'btn-secondary'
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
            image: 'https://via.placeholder.com/300x200?text=POS+App',
            link: 'contact.html',
            linkText: 'Get POS App',
            btnClass: 'btn-primary'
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
            image: 'https://via.placeholder.com/300x200?text=Eco+Track',
            link: 'contact.html',
            linkText: 'Get Eco Track',
            btnClass: 'btn-primary'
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
            image: 'https://via.placeholder.com/300x200?text=AgriIOT',
            link: 'contact.html',
            linkText: 'Get AgriIOT',
            btnClass: 'btn-primary'
        }
    ],
    successStories: [
        {
            id: '1',
            title: 'Digital Transformation for TechStart',
            description: 'Complete overhaul of digital presence leading to 200% increase in leads.',
            clientName: 'TechStart Inc.',
            date: '2023-11-15',
            fullStory: 'TechStart Inc. approached us with a legacy system that was holding them back. We implemented a modern web architecture...',
            beforeImage: 'https://via.placeholder.com/400x300?text=Before',
            afterImage: 'https://via.placeholder.com/400x300?text=After'
        },
        {
            id: '2',
            title: 'E-commerce Growth for FashionHub',
            description: 'Implemented a custom Shopify solution that boosted sales by 150%.',
            clientName: 'FashionHub',
            date: '2024-01-20',
            fullStory: 'FashionHub needed a scalable e-commerce platform. We migrated them to Shopify Plus and customized the theme...',
            beforeImage: 'https://via.placeholder.com/400x300?text=Before',
            afterImage: 'https://via.placeholder.com/400x300?text=After'
        }
    ],
    projects: []
};

class DataStore {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('sparsh_data')) {
            localStorage.setItem('sparsh_data', JSON.stringify(DEFAULT_DATA));
        }
    }

    getData() {
        return JSON.parse(localStorage.getItem('sparsh_data'));
    }

    saveData(data) {
        localStorage.setItem('sparsh_data', JSON.stringify(data));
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
}

const dataStore = new DataStore();
window.dataStore = dataStore;
