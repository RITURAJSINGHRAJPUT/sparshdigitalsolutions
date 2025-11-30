import { db } from '../admin/js/firebase-config.js';
import { collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const TESTIMONIALS_COLLECTION = 'testimonials';

// Fetch approved testimonials and render them
export async function fetchTestimonials() {
    const track = document.querySelector('.testimonial-track');
    if (!track) return;

    try {
        const q = query(
            collection(db, TESTIMONIALS_COLLECTION),
            where('status', '==', 'approved'),
            orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            track.innerHTML = '';
            const testimonials = [];
            querySnapshot.forEach((doc) => {
                testimonials.push(doc.data());
            });

            // Render original items
            testimonials.forEach(data => {
                track.appendChild(createTestimonialCard(data));
            });

            // Initialize Carousel if we have enough items (or duplicate if few)
            initCarousel(track, testimonials);
        }

    } catch (error) {
        console.error("Error fetching testimonials:", error);
    }
}

function initCarousel(track, items) {
    // If fewer than 4 items, duplicate them to ensure we have enough to scroll
    if (items.length < 4) {
        items.forEach(data => {
            track.appendChild(createTestimonialCard(data));
        });
        // If still small, do it again
        if (items.length < 2) {
            items.forEach(data => {
                track.appendChild(createTestimonialCard(data));
                track.appendChild(createTestimonialCard(data)); // x4 total
            });
        }
    }

    // Clone all children for infinite loop
    const originalChildren = Array.from(track.children);
    originalChildren.forEach(child => {
        const clone = child.cloneNode(true);
        track.appendChild(clone);
    });

    let position = 0;
    const speed = 1; // Pixels per frame
    let isPaused = false;

    // Pause on hover
    track.parentElement.addEventListener('mouseenter', () => isPaused = true);
    track.parentElement.addEventListener('mouseleave', () => isPaused = false);

    function animate() {
        if (!isPaused) {
            position += speed;

            // Width of one set of items (half the track)
            const singleSetWidth = track.scrollWidth / 2;

            // Reset when we've scrolled past the first set
            if (position >= singleSetWidth) {
                position = 0;
            }

            track.style.transform = `translateX(-${position}px)`;
        }
        requestAnimationFrame(animate);
    }

    animate();
}

// Create HTML for a testimonial card
function createTestimonialCard(data) {
    const div = document.createElement('div');
    div.className = 'testimonial-card glass animate-fade-up';

    // Generate star rating
    const stars = '★'.repeat(data.rating) + '☆'.repeat(5 - data.rating);

    div.innerHTML = `
        <div class="testimonial-content">
            <div class="quote-icon"><i data-lucide="quote"></i></div>
            <p>"${data.message}"</p>
            <div class="stars" style="color: #fbbf24; margin-top: 0.5rem;">${stars}</div>
        </div>
        <div class="testimonial-author">
            <div class="author-avatar">
                <span class="avatar-placeholder">${getInitials(data.name)}</span>
            </div>
            <div class="author-info">
                <h4>${data.name}</h4>
                <span>${data.role}</span>
            </div>
        </div>
    `;

    // Re-initialize icons for this new element
    if (window.lucide) {
        lucide.createIcons({ root: div });
    }

    return div;
}

// Helper to get initials
function getInitials(name) {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

// Submit a new testimonial
export async function submitTestimonial(name, role, message, rating) {
    try {
        await addDoc(collection(db, TESTIMONIALS_COLLECTION), {
            name,
            role,
            message,
            rating: parseInt(rating),
            status: 'pending', // Requires admin approval
            createdAt: serverTimestamp()
        });
        return { success: true };
    } catch (error) {
        console.error("Error submitting testimonial:", error);
        return { success: false, error };
    }
}
