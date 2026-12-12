const card = document.getElementById('card');
const scene = document.querySelector('.scene');

let isDragging = false;
let previousX = 0;
let previousY = 0;
let rotateX = 10;
let rotateY = -10;

// Mouse events
scene.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousX = e.clientX;
    previousY = e.clientY;
});

document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - previousX;
    const deltaY = e.clientY - previousY;
    
    rotateY += deltaX * 0.5;
    rotateX -= deltaY * 0.5;
    
    // Limit rotation to prevent flipping
    rotateX = Math.max(-60, Math.min(60, rotateX));
    rotateY = Math.max(-60, Math.min(60, rotateY));
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    previousX = e.clientX;
    previousY = e.clientY;
});

document.addEventListener('mouseup', () => {
    isDragging = false;
});

// Touch events for mobile
scene.addEventListener('touchstart', (e) => {
    isDragging = true;
    previousX = e.touches[0].clientX;
    previousY = e.touches[0].clientY;
});

document.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    
    const deltaX = e.touches[0].clientX - previousX;
    const deltaY = e.touches[0].clientY - previousY;
    
    rotateY += deltaX * 0.5;
    rotateX -= deltaY * 0.5;
    
    // Limit rotation to prevent flipping
    rotateX = Math.max(-60, Math.min(60, rotateX));
    rotateY = Math.max(-60, Math.min(60, rotateY));
    
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    previousX = e.touches[0].clientX;
    previousY = e.touches[0].clientY;
});

document.addEventListener('touchend', () => {
    isDragging = false;
});

// Auto-rotate slightly when not interacting
let autoRotate = true;

scene.addEventListener('mouseenter', () => {
    autoRotate = false;
});

scene.addEventListener('mouseleave', () => {
    autoRotate = true;
});

function autoRotateCard() {
    if (autoRotate && !isDragging) {
        rotateY += 0.2;
        if (rotateY > 60) rotateY = -60;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }
    requestAnimationFrame(autoRotateCard);
}

autoRotateCard();
