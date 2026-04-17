// ============================================
// STUDY.JS - WITH 0-HOUR FILTER
// ============================================

async function loadStudy() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <h2 style="font-family:'Playfair Display',serif; font-size:2rem; margin-bottom:2rem;">SESSION LOGGER</h2>
        <div id="studyContainer"></div>
    `;
    await loadStudyInterface();
}

async function loadStudyInterface() {
    const container = document.getElementById('studyContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    
    try {
        // Get subjects for dropdown
        const subjectsResponse = await SubjectAPI.getActive();
        let subjectList = subjectsResponse.subjects || subjectsResponse;
        
        if (!subjectList || subjectList.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align:center; padding:3rem;">
                    <i class="fas fa-exclamation-triangle" style="font-size:2rem; margin-bottom:1rem;"></i>
                    <p>No active subjects found!</p>
                    <p style="font-size:0.8rem;">Please add subjects in <strong>DOMAINS</strong> section first.</p>
                    <button class="btn-primary" onclick="navigateTo('subjects')" style="margin-top:1rem;">
                        GO TO DOMAINS
                    </button>
                </div>
            `;
            return;
        }
        
        // Get today's sessions
        const sessionsResponse = await StudyAPI.getToday();
        let sessions = await normalizeStudySessions(sessionsResponse);
        
        // ✅ FILTER: Remove 0-hour entries
        sessions = sessions.filter(s => Number(s.duration || s.hours || s.time || s.durationHours || 0) > 0);
        
        // Calculate total hours
        const totalHours = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
        
        container.innerHTML = `
            <div style="background:rgba(15,15,26,0.8); border-radius:20px; padding:1.5rem; margin-bottom:2rem;">
                <div class="form-group">
                    <label>🎯 SELECT DOMAIN</label>
                    <select id="studySubject" style="width:100%; padding:0.75rem; background:rgba(255,255,255,0.05); border:1px solid rgba(0,240,255,0.2); border-radius:8px; color:white;">
                        ${subjectList.map(s => {
                            const idValue = s.id || s.subjectId || s.subject?.id || s.subject?.subjectId;
                            const label = s.name || s.subject?.name || 'Unknown';
                            const diff = s.difficulty || s.subject?.difficulty || 'N/A';
                            return `<option value="${idValue}">📚 ${label} (${diff})</option>`;
                        }).join('')}
                    </select>
                </div>
                <div style="display:flex; gap:1rem; flex-wrap:wrap; margin-top:1.5rem;">
                    <button class="btn-primary" onclick="addStudyTime(1.0)">
                        <i class="fas fa-plus-circle"></i> +1 HOUR
                    </button>
                    <button class="btn-primary" onclick="addStudyTime(0.5)">
                        <i class="fas fa-plus-circle"></i> +30 MIN
                    </button>
                    <button class="btn-secondary" onclick="showCustomTimeModal()">
                        <i class="fas fa-pen"></i> CUSTOM
                    </button>
                    <button class="btn-secondary" onclick="completeStudySession()" style="background:rgba(0,255,136,0.1); border-color:var(--accent-emerald); color:var(--accent-emerald);">
                        <i class="fas fa-check-circle"></i> COMPLETE SESSION
                    </button>
                </div>
            </div>
            <div class="progress-section">
                <h3 style="margin-bottom:1rem;">📊 TODAY'S SESSIONS</h3>
                ${renderSessionList(sessions, totalHours)}
            </div>
        `;
        
    } catch (error) {
        console.error('Error loading study interface:', error);
        container.innerHTML = `<div class="error-state">❌ ERROR: ${error.message}</div>`;
    }
}

