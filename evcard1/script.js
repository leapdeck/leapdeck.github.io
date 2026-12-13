const card = document.getElementById('card');
const scene = document.querySelector('.scene');
const companySelect = document.getElementById('company-select');

let isDragging = false;
let previousX = 0;
let previousY = 0;
let rotateX = 10;
let rotateY = -10;
let detailIsDragging = false;
let detailPreviousX = 0;
let detailPreviousY = 0;
let detailRotateX = 10;
let detailRotateY = -10;
let detailCardVisible = false;
let evCompanies = [];
let brandModels = {};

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

// Load brand models from JSON
async function loadBrandModels() {
    try {
        const response = await fetch('brandmodellist1.json');
        const data = await response.json();
        brandModels = data.brand_models;
    } catch (error) {
        console.error('Error loading brand models:', error);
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
    
    // Populate all spec fields
    document.getElementById('spec-name').textContent = company.name;
    
    // Location (city part)
    const locationParts = company.location.split(',');
    document.getElementById('spec-location').textContent = locationParts[0].trim();
    
    // Vehicle types (abbreviated)
    document.getElementById('spec-vehicle-types').textContent = company.vehicle_types.split(',').slice(0, 2).join(', ');
    
    // System processor (abbreviated)
    document.getElementById('spec-processor').textContent = company.system_processor.split(',')[0].trim();
    
    // Year founded
    document.getElementById('spec-founded').textContent = company.year_founded;
    
    // Highest EV range
    const rangeMatch = company.highest_ev_range.match(/([\d.]+)\s*mi/i);
    document.getElementById('spec-range').textContent = rangeMatch ? `${rangeMatch[1]} mi` : company.highest_ev_range;
    
    // Number of patents
    document.getElementById('spec-patents').textContent = company.number_of_patents;
    
    // Ticker symbol
    document.getElementById('spec-ticker').textContent = company.ticker_symbol;
    
    // Battery type (first type)
    const batteryTypes = company.type_of_battery.split(',')[0].trim();
    document.getElementById('spec-battery').textContent = batteryTypes;
    
    // Manufacturing city (first location)
    const manufacturingParts = company.manufacturing_city.split(',');
    document.getElementById('spec-manufacturing').textContent = manufacturingParts[0].trim();
    
    // Charging connector type
    document.getElementById('spec-charger').textContent = company.charging_connector_type;
    
    // Autonomy level
    document.getElementById('spec-autonomy').textContent = company.autonomy_level;
    
    // Max charging speed
    const chargeMatch = company.max_charging_speed.match(/([\d.]+)\s*kW/i);
    document.getElementById('spec-charging').textContent = chargeMatch ? `${chargeMatch[1]} kW` : company.max_charging_speed;
    
    // Battery voltage architecture
    document.getElementById('spec-voltage').textContent = company.battery_voltage_architecture;
    
    // Annual production capacity
    document.getElementById('spec-capacity').textContent = company.annual_production_capacity;
    
    // Update card number
    document.getElementById('card-number').textContent = `${String(companySelect.value).padStart(3, '0')}/030`;
    
    // Add light-green class for Lucid and XPeng
    const cardFront = document.querySelector('.card-front');
    if (company.name.includes('Lucid') || company.name.includes('XPeng')) {
        cardFront.classList.add('light-green');
    } else {
        cardFront.classList.remove('light-green');
    }
    
    // Display models for this brand
    displayModels(company.name);
}

// Display models for the selected brand
function displayModels(brandName) {
    const modelsScroll = document.getElementById('models-scroll');
    modelsScroll.innerHTML = '';
    
    const models = brandModels[brandName];
    if (!models || models.length === 0) {
        modelsScroll.innerHTML = '<p style="color: #ffd700; text-align: center; padding: 20px;">No models available for this brand</p>';
        return;
    }
    
    models.forEach(model => {
        const modelCard = document.createElement('div');
        modelCard.className = 'model-card';
        modelCard.innerHTML = `
            <div class="model-name">${model.model}</div>
            <div class="model-specs">
                <div class="model-spec">
                    <span class="model-spec-label">Range:</span>
                    <span class="model-spec-value">${model.range}</span>
                </div>
                <div class="model-spec">
                    <span class="model-spec-label">Battery:</span>
                    <span class="model-spec-value">${model.battery}</span>
                </div>
                <div class="model-spec">
                    <span class="model-spec-label">DC Charging:</span>
                    <span class="model-spec-value">${model.DCCharging}</span>
                </div>
                <div class="model-spec">
                    <span class="model-spec-label">0-100:</span>
                    <span class="model-spec-value">${model.accelerateto100}</span>
                </div>
                <div class="model-spec">
                    <span class="model-spec-label">Power:</span>
                    <span class="model-spec-value">${model.power}</span>
                </div>
                <div class="model-spec">
                    <span class="model-spec-label">Drivetrain:</span>
                    <span class="model-spec-value">${model.drivetrain}</span>
                </div>
            </div>
        `;
        
        // Add click event listener
        modelCard.addEventListener('click', () => {
            showCarDetail(brandName, model);
        });
        
        modelsScroll.appendChild(modelCard);
    });
}

// Show detailed car card
function showCarDetail(brandName, model) {
    const card = document.getElementById('card');
    const detailCard = document.getElementById('detail-card');
    
    // Stop auto-rotation and set flag
    autoRotate = false;
    detailCardVisible = true;
    
    // Zoom out main card
    card.classList.add('zoomed-out');
    
    // Populate detail card
    document.getElementById('detail-brand').textContent = brandName.toUpperCase();
    document.getElementById('detail-model').textContent = model.model.toUpperCase();
    document.getElementById('detail-range').textContent = model.range;
    document.getElementById('detail-battery').textContent = model.battery;
    document.getElementById('detail-dc').textContent = model.DCCharging;
    document.getElementById('detail-0-100').textContent = model.accelerateto100;
    document.getElementById('detail-power').textContent = model.power;
    document.getElementById('detail-drivetrain').textContent = model.drivetrain;
    document.getElementById('detail-number').textContent = `${String(companySelect.value).padStart(3, '0')}/030`;
    
    // Show detail card
    detailCard.style.display = 'block';
    setTimeout(() => {
        detailCard.classList.add('show');
        // Reset detail card rotation
        detailRotateX = 10;
        detailRotateY = -10;
        detailCard.style.transform = `translate(-50%, -50%) scale(1) rotateX(${detailRotateX}deg) rotateY(${detailRotateY}deg)`;
    }, 100);
    
    // Add close button functionality
    const closeBtn = document.createElement('button');
    closeBtn.className = 'close-detail-btn';
    closeBtn.innerHTML = '×';
    closeBtn.onclick = () => hideCarDetail();
    detailCard.appendChild(closeBtn);
    
    // Add drag rotation for detail card
    detailCard.addEventListener('mousedown', (e) => {
        detailIsDragging = true;
        detailPreviousX = e.clientX;
        detailPreviousY = e.clientY;
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!detailIsDragging) return;
        
        const deltaX = e.clientX - detailPreviousX;
        const deltaY = e.clientY - detailPreviousY;
        
        detailRotateY += deltaX * 0.5;
        detailRotateX -= deltaY * 0.5;
        
        // Limit rotation to prevent flipping
        detailRotateX = Math.max(-60, Math.min(60, detailRotateX));
        detailRotateY = Math.max(-60, Math.min(60, detailRotateY));
        
        detailCard.style.transform = `translate(-50%, -50%) scale(1) rotateX(${detailRotateX}deg) rotateY(${detailRotateY}deg)`;
        
        detailPreviousX = e.clientX;
        detailPreviousY = e.clientY;
    });
    
    document.addEventListener('mouseup', () => {
        detailIsDragging = false;
    });
}

// Hide detailed car card
function hideCarDetail() {
    const card = document.getElementById('card');
    const detailCard = document.getElementById('detail-card');
    
    // Hide detail card
    detailCard.classList.remove('show');
    setTimeout(() => {
        detailCard.style.display = 'none';
        // Remove close button
        const closeBtn = detailCard.querySelector('.close-detail-btn');
        if (closeBtn) closeBtn.remove();
        
        // Zoom back in main card
        card.classList.remove('zoomed-out');
        
        // Reset flag and resume auto-rotation
        detailCardVisible = false;
        autoRotate = true;
    }, 500);
}

// Event listener for dropdown change
companySelect.addEventListener('change', (e) => {
    const selectedIndex = e.target.value;
    if (selectedIndex !== '') {
        updateCard(evCompanies[selectedIndex]);
    }
});

// Initialize
async function initializeApp() {
    await Promise.all([loadEVCompanies(), loadBrandModels()]);
    
    if (evCompanies.length > 0) {
        // Select Audi as default company (index 0)
        companySelect.value = '0';
        updateCard(evCompanies[0]);
    }
}

initializeApp();

// Mouse events
scene.addEventListener('mousedown', (e) => {
    if (detailCardVisible) return; // Don't allow main card interaction when detail card is visible
    isDragging = true;
    previousX = e.clientX;
    previousY = e.clientY;
});

document.addEventListener('mousemove', (e) => {
    if (!isDragging || detailCardVisible) return;
    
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
    if (detailCardVisible) return; // Don't allow main card interaction when detail card is visible
    isDragging = true;
    previousX = e.touches[0].clientX;
    previousY = e.touches[0].clientY;
});

document.addEventListener('touchmove', (e) => {
    if (!isDragging || detailCardVisible) return;
    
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
    if (!detailCardVisible) {
        autoRotate = false;
    }
});

scene.addEventListener('mouseleave', () => {
    if (!detailCardVisible) {
        autoRotate = true;
    }
});

function autoRotateCard() {
    if (autoRotate && !isDragging && !detailCardVisible) {
        rotateY += 0.2;
        if (rotateY > 60) rotateY = -60;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }
    requestAnimationFrame(autoRotateCard);
}

autoRotateCard();
