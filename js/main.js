// Global helper functions
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Check if on dashboard page
    if (window.location.pathname.includes('dashboard.html')) {
        if (!getToken()) {
            window.location.href = 'index.html';
        } else {
            updateUserDisplay();
        }
    }
});