/**
 * SAREE' Logistics Platform - Interactive Frontend Engine
 */

// 1. Initialize Lucide Icons
lucide.createIcons();

// 2. Mock Shipments Database (persisted in localStorage)
const DEFAULT_SHIPMENTS = {
    'SR-2026': {
        id: 'SR-2026',
        statusText: 'في الطريق للعميل',
        statusClass: 'in-transit',
        origin: 'صنعاء - حدة',
        destination: 'صنعاء - السبعين',
        steps: [
            { title: 'تم استلام الطلب', time: 'اليوم • 10:15 صباحاً', state: 'done' },
            { title: 'وصل إلى مركز الفرز', time: 'اليوم • 11:00 صباحاً', state: 'done' },
            { title: 'مع الكابتن في طريق التسليم', time: 'اليوم • 12:20 ظهراً', state: 'current' },
            { title: 'تم التسليم للمستلم', time: 'متوقع خلال 25 دقيقة', state: '' }
        ]
    },
    'SR-8841': {
        id: 'SR-8841',
        statusText: 'تم التسليم بنجاح',
        statusClass: 'delivered',
        origin: 'تعز - الحوبان',
        destination: 'صنعاء - الستين',
        steps: [
            { title: 'تم استلام الطلب', time: 'أمس • 09:00 صباحاً', state: 'done' },
            { title: 'انطلق من مركز الفرز', time: 'أمس • 02:30 عصراً', state: 'done' },
            { title: 'وصل إلى مدينة المستلم', time: 'اليوم • 08:45 صباحاً', state: 'done' },
            { title: 'تم التسليم للمستلم', time: 'اليوم • 11:10 صباحاً', state: 'done' }
        ]
    }
};

function getShipments() {
    const saved = localStorage.getItem('saree_shipments');
    if (saved) {
        return { ...DEFAULT_SHIPMENTS, ...JSON.parse(saved) };
    }
    return { ...DEFAULT_SHIPMENTS };
}

function saveNewShipment(shipment) {
    const saved = JSON.parse(localStorage.getItem('saree_shipments') || '{}');
    saved[shipment.id] = shipment;
    localStorage.setItem('saree_shipments', JSON.stringify(saved));
}

// 3. Toast Notification Helper
const toastEl = document.getElementById('toast');
let toastTimer;

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3800);
}

// 4. Theme Toggle (Light / Dark)
const themeToggle = document.getElementById('themeToggle');
const rootHtml = document.documentElement;

const savedTheme = localStorage.getItem('saree_theme') || 'light';
rootHtml.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
    const current = rootHtml.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    rootHtml.setAttribute('data-theme', next);
    localStorage.setItem('saree_theme', next);
});

// 5. Mobile Navigation
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');

mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// 6. Shipment Tracking Renderer
const resTrackingId = document.getElementById('resTrackingId');
const resStatusBadge = document.getElementById('resStatusBadge');
const resOrigin = document.getElementById('resOrigin');
const resDestination = document.getElementById('resDestination');
const resTimeline = document.getElementById('resTimeline');
const trackingInput = document.getElementById('trackingInput');

function renderShipment(code) {
    const normalized = code.trim().toUpperCase();
    const shipments = getShipments();
    const data = shipments[normalized];

    if (!data) {
        showToast(`لم يتم العثور على شحنة برقم: ${normalized}`);
        return;
    }

    resTrackingId.textContent = data.id;
    resStatusBadge.textContent = data.statusText;
    resStatusBadge.className = `status-badge ${data.statusClass}`;
    resOrigin.textContent = data.origin;
    resDestination.textContent = data.destination;

    resTimeline.innerHTML = data.steps.map(step => `
        <div class="timeline-step ${step.state}">
            <div class="step-dot"></div>
            <div class="step-content">
                <strong>${step.title}</strong>
                <small>${step.time}</small>
            </div>
        </div>
    `).join('');

    trackingInput.value = normalized;
}

// Initial render
renderShipment('SR-2026');

document.getElementById('trackForm').addEventListener('submit', (e) => {
    e.preventDefault();
    renderShipment(trackingInput.value);
});

document.querySelectorAll('.chip-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        renderShipment(btn.dataset.track);
    });
});

// 7. Live Shipping Cost Calculator
const calcType = document.getElementById('calcType');
const calcWeight = document.getElementById('calcWeight');
const weightValue = document.getElementById('weightValue');
const calcFragile = document.getElementById('calcFragile');
const calcCod = document.getElementById('calcCod');
const estimatedPrice = document.getElementById('estimatedPrice');

function updatePrice() {
    const selectedOption = calcType.options[calcType.selectedIndex];
    const basePrice = Number(selectedOption.dataset.base);
    const weight = Number(calcWeight.value);

    weightValue.textContent = `${weight} كجم`;

    // 100 ريال لكل كيلو إضافي بعد الكيلو الأول
    const weightCost = (weight - 1) * 150;
    const fragileCost = calcFragile.checked ? 500 : 0;
    const codCost = calcCod.checked ? 300 : 0;

    const total = basePrice + weightCost + fragileCost + codCost;
    estimatedPrice.innerHTML = `${total.toLocaleString('en-US')} <small>ريال</small>`;
}

[calcType, calcWeight, calcFragile, calcCod].forEach(el => {
    el.addEventListener('input', updatePrice);
});
updatePrice();

// 8. Create Order Form Handler
document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const origin = document.getElementById('pickupLocation').value.trim();
    const destination = document.getElementById('dropoffLocation').value.trim();
    const newCode = `SR-${Math.floor(1000 + Math.random() * 9000)}`;

    const newShipment = {
        id: newCode,
        statusText: 'بانتظار استلام الكابتن',
        statusClass: 'pending',
        origin,
        destination,
        steps: [
            { title: 'تم إنشاء الطلب بنجاح', time: 'الآن', state: 'current' },
            { title: 'تعيين أقرب كابتن لك', time: 'قريباً', state: '' },
            { title: 'استلام الشحنة والانطلاق', time: 'قريباً', state: '' },
            { title: 'تم التسليم للمستلم', time: 'قريباً', state: '' }
        ]
    };

    saveNewShipment(newShipment);
    renderShipment(newCode);
    e.target.reset();

    showToast(`تم تأكيد طلبك! رقم التتبع الخاص بك هو: ${newCode}`);
    document.getElementById('track').scrollIntoView({ behavior: 'smooth' });
});