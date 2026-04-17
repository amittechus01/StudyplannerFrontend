async function loadGoals() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem;">TARGETS</h2>
            <button class="btn-primary" onclick="showAddGoalModal()"><i class="fas fa-plus"></i> NEW TARGET</button>
        </div>
        <div id="goalsContainer"></div>
    `;
    await refreshGoalsList();
}

async function refreshGoalsList() {
    const container = document.getElementById('goalsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    try {
        const goals = await GoalAPI.getAll();
        if (!goals || goals.length === 0) { container.innerHTML = '<div class="empty-state">NO TARGETS SET. CREATE YOUR FIRST GOAL.</div>'; return; }
        container.innerHTML = `<div class="subjects-grid">${goals.map(goal => `
            <div class="subject-card">
                <div class="subject-header"><span class="subject-name">${goal.subjectName || 'All Subjects'}</span><span class="difficulty-badge">${goal.targetHours} HRS</span></div>
                <p><strong>Timeline:</strong> ${goal.timeline}</p>
                <p><strong>Progress:</strong> ${goal.achievedHours || 0}/${goal.targetHours} hrs (${Math.round(goal.progress || 0)}%)</p>
                <div class="progress-bar-container"><div class="progress-fill" style="width: ${goal.progress || 0}%"></div></div>
                <div class="subject-actions">
                    <button class="btn-icon" onclick="viewGoalProgress(${goal.id})"><i class="fas fa-chart-line"></i></button>
                    <button class="btn-icon" onclick="editGoal(${goal.id}, ${goal.targetHours}, '${goal.description || ''}')"><i class="fas fa-pen"></i></button>
                    <button class="btn-icon" onclick="deleteGoal(${goal.id})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join('')}</div>`;
    } catch (error) { container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`; }
}

function showAddGoalModal() {
    const modalHtml = `<div class="modal-overlay" id="goalModal"><div class="modal-container"><h3>CREATE NEW TARGET</h3><form id="addGoalForm" onsubmit="createGoal(event)"><div class="form-group"><label>SUBJECT (optional)</label><select id="goalSubjectId"><option value="">All Subjects</option></select></div><div class="form-group"><label>TARGET HOURS</label><input type="number" id="goalTargetHours" step="0.5" required></div><div class="form-group"><label>TIMELINE</label><select id="goalTimeline"><option value="DAILY">DAILY</option><option value="WEEKLY">WEEKLY</option><option value="MONTHLY">MONTHLY</option></select></div><div class="form-group"><label>DESCRIPTION</label><textarea id="goalDescription" rows="2"></textarea></div><div class="form-group"><label>START DATE</label><input type="date" id="goalStartDate"></div><div class="form-group"><label>END DATE</label><input type="date" id="goalEndDate"></div><div style="display:flex; gap:1rem;"><button type="submit" class="btn-primary">CREATE</button><button type="button" class="btn-secondary" onclick="closeModal()">CANCEL</button></div></form></div></div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    loadSubjectsForSelect();
}

async function loadSubjectsForSelect() {
    try {
        const subjects = await SubjectAPI.getAll();
        const subjectList = subjects.subjects || subjects;
        const select = document.getElementById('goalSubjectId');
        if (select) subjectList.forEach(s => { select.innerHTML += `<option value="${s.id}">${s.name}</option>`; });
    } catch (error) { console.error(error); }
}

async function createGoal(event) {
    event.preventDefault();
    const data = {
        subjectId: document.getElementById('goalSubjectId').value || null,
        targetHours: parseFloat(document.getElementById('goalTargetHours').value),
        timeline: document.getElementById('goalTimeline').value,
        description: document.getElementById('goalDescription').value,
        startDate: document.getElementById('goalStartDate').value,
        endDate: document.getElementById('goalEndDate').value
    };
    try {
        await GoalAPI.create(data);
        closeModal(); showToast('Target created', 'success');
        await refreshGoalsList();
    } catch (error) { showToast(error.message, 'error'); }
}

async function viewGoalProgress(id) {
    try {
        const progress = await GoalAPI.getProgress(id);
        showToast(`Progress: ${Math.round(progress.progressPercentage)}% - ${progress.status}`, 'success');
    } catch (error) { showToast(error.message, 'error'); }
}

async function editGoal(id, currentHours, currentDesc) {
    const newHours = prompt('Enter new target hours:', currentHours);
    if (newHours && !isNaN(newHours)) {
        try {
            await GoalAPI.update(id, { targetHours: parseFloat(newHours), description: currentDesc });
            showToast('Target updated', 'success');
            await refreshGoalsList();
        } catch (error) { showToast(error.message, 'error'); }
    }
}

async function deleteGoal(id) {
    if (confirm('Delete this target?')) {
        try {
            await GoalAPI.delete(id);
            showToast('Target deleted', 'success');
            await refreshGoalsList();
        } catch (error) { showToast(error.message, 'error'); }
    }
}