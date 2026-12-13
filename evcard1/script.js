const card = document.getElementById('card');
const scene = document.querySelector('.scene');
const companySelect = document.getElementById('company-select');

let isDragging = false;
let previousX = 0;
let previousY = 0;
let rotateX = 10;
let rotateY = -10;
let evCompanies = [];

// Load EV companies from JSON
async function loadEVCompanies() {
    try {
        const response = await fetch('evcolist2.json');
        const data = await response.json();
        evCompanies = data.ev_companies;
        populateDropdown();
    } catch (error) {
        console.error('Error loading EV companies:', error);
    }
}

// Populate dropdown with company names
function populateDropdown() {
    evCompanies.forEach((company, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = company.name;
        companySelect.appendChild(option);
    });
}

// Update card with selected company info
function updateCard(company) {
    document.getElementById('brand-name').textContent = company.name.toUpperCase();
    document.getElementById('model-name').textContent = company.vehicle_types.split(',')[0].trim().toUpperCase();
    
    // Extract range from highest_ev_range
    const rangeMatch = company.highest_ev_range.match(/([\d.]+)\s*mi/i);
    document.getElementById('spec-range').textContent = rangeMatch ? `${rangeMatch[1]} Miles` : company.highest_ev_range;
    
    // Extract charging speed from max_charging_speed
    const chargeMatch = company.max_charging_speed.match(/([\d.]+)\s*kW/i);
    document.getElementById('spec-charging').textContent = chargeMatch ? `${chargeMatch[1]} kW` : company.max_charging_speed;
    
    // Extract charger type from charging_connector_type
    const chargerTypes = company.charging_connector_type.split(',')[0].trim();
    document.getElementById('spec-charger').textContent = chargerTypes.toUpperCase();
    
    // Extract battery type (first type mentioned)
    const batteryTypes = company.type_of_battery.split(',')[0].trim();
    document.getElementById('spec-battery').textContent = batteryTypes;
    
    // Location (city part)
    const locationParts = company.location.split(',');
    document.getElementById('spec-location').textContent = locationParts[0].trim();
    
    // Vehicle type (first type)
    const vehicleTypes = company.vehicle_types.split(',')[0].trim();
    document.getElementById('spec-type').textContent = vehicleTypes;
    
    // Update card number
    document.getElementById('card-number').textContent = `${String(companySelect.value).padStart(3, '0')}/031`;
}

// Event listener for dropdown change
companySelect.addEventListener('change', (e) => {
    const selectedIndex = e.target.value;
    if (selectedIndex !== '') {
        updateCard(evCompanies[selectedIndex]);
    }
});

// Initialize
loadEVCompanies();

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
