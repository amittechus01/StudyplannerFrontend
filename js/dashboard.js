async function loadDashboard() {
    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;
    contentArea.innerHTML = '<div style="text-align:center;padding:3rem;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    try {
        const data = await DashboardAPI.getToday();
        const dashboard = data.data || data;
        const weekly = await DashboardAPI.getWeekly();
        const formatHours = (value) => {
            const num = Number(value || 0);
            const formatted = num.toFixed(2).replace(/\.00$/, '');
            return formatted.replace(/(\.\d*?)0+$/, '$1');
        };
        contentArea.innerHTML = `
            <div class="dashboard-grid">
                <div class="stat-card"><h4>TOTAL ALLOCATION</h4><div class="stat-value">${formatHours(dashboard.totalPlannedHours)}<span style="font-size:1rem;"> hrs</span></div></div>
                <div class="stat-card"><h4>COMPLETED</h4><div class="stat-value">${formatHours(dashboard.totalCompletedHours)}<span style="font-size:1rem;"> hrs</span></div></div>
                <div class="stat-card"><h4>REMAINING</h4><div class="stat-value">${formatHours(dashboard.remainingHours)}<span style="font-size:1rem;"> hrs</span></div></div>
                <div class="stat-card"><h4>CONSISTENCY</h4><div class="stat-value">${Math.round(weekly.consistencyScore || 0)}<span style="font-size:1rem;">%</span></div></div>
            </div>
            <div class="progress-section">
                <h3 style="margin-bottom:1.5rem;">DOMAIN PROGRESS</h3>
                ${(dashboard.subjects || []).map(subject => `
                    <div class="progress-item">
                        <div class="progress-header"><span>${subject.subjectName}</span><span>${subject.doneTime} / ${subject.plannedTime} hrs (${Math.round(subject.progress)}%)</span></div>
                        <div class="progress-bar-container"><div class="progress-fill" style="width: ${subject.progress}%"></div></div>
                    </div>
                `).join('')}
                ${(!dashboard.subjects || dashboard.subjects.length === 0) ? '<p style="color:var(--text-muted);">No active domains. Initialize blueprint first.</p>' : ''}
            </div>
            <div class="progress-section" style="margin-top:1.5rem;">
                <h3 style="margin-bottom:1rem;">WEEKLY OVERVIEW</h3>
                <p><strong>Best Day:</strong> ${weekly.bestDay || 'N/A'} | <strong>Total Hours:</strong> ${weekly.totalHours || 0} hrs | <strong>Average Daily:</strong> ${weekly.averageDaily || 0} hrs</p>
            </div>
        `;
    } catch (error) { contentArea.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`; }
}

function updateUserDisplay() {
    const user = JSON.parse(localStorage.getItem('studio_user') || '{}');
    const nameEl = document.getElementById('userNameDisplay');
    if (nameEl) nameEl.textContent = user.name || 'Operator';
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

function checkAuthAndLoad() {
    if (!getToken()) { window.location.href = 'index.html'; return false; }
    updateUserDisplay();
    startClock();
    return true;
}

let currentPage = 'dashboard';
function navigateTo(page) {
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(item => { item.classList.toggle('active', item.dataset.page === page); });
    switch(page) {
        case 'dashboard': loadDashboard(); break;
        case 'subjects': loadSubjects(); break;
        case 'planner': loadPlanner(); break;
        case 'study': loadStudy(); break;
        case 'goals': loadGoals(); break;
        case 'topics': loadTopics(); break;
        case 'doubts': loadDoubts(); break;
        case 'analytics': loadAnalytics(); break;
        default: loadDashboard();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuthAndLoad()) return;
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => { e.preventDefault(); navigateTo(item.dataset.page); });
    });
    loadDashboard();
});