// Main Dashboard Controller
let currentPage = 'dashboard';

// Update user display
function updateUserDisplay() {
    const user = JSON.parse(localStorage.getItem('studio_user') || '{}');
    const nameEl = document.getElementById('userNameDisplay');
    if (nameEl) {
        nameEl.textContent = user.name || 'Operator';
    }
}

function updateClock() {
    const clockEl = document.getElementById('globalClock');
    if (!clockEl) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateString = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    clockEl.innerHTML = `<i class="fas fa-clock"></i> ${timeString} • ${dateString}`;
}

function startClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

// Check authentication on dashboard load
function checkAuthAndLoad() {
    const token = getToken();
    if (!token) {
        window.location.href = 'index.html';
        return false;
    }
    updateUserDisplay();
    startClock();
    return true;
}

// Page navigation
function navigateTo(page) {
    currentPage = page;
    
    // Update active nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === page);
    });
    
    // Load appropriate page
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'subjects':
            loadSubjects();
            break;
        case 'planner':
            loadPlanner();
            break;
        case 'study':
            loadStudy();
            break;
        default:
            loadDashboard();
    }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuthAndLoad()) return;
    
    // Set up navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(item.dataset.page);
        });
    });
    
    // Load initial dashboard
    loadDashboard();
});