// API Configuration
const API_BASE_URL = 'http://localhost:8080/api';
const SESSION_TOKEN_KEY = 'studio_session_token';

function getToken() { return localStorage.getItem(SESSION_TOKEN_KEY); }
function setToken(token) { localStorage.setItem(SESSION_TOKEN_KEY, token); }
function removeToken() {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('studio_user');
}

// 🔥 FIXED REQUEST FUNCTION
async function apiRequest(endpoint, method = 'GET', body = null) {
    const headers = { 
        'Content-Type': 'application/json', 
        'Accept': 'application/json' 
    };
    
    const token = getToken();

    // ✅ TOKEN FIX (invalid token avoid)
    if (token && token !== "null" && token !== "undefined") {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = { method, headers };
    if (body) config.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        let data = null;

        // 🔥 FIX: empty response handle (DELETE etc)
        const text = await response.text();
        if (text && text.trim() !== "") {
            try {
                data = JSON.parse(text);
            } catch (e) {
                console.warn(`Invalid JSON from ${endpoint}`, text);
            }
        }

        // 🔥 FIX: AUTH ERROR HANDLE
        if (response.status === 401 || response.status === 403) {
            console.warn('Session expired / Unauthorized');

            removeToken();
            window.location.href = 'index.html';
            throw new Error(data?.error || 'Session expired. Please login again.');
        }

        // 🔥 FIX: backend error properly show
        if (!response.ok) {
            const errorMessage = data?.error || data?.message || response.statusText || 'Request failed';
            throw new Error(errorMessage);
        }

        return data;

    } catch (error) {
        console.error("API ERROR:", error);
        throw error;
    }
}

// ============================================
// AUTH API
// ============================================
const AuthAPI = {
    signup: (name, email) => apiRequest('/auth/signup', 'POST', { name, email }),
    verifySignup: (name, email, otp) => apiRequest('/auth/verify-signup', 'POST', { name, email, otp }),
    resendSignupOtp: (email) => apiRequest('/auth/resend-signup-otp', 'POST', { email }),
    
    requestLoginOtp: (email) => apiRequest('/auth/login-request', 'POST', { email }),
    
    resendLoginOtp: (email) => apiRequest('/auth/resend-login-otp', 'POST', { email }),
    
    // 🔥 FINAL LOGIN (IMPORTANT)
    login: (email, otp) => apiRequest('/auth/login', 'POST', { email, otp })
};

// ============================================
// SUBJECT API
// ============================================
const SubjectAPI = {
    getAll: () => apiRequest('/subjects', 'GET'),
    getActive: () => apiRequest('/subjects/active', 'GET'),
    getArchived: () => apiRequest('/subjects/archived', 'GET'),
    create: (data) => apiRequest('/subjects', 'POST', data),
    update: (id, data) => apiRequest(`/subjects/${id}`, 'PUT', data),
    hide: (id) => apiRequest(`/subjects/${id}/hide`, 'PUT'),
    show: (id) => apiRequest(`/subjects/${id}/show`, 'PUT'),
    delete: (id) => apiRequest(`/subjects/${id}`, 'DELETE')
};

// ============================================
// PLANNER API
// ============================================
const PlannerAPI = {
    generate: (totalHours) => apiRequest('/planner/generate', 'POST', { totalHours }),
    getToday: () => apiRequest('/planner/today', 'GET'),
    deleteToday: () => apiRequest('/planner/delete-today', 'DELETE'),
    deleteSubject: (subjectId) => apiRequest(`/planner/delete-subject/${subjectId}`, 'DELETE'),
    updatePlan: (subjectId, plannedTime) => apiRequest(`/planner/update-plan/${subjectId}`, 'PUT', { plannedTime }),
    getSubjectPlan: (subjectId) => apiRequest(`/planner/subject/${subjectId}`, 'GET'),
    regenerate: (totalHours) => apiRequest('/planner/regenerate', 'POST', { totalHours })
};

// ============================================
// STUDY API
// ============================================
const StudyAPI = {
    addTime: (subjectId, duration) => apiRequest('/study/add-time', 'POST', { subjectId, duration }),
    completeSession: (subjectId) => apiRequest('/study/complete-session', 'POST', { subjectId }),
    getToday: () => apiRequest('/study/today', 'GET')
};

// ============================================
// DASHBOARD API
// ============================================
const DashboardAPI = {
    getToday: () => apiRequest('/dashboard', 'GET'),
    getWeekly: () => apiRequest('/dashboard/weekly', 'GET')
};

// ============================================
// GOAL API
// ============================================
const GoalAPI = {
    getAll: () => apiRequest('/goals', 'GET'),
    create: (data) => apiRequest('/goals', 'POST', data),
    update: (id, data) => apiRequest(`/goals/${id}`, 'PUT', data),
    delete: (id) => apiRequest(`/goals/${id}`, 'DELETE'),
    getProgress: (id) => apiRequest(`/goals/${id}/progress`, 'GET')
};

// ============================================
// TOPIC API
// ============================================
const TopicAPI = {
    getAll: () => apiRequest('/topics/all', 'GET'),
    save: (data) => apiRequest('/topics/save', 'POST', data),
    update: (id, data) => apiRequest(`/topics/update/${id}`, 'PUT', data),
    delete: (id) => apiRequest(`/topics/delete/${id}`, 'DELETE'),
    getById: (id) => apiRequest(`/topics/${id}`, 'GET'),
    search: (keyword) => apiRequest(`/topics/search?keyword=${keyword}`, 'GET')
};

// ============================================
// DOUBT API
// ============================================
const DoubtAPI = {
    getAll: () => apiRequest('/doubts/all', 'GET'),
    save: (data) => apiRequest('/doubts/save', 'POST', data),
    update: (id, data) => apiRequest(`/doubts/update/${id}`, 'PUT', data),
    resolve: (id, solution) => apiRequest(`/doubts/resolve/${id}`, 'PUT', { solution }),
    delete: (id) => apiRequest(`/doubts/delete/${id}`, 'DELETE'),
    getById: (id) => apiRequest(`/doubts/${id}`, 'GET'),
    getPending: () => apiRequest('/doubts/pending', 'GET'),
    getStatistics: () => apiRequest('/doubts/statistics', 'GET')
};

// ============================================
// ANALYTICS API
// ============================================
const AnalyticsAPI = {
    getDashboard: () => apiRequest('/analytics/dashboard', 'GET'),
    getWeekly: () => apiRequest('/analytics/weekly', 'GET'),
    getMonthly: (year, month) => apiRequest(`/analytics/monthly/${year}/${month}`, 'GET'),
    getSummary: () => apiRequest('/analytics/summary', 'GET'),
    getSubjectTrends: () => apiRequest('/analytics/subject-trends', 'GET'),
    getCompleteSubjectTrends: () => apiRequest('/analytics/subject-trends/complete', 'GET'),
    getHeatmap: (year, month) => apiRequest(`/analytics/heatmap/${year}/${month}`, 'GET'),
    getCurrentMonthHeatmap: () => apiRequest('/analytics/heatmap/current-month', 'GET'),
    getYearlyHeatmap: (year) => apiRequest(`/analytics/heatmap/yearly/${year}`, 'GET'),
    getHeatmapDayDetails: (date) => apiRequest(`/analytics/heatmap/day/${date}`, 'GET')
};