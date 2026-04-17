// ============================================
// PLANNER.JS - BACKEND API KE HISAAB SE
// ============================================

async function loadPlanner() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="margin-bottom:2rem;">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem; margin-bottom:1rem;">DAILY BLUEPRINT</h2>
            <div style="display:flex; gap:1rem; align-items:flex-end; flex-wrap:wrap;">
                <div class="form-group" style="flex:1; min-width:150px;">
                    <label>🎯 ALLOCATED HOURS</label>
                    <input type="number" id="totalHours" value="6" step="0.5" style="width:100%;">
                </div>
                <button class="btn-primary" onclick="generatePlan()">
                    <i class="fas fa-magic"></i> GENERATE
                </button>
                <button class="btn-secondary" onclick="regeneratePlan()">
                    <i class="fas fa-sync"></i> REGENERATE
                </button>
                <button class="btn-secondary" onclick="deleteTodayPlan()" style="border-color:var(--accent-crimson); color:var(--accent-crimson);">
                    <i class="fas fa-trash"></i> DELETE ALL
                </button>
            </div>
        </div>
        <div id="planContainer"></div>
    `;
    await refreshPlan();
}

// ============================================
// GENERATE PLAN (POST /planner/generate)
// ============================================
async function generatePlan() {
    const hours = parseFloat(document.getElementById('totalHours').value);
    if (!hours || hours <= 0) { 
        showToast('❌ Please enter valid hours', 'error'); 
        return; 
    }
    
    try {
        const response = await PlannerAPI.generate(hours);
        console.log('Generate response:', response);
        showToast(`✅ ${response.message || 'Timetable generated successfully!'}`, 'success');
        await refreshPlan();
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// REGENERATE PLAN (POST /planner/regenerate)
// ============================================
async function regeneratePlan() {
    const hours = parseFloat(document.getElementById('totalHours').value);
    if (!hours || hours <= 0) { 
        showToast('❌ Please enter valid hours', 'error'); 
        return; 
    }
    
    try {
        const response = await PlannerAPI.regenerate(hours);
        console.log('Regenerate response:', response);
        showToast(`✅ ${response.message || 'Plan regenerated successfully!'}`, 'success');
        await refreshPlan();
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// DELETE TODAY'S PLAN (DELETE /planner/delete-today)
// ============================================
async function deleteTodayPlan() {
    if (!confirm('⚠️ Are you sure you want to delete ALL plans for today? This cannot be undone.')) {
        return;
    }
    
    try {
        const response = await PlannerAPI.deleteToday();
        console.log('Delete response:', response);
        showToast(`✅ ${response.message || 'Today\'s plan deleted!'}`, 'success');
        await refreshPlan();
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// DELETE SPECIFIC SUBJECT PLAN (DELETE /planner/delete-subject/{subjectId})
// ============================================
async function deleteSubjectPlan(subjectId, subjectName) {
    if (!confirm(`⚠️ Remove "${subjectName}" from today's plan?`)) {
        return;
    }
    
    try {
        const response = await PlannerAPI.deleteSubject(subjectId);
        console.log('Delete subject response:', response);
        showToast(`✅ ${response.message || 'Subject removed from plan!'}`, 'success');
        await refreshPlan();
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// UPDATE PLAN TIME (PUT /planner/update-plan/{subjectId})
// ============================================
async function editPlanTime(subjectId, currentTime, subjectName) {
    const newTime = prompt(`✏️ Enter new planned hours for ${subjectName}:`, currentTime);
    
    if (newTime === null) return; // User cancelled
    
    const parsedTime = parseFloat(newTime);
    if (isNaN(parsedTime) || parsedTime <= 0) {
        showToast('❌ Please enter a valid positive number', 'error');
        return;
    }
    
    try {
        const response = await PlannerAPI.updatePlan(subjectId, parsedTime);
        console.log('Update plan response:', response);
        showToast(`✅ ${response.message || 'Plan updated successfully!'}`, 'success');
        await refreshPlan();
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// GET SUBJECT PLAN (GET /planner/subject/{subjectId})
// ============================================
async function viewSubjectPlan(subjectId) {
    try {
        const response = await PlannerAPI.getSubjectPlan(subjectId);
        console.log('Subject plan:', response);
        const plan = response.plan || response;
        showToast(`📖 Planned: ${plan.plannedTime} hours for this subject`, 'info');
    } catch (error) { 
        showToast('❌ Error: ' + error.message, 'error'); 
    }
}

// ============================================
// REFRESH TODAY'S PLAN (GET /planner/today)
// ============================================
async function refreshPlan() {
    const container = document.getElementById('planContainer');
    container.innerHTML = '<div style="text-align:center;padding:2rem;"><i class="fas fa-spinner fa-spin"></i> LOADING PLAN...</div>';
    
    try {
        const response = await PlannerAPI.getToday();
        console.log('Today\'s plan response:', response);
        
        const plans = response.plans || [];
        const totalPlanned = response.totalPlannedHours || 0;
        const date = response.date || new Date().toLocaleDateString();
        
        if (plans.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align:center; padding:3rem;">
                    <i class="fas fa-calendar-day" style="font-size:3rem; color:var(--text-muted); margin-bottom:1rem;"></i>
                    <p>NO ACTIVE BLUEPRINT FOR ${date}</p>
                    <p style="font-size:0.8rem;">Click GENERATE to create today's study plan</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div style="margin-bottom:1rem; padding:1rem; background:rgba(0,240,255,0.05); border-radius:12px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
                    <div>
                        <strong>📅 Date:</strong> ${date}
                    </div>
                    <div>
                        <strong>📊 Total Planned:</strong> <span style="color:var(--neon-cyan);">${totalPlanned} hours</span>
                    </div>
                </div>
            </div>
            <div class="subjects-grid">
                ${plans.map(plan => {
                    const subjectId = plan.subject?.id || plan.subjectId;
                    const subjectName = plan.subject?.name || plan.subjectName || 'Unknown';
                    const plannedTime = plan.plannedTime || 0;
                    const progress = plan.progress || 0;
                    
                    return `
                    <div class="subject-card">
                        <div class="subject-header">
                            <span class="subject-name">📚 ${escapeHtml(subjectName)}</span>
                            <span class="difficulty-badge">⏱️ ${plannedTime} HRS</span>
                        </div>
                        <div class="progress-bar-container" style="margin:1rem 0;">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                            <button class="btn-icon" onclick="editPlanTime(${subjectId}, ${plannedTime}, '${escapeHtml(subjectName)}')">
                                <i class="fas fa-pen"></i> Edit
                            </button>
                            <button class="btn-icon" onclick="deleteSubjectPlan(${subjectId}, '${escapeHtml(subjectName)}')" style="color:var(--accent-crimson);">
                                <i class="fas fa-trash"></i> Remove
                            </button>
                            <button class="btn-icon" onclick="viewSubjectPlan(${subjectId})">
                                <i class="fas fa-info-circle"></i> Details
                            </button>
                        </div>
                    </div>
                `}).join('')}
            </div>
        `;
        
    } catch (error) { 
        console.error('Refresh plan error:', error);
        container.innerHTML = `<div class="error-state">❌ ERROR: ${error.message}<br><br>
            <button class="btn-primary" onclick="refreshPlan()">RETRY</button></div>`;
    }
}

// Helper function to escape HTML
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}