// ✅ Updated renderSessionList - Shows only positive durations
function formatHours(value) {
    if (typeof value !== 'number' || Number.isNaN(value)) return '0';
    return Number(value.toFixed(2)).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function renderSessionList(sessions, totalHours) {
    if (!sessions || sessions.length === 0) {
        return '<p style="color:var(--text-muted); text-align:center; padding:2rem;">No study sessions recorded today. Start tracking your time!</p>';
    }
    
    return `
        <div style="margin-bottom:1rem; padding:0.75rem; background:rgba(0,240,255,0.05); border-radius:8px;">
            <strong>📈 Total Today:</strong> <span style="color:var(--neon-cyan); font-size:1.2rem;">${formatHours(totalHours)}</span> hours
        </div>
        <div style="overflow-x:auto;">
            <table class="data-table" style="width:100%;">
                <thead>
                    <tr style="border-bottom:1px solid rgba(0,240,255,0.2);">
                        <th style="padding:12px; text-align:left;">SUBJECT</th>
                        <th style="padding:12px; text-align:left;">DURATION</th>
                        <th style="padding:12px; text-align:left;">DATE</th>
                        <th style="padding:12px; text-align:left;">ACTION</th>
                    </tr>
                </thead>
                <tbody>
                    ${sessions.map(session => `
                        <tr style="border-bottom:1px solid rgba(0,240,255,0.1);">
                            <td style="padding:12px;">📚 ${session.subjectName || session.subject?.name || 'Unknown'}</td>
                            <td style="padding:12px; color:var(--neon-cyan); font-weight:bold;">${formatHours(session.duration || session.hours || session.time || session.durationHours)} hrs</td>
                            <td style="padding:12px;">${session.date || new Date().toLocaleDateString()}</td>
                            <td style="padding:12px;">
                                <button class="btn-icon" onclick="deleteSession(${session.sessionId})" style="color:var(--accent-crimson);">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// ============================================
// ADD STUDY TIME
// ============================================
async function addStudyTime(duration) {
    const subjectId = parseInt(document.getElementById('studySubject')?.value, 10);
    if (!subjectId || isNaN(subjectId)) {
        showToast('❌ Please select a subject first', 'error');
        return;
    }
    
    try {
        await StudyAPI.addTime(subjectId, duration);
        showToast(`✅ ${duration} hour(s) added successfully!`, 'success');
        await loadStudyInterface(); // Refresh
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

// ============================================
// CUSTOM TIME MODAL
// ============================================
function showCustomTimeModal() {
    const subjectId = document.getElementById('studySubject')?.value;
    if (!subjectId) {
        showToast('❌ Please select a subject first', 'error');
        return;
    }
    
    const modalHtml = `
        <div class="modal-overlay" id="customTimeModal">
            <div class="modal-container" style="max-width:400px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                    <h3 style="font-family:'Playfair Display',serif;">⏱️ CUSTOM DURATION</h3>
                    <button onclick="closeModal()" style="background:none; border:none; color:var(--text-muted); font-size:1.2rem; cursor:pointer;">✕</button>
                </div>
                <div class="form-group">
                    <label>Enter duration in hours</label>
                    <input type="number" id="customDuration" step="0.25" min="0.25" placeholder="e.g., 1.5, 2.25, 0.75" style="width:100%; padding:0.75rem;">
                </div>
                <div style="display:flex; gap:1rem; margin-top:1.5rem;">
                    <button class="btn-primary" onclick="addCustomTime()" style="flex:1;">ADD</button>
                    <button class="btn-secondary" onclick="closeModal()" style="flex:1;">CANCEL</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

async function addCustomTime() {
    const duration = parseFloat(document.getElementById('customDuration')?.value);
    
    if (isNaN(duration) || duration <= 0) {
        showToast('❌ Please enter a valid duration (e.g., 1.5, 2.25)', 'error');
        return;
    }
    
    closeModal();
    await addStudyTime(duration);
}

async function normalizeStudySessions(response) {
    if (!response) return [];

    let sessions = response.sessions || response.data?.sessions || response.data || response;
    if (!Array.isArray(sessions) && typeof sessions === 'object') {
        const gathered = [];
        Object.values(sessions).forEach(value => {
            if (Array.isArray(value)) {
                gathered.push(...value);
            } else if (value && typeof value === 'object') {
                const nested = Array.isArray(value.sessions) ? value.sessions : Object.values(value).flat();
                if (Array.isArray(nested)) gathered.push(...nested.filter(Boolean));
            }
        });
        sessions = gathered.length ? gathered : sessions;
    }

    if (Array.isArray(sessions)) return sessions;
    return [];
}

async function getCurrentSubjectSession(subjectId) {
    const subjectIdNumber = Number(subjectId);
    const todayResponse = await StudyAPI.getToday();
    const sessions = await normalizeStudySessions(todayResponse);
    return sessions.find(session => {
        const sessionSubjectId = Number(session.subjectId ?? session.subject?.id ?? session.subject?.subjectId);
        return !Number.isNaN(subjectIdNumber) && sessionSubjectId === subjectIdNumber;
    });
}

async function normalizePlannerPlans(response) {
    if (!response) return [];

    let plans = response.plans || response.data?.plans || response.data || response;
    if (!Array.isArray(plans) && typeof plans === 'object') {
        const gathered = [];
        Object.values(plans).forEach(value => {
            if (Array.isArray(value)) {
                gathered.push(...value);
            } else if (value && typeof value === 'object') {
                const nested = Array.isArray(value.plans) ? value.plans : Object.values(value).flat();
                if (Array.isArray(nested)) gathered.push(...nested.filter(Boolean));
            }
        });
        plans = gathered.length ? gathered : plans;
    }

    if (Array.isArray(plans)) return plans;
    return [];
}

async function getPlannedHoursForSubject(subjectId) {
    try {
        const subjectIdNumber = Number(subjectId);
        const planResponse = await PlannerAPI.getToday();
        const plans = await normalizePlannerPlans(planResponse);
        const plan = plans.find(entry => {
            const planSubjectId = Number(entry.subjectId ?? entry.subject?.id ?? entry.subject?.subjectId);
            return !Number.isNaN(subjectIdNumber) && planSubjectId === subjectIdNumber;
        });
        return Number(plan?.plannedTime || plan?.plannedHours || plan?.planned_time || plan?.planned_hours || 0);
    } catch (error) {
        console.warn('Could not fetch planner data:', error);
        return 0;
    }
}

// ============================================
// COMPLETE SESSION
// ============================================
async function completeStudySession() {
    const subjectId = parseInt(document.getElementById('studySubject')?.value, 10);
    if (!subjectId || isNaN(subjectId)) {
        showToast('❌ Please select a subject first', 'error');
        return;
    }
    
    const subjectSelect = document.getElementById('studySubject');
    const subjectName = subjectSelect.options[subjectSelect.selectedIndex]?.text || 'this subject';

    if (!confirm(`✅ Mark "${subjectName}" as completed for today?`)) {
        return;
    }

    try {
        let session = await getCurrentSubjectSession(subjectId);
        const plannedHours = await getPlannedHoursForSubject(subjectId);

        if (!session && plannedHours > 0) {
            showToast(`ℹ️ No active session for ${subjectName}. Adding ${plannedHours} planned hours from timetable...`, 'info');
            await StudyAPI.addTime(subjectId, plannedHours);
            session = await getCurrentSubjectSession(subjectId);
        }

        if (!session && plannedHours === 0) {
            showToast('❌ No study session found for today. Please add time first or ensure the subject exists in today\'s timetable.', 'error');
            return;
        }

        const currentDuration = Number(session?.duration || session?.hours || session?.time || session?.durationHours || 0);
        const remainingHours = Math.max(0, Number(plannedHours) - currentDuration);

        if (remainingHours > 0) {
            showToast(`ℹ️ Adding remaining ${remainingHours.toFixed(2)} planned hours for ${subjectName} before completing.`, 'info');
            await StudyAPI.addTime(subjectId, Number(remainingHours.toFixed(2)));
        }

        await StudyAPI.completeSession(subjectId);
        showToast(`✅ Session completed for ${subjectName}!`, 'success');
        await loadStudyInterface(); // Refresh
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

// ============================================
// DELETE SESSION
// ============================================
async function deleteSession(sessionId) {
    if (!confirm('⚠️ Delete this study session? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Note: Add delete endpoint in backend if needed
        showToast('ℹ️ Delete feature coming soon!', 'info');
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

// Helper function to close modal
window.closeModal = function() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
};