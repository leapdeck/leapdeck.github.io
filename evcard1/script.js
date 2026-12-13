const card = document.getElementById('card');
const scene = document.querySelector('.scene');
const companySelect = document.getElementById('company-select');
const specsSection = document.getElementById('specs-section');

let isDragging = false;
let previousX = 0;
let previousY = 0;
let rotateX = 10;
let rotateY = -10;
let evCompanies = [];

// Display every JSON field on the card (label + full value)
const SPEC_FIELDS = [
    { key: 'name', label: 'Name' },
    { key: 'location', label: 'Location' },
    { key: 'vehicle_types', label: 'Vehicle Types' },
    { key: 'system_processor', label: 'Processor' },
    { key: 'year_founded', label: 'Founded' },
    { key: 'highest_ev_range', label: 'Range' },
    { key: 'number_of_patents', label: 'Patents' },
    { key: 'ticker_symbol', label: 'Ticker' },
    { key: 'type_of_battery', label: 'Battery' },
    { key: 'manufacturing_city', label: 'Manufacturing' },
    { key: 'charging_connector_type', label: 'Charger' },
    { key: 'autonomy_level', label: 'Autonomy' },
    { key: 'max_charging_speed', label: 'Charging' },
    { key: 'battery_voltage_architecture', label: 'Voltage' },
    { key: 'annual_production_capacity', label: 'Capacity' }
];

// Load EV companies from JSON
async function loadEVCompanies() {
    try {
        const response = await fetch('evcolist2.json');
        const data = await response.json();
        evCompanies = data.ev_companies;
        populateDropdown();
        return true;
    } catch (error) {
        console.error('Error loading EV companies:', error);
        return false;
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

function formatSpecValue(value) {
    if (value === null || value === undefined || value === '') {
        return '--';
    }
    return String(value);
}

// Update card with selected company info — full JSON values, no truncation
function updateCard(company, index) {
    const primaryType = (company.vehicle_types || '').split(',')[0].trim() || 'EV';

    document.getElementById('brand-name').textContent = (company.name || 'EV COMPANY').toUpperCase();
    document.getElementById('model-name').textContent = primaryType.toUpperCase();

    specsSection.innerHTML = '';

    SPEC_FIELDS.forEach((field) => {
        const row = document.createElement('div');
        row.className = 'spec-row';

        const label = document.createElement('span');
        label.className = 'spec-label';
        label.textContent = field.label;

        const value = document.createElement('span');
        value.className = 'spec-value';
        value.textContent = formatSpecValue(company[field.key]);
        value.title = formatSpecValue(company[field.key]);

        row.appendChild(label);
        row.appendChild(value);
        specsSection.appendChild(row);
    });

    const total = String(evCompanies.length).padStart(3, '0');
    const current = String(Number(index) + 1).padStart(3, '0');
    document.getElementById('card-number').textContent = `${current}/${total}`;
}

// Event listener for dropdown change
companySelect.addEventListener('change', (e) => {
    const selectedIndex = e.target.value;
    if (selectedIndex !== '') {
        updateCard(evCompanies[selectedIndex], selectedIndex);
    }
});

// Initialize
loadEVCompanies().then(() => {
    if (!evCompanies.length) return;
    // Select BYD as default company (index 0)
    companySelect.value = '0';
    updateCard(evCompanies[0], 0);
});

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
}, { passive: true });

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
}, { passive: true });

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
