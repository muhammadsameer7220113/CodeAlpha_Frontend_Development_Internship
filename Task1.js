/* ============================================
   LUMINA GALLERY - JavaScript
   CodeAlpha Internship - Task 1
   ============================================ */

// Gallery Data
const galleryData = [
    { id: 1, src: 'https://picsum.photos/id/1015/800/600', title: 'Misty Mountains', category: 'nature' },
    { id: 2, src: 'https://picsum.photos/id/1016/800/600', title: 'Rocky Peaks', category: 'nature' },
    { id: 3, src: 'https://picsum.photos/id/1036/800/600', title: 'Snowy Landscape', category: 'nature' },
    { id: 4, src: 'https://picsum.photos/id/1040/800/600', title: 'Historic Cathedral', category: 'architecture' },
    { id: 5, src: 'https://picsum.photos/id/1048/800/600', title: 'Urban Bridge', category: 'architecture' },
    { id: 6, src: 'https://picsum.photos/id/1054/800/600', title: 'Modern Building', category: 'architecture' },
    { id: 7, src: 'https://picsum.photos/id/1062/800/600', title: 'Portrait Session', category: 'people' },
    { id: 8, src: 'https://picsum.photos/id/1074/800/600', title: 'Street Life', category: 'people' },
    { id: 9, src: 'https://picsum.photos/id/1083/800/600', title: 'Cultural Dance', category: 'people' },
    { id: 10, src: 'https://picsum.photos/id/119/800/600', title: 'Code Screen', category: 'technology' },
    { id: 11, src: 'https://picsum.photos/id/180/800/600', title: 'Laptop Workspace', category: 'technology' },
    { id: 12, src: 'https://picsum.photos/id/201/800/600', title: 'Digital Network', category: 'technology' }
];

// State
let currentIndex = 0;
let filteredData = [...galleryData];

// DOM Elements
const galleryGrid = document.getElementById('galleryGrid');
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxOverlay = document.getElementById('lightboxOverlay');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize Gallery
function initGallery() {
    renderGallery(filteredData);
    setupEventListeners();
}

// Render Gallery Items
function renderGallery(data) {
    galleryGrid.innerHTML = '';

    data.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.dataset.index = index;
        div.innerHTML = `
            <img src="${item.src}" alt="${item.title}" loading="lazy">
            <div class="gallery-overlay">
                <div class="gallery-title">${item.title}</div>
                <div class="gallery-category">${item.category}</div>
            </div>
        `;
        div.addEventListener('click', () => openLightbox(index));
        galleryGrid.appendChild(div);
    });
}

// Filter Functionality
function filterGallery(category) {
    if (category === 'all') {
        filteredData = [...galleryData];
    } else {
        filteredData = galleryData.filter(item => item.category === category);
    }
    renderGallery(filteredData);
}

// Lightbox Functions
function openLightbox(index) {
    currentIndex = index;
    updateLightbox();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function updateLightbox() {
    const item = filteredData[currentIndex];
    lightboxImage.src = item.src;
    lightboxImage.alt = item.title;
    lightboxCaption.textContent = item.title;
    lightboxCounter.textContent = `${currentIndex + 1} / ${filteredData.length}`;
}

function nextImage() {
    currentIndex = (currentIndex + 1) % filteredData.length;
    updateLightbox();
}

function prevImage() {
    currentIndex = (currentIndex - 1 + filteredData.length) % filteredData.length;
    updateLightbox();
}

// Event Listeners
function setupEventListeners() {
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterGallery(btn.dataset.filter);
        });
    });

    // Lightbox controls
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxOverlay.addEventListener('click', closeLightbox);
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowRight':
                nextImage();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
        }
    });

    // Touch/Swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextImage();
            } else {
                prevImage();
            }
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', initGallery);