// FRONTEND CODE - API KE HISAB SE SET

let currentAuthTab = 'login';
let signupEmailSent = false;
let loginEmailSent = false;

async function parseApiResponse(response) {
    const text = await response.text();
    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch (parseError) {
        console.warn('parseApiResponse: Unable to parse JSON response:', text);
        return null;
    }
}

function showAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) { modal.classList.add('active'); renderAuthForm(); }
}

function hideAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('active');
}

function renderAuthForm() {
    const container = document.getElementById('authFormContainer');
    if (!container) return;
    
    if (currentAuthTab === 'login') {
        container.innerHTML = `
            <form id="loginForm" onsubmit="handleLogin(event)">
                <div class="form-group">
                    <label>COMMS CHANNEL</label>
                    <input type="email" id="loginEmail" placeholder="operator@domain.com" required>
                </div>
                <div id="loginOtpGroup" style="display:none;">
                    <div class="form-group">
                        <label>ACCESS CODE</label>
                        <input type="text" id="loginOtp" placeholder="6-digit code">
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="width:100%" id="loginSubmitBtn">
                    REQUEST ACCESS CODE
                </button>
            </form>
            <div style="margin-top:1rem; text-align:center;">
                <small style="color:var(--text-muted); cursor:pointer;" onclick="resendLoginOtp()" id="resendLoginBtn" style="display:none;">⟳ Resend access code</small>
            </div>
        `;
    } else {
        container.innerHTML = `
            <form id="signupForm" onsubmit="handleSignup(event)">
                <div class="form-group">
                    <label>FULL DESIGNATION</label>
                    <input type="text" id="signupName" placeholder="Your name" required>
                </div>
                <div class="form-group">
                    <label>COMMS CHANNEL</label>
                    <input type="email" id="signupEmail" placeholder="operator@domain.com" required>
                </div>
                <div id="signupOtpGroup" style="display:none;">
                    <div class="form-group">
                        <label>VERIFICATION CODE</label>
                        <input type="text" id="signupOtp" placeholder="6-digit code">
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="width:100%" id="signupSubmitBtn">
                    REQUEST VERIFICATION CODE
                </button>
            </form>
            <div style="margin-top:1rem; text-align:center;">
                <small style="color:var(--text-muted); cursor:pointer;" onclick="resendSignupOtp()" id="resendSignupBtn" style="display:none;">⟳ Resend verification code</small>
            </div>
        `;
    }
}

// ============================================
// SIGNUP FLOW (API: /signup, /verify-signup, /resend-signup-otp)
// ============================================
async function handleSignup(event) {
    event.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const otp = document.getElementById('signupOtp')?.value;
    const submitBtn = document.getElementById('signupSubmitBtn');
    
    // Step 1: Request OTP via /signup
    if (!signupEmailSent) {
        if (!email || !name) {
            showToast('Please fill all fields', 'error');
            return;
        }
        
        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SENDING...';
            
            const response = await fetch('http://localhost:8080/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email })
            });
            
            const data = await parseApiResponse(response);
            
            if (!response.ok) throw new Error(data?.error || 'Failed to send code');
            
            signupEmailSent = true;
            showToast('✓ Verification code sent to your email!', 'success');
            
            document.getElementById('signupOtpGroup').style.display = 'block';
            document.getElementById('resendSignupBtn').style.display = 'inline';
            submitBtn.innerHTML = 'VERIFY & DEPLOY';
            submitBtn.disabled = false;
            
        } catch (error) {
            showToast(error.message || 'Failed to send code', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'REQUEST VERIFICATION CODE';
        }
        return;
    }
    
    // Step 2: Verify OTP via /verify-signup
    if (!otp) {
        showToast('Please enter verification code', 'error');
        return;
    }
    
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> VERIFYING...';
        
        const response = await fetch('http://localhost:8080/api/auth/verify-signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, otp })
        });
        
        const data = await parseApiResponse(response);
        
        if (!response.ok) throw new Error(data?.error || 'Verification failed');
        
        showToast('✓ Account deployed! Please login.', 'success');
        
        // Reset and switch to login
        signupEmailSent = false;
        currentAuthTab = 'login';
        document.querySelectorAll('.auth-tab').forEach((tab, i) => { 
            tab.classList.toggle('active', i === 0); 
        });
        renderAuthForm();
        
    } catch (error) {
        showToast(error.message || 'Verification failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'VERIFY & DEPLOY';
    }
}

async function resendSignupOtp() {
    const email = document.getElementById('signupEmail')?.value;
    if (!email) {
        showToast('Enter email first', 'error');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8080/api/auth/resend-signup-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        
        const data = await parseApiResponse(response);
        if (!response.ok) throw new Error(data?.error || 'Failed to resend verification code');
        
        showToast('✓ New verification code sent!', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ============================================
// LOGIN FLOW (API: /login-request, /login, /resend-login-otp)
// ============================================
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const otp = document.getElementById('loginOtp')?.value;
    const submitBtn = document.getElementById('loginSubmitBtn');
    
    // Step 1: Request OTP via /login-request
    if (!loginEmailSent) {
        if (!email) {
            showToast('Please enter email', 'error');
            return;
        }
        
        try {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> SENDING...';
            
            const response = await fetch('http://localhost:8080/api/auth/login-request', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            
            const data = await parseApiResponse(response);
            
            if (!response.ok) throw new Error(data?.error || 'Failed to send code');
            
            loginEmailSent = true;
            showToast('✓ Access code sent to your email!', 'success');
            
            document.getElementById('loginOtpGroup').style.display = 'block';
            document.getElementById('resendLoginBtn').style.display = 'inline';
            submitBtn.innerHTML = 'VERIFY & LOGIN';
            submitBtn.disabled = false;
            
        } catch (error) {
            showToast(error.message || 'Failed to send code', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'REQUEST ACCESS CODE';
        }
        return;
    }
    
    // Step 2: Verify OTP and Login via /login
    if (!otp) {
        showToast('Please enter access code', 'error');
        return;
    }
    
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> LOGGING IN...';
        
        const response = await fetch('http://localhost:8080/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
        });
        
        const data = await parseApiResponse(response);
        
        if (!response.ok) throw new Error(data?.error || 'Login failed');
        
        if (data.token) {
            setToken(data.token);
            localStorage.setItem('studio_user', JSON.stringify({ email, name: email.split('@')[0] }));
            hideAuthModal();
            showToast('✓ Session initialized!', 'success');
            window.location.href = 'dashboard.html';
        } else {
            throw new Error('No token received');
        }
        
    } catch (error) {
        showToast(error.message || 'Login failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'VERIFY & LOGIN';
    }
}

async function resendLoginOtp() {
    const email = document.getElementById('loginEmail')?.value;
    if (!email) {
        showToast('Enter email first', 'error');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8080/api/auth/resend-login-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        
        const data = await parseApiResponse(response);
        if (!response.ok) throw new Error(data?.error || 'Failed to resend access code');
        
        showToast('✓ New access code sent!', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function logout() {
    removeToken();
    window.location.href = 'index.html';
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function resetAuthState() {
    signupEmailSent = false;
    loginEmailSent = false;
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.auth-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            resetAuthState();
            currentAuthTab = tab.dataset.authTab;
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderAuthForm();
        });
    });
    
    const btn1 = document.getElementById('getStartedBtn');
    const btn2 = document.getElementById('getStartedBtn2');
    if (btn1) btn1.addEventListener('click', showAuthModal);
    if (btn2) btn2.addEventListener('click', showAuthModal);
});