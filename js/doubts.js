// ============================================
// COMPLETE FIXED DOUBTS.JS
// ============================================

async function loadDoubts() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem;">ANOMALY TRACKER</h2>
            <div>
                <button class="btn-primary" onclick="showAddDoubtModal()"><i class="fas fa-plus"></i> NEW ANOMALY</button>
                <button class="btn-secondary" onclick="loadPendingDoubts()" style="margin-left:0.5rem;"><i class="fas fa-clock"></i> PENDING</button>
            </div>
        </div>
        <div id="doubtsContainer"></div>
        <div style="margin-top:1rem;">
            <button class="btn-secondary" onclick="loadDoubtStats()"><i class="fas fa-chart-bar"></i> VIEW STATISTICS</button>
        </div>
    `;
    await refreshDoubtsList();
}

async function refreshDoubtsList() {
    const container = document.getElementById('doubtsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    
    try {
        const response = await DoubtAPI.getAll();
        console.log('Doubts API Response:', response);
        
        // Handle different response structures
        let doubts = [];
        if (Array.isArray(response)) {
            doubts = response;
        } else if (response.data && Array.isArray(response.data)) {
            doubts = response.data;
        } else if (response.doubts && Array.isArray(response.doubts)) {
            doubts = response.doubts;
        } else {
            doubts = response || [];
        }
        
        console.log('Parsed doubts:', doubts);
        
        if (!doubts || doubts.length === 0) {
            container.innerHTML = '<div class="empty-state">NO ANOMALIES RECORDED. ADD YOUR FIRST DOUBT.</div>';
            return;
        }
        
        container.innerHTML = `<div class="subjects-grid">${doubts.map(doubt => {
            // ✅ FIX: Extract subject name safely
            let subjectName = 'Unknown Subject';
            if (doubt.subjectName) {
                subjectName = doubt.subjectName;
            } else if (doubt.subject && typeof doubt.subject === 'object') {
                subjectName = doubt.subject.name || 'Unknown Subject';
            } else if (doubt.subject && typeof doubt.subject === 'string') {
                subjectName = doubt.subject;
            }
            
            // Priority badge styling
            let priorityClass = 'difficulty-medium';
            let priorityText = doubt.priority || 'MEDIUM';
            if (priorityText === 'HIGH') priorityClass = 'difficulty-hard';
            else if (priorityText === 'LOW') priorityClass = 'difficulty-easy';
            
            // Status color
            const isResolved = doubt.status === 'RESOLVED';
            const statusColor = isResolved ? 'var(--accent-emerald)' : 'var(--accent-crimson)';
            
            return `
            <div class="subject-card">
                <div class="subject-header">
                    <span class="subject-name">${escapeHtml(doubt.topicName || 'Untitled')}</span>
                    <span class="difficulty-badge ${priorityClass}">${priorityText}</span>
                </div>
                <p><strong>Subject:</strong> <span style="color:var(--neon-cyan);">${escapeHtml(subjectName)}</span></p>
                <p><strong>Description:</strong> ${escapeHtml(doubt.description?.substring(0, 100) || 'No description')}${doubt.description?.length > 100 ? '...' : ''}</p>
                <p><strong>Status:</strong> <span style="color:${statusColor}; font-weight:bold;">${doubt.status || 'PENDING'}</span></p>
                <p><strong>Date:</strong> ${doubt.doubtDate || new Date().toLocaleDateString()}</p>
                ${doubt.solution ? `<p><strong>Solution:</strong> ${escapeHtml(doubt.solution.substring(0, 80))}${doubt.solution.length > 80 ? '...' : ''}</p>` : ''}
                <div class="subject-actions">
                    ${!isResolved ? `<button class="btn-icon" onclick="resolveDoubt(${doubt.id})" style="color:var(--accent-emerald);"><i class="fas fa-check"></i> Resolve</button>` : ''}
                    <button class="btn-icon" onclick="editDoubt(${doubt.id})"><i class="fas fa-pen"></i></button>
                    <button class="btn-icon" onclick="deleteDoubt(${doubt.id})" style="color:var(--accent-crimson);"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `}).join('')}</div>`;
        
    } catch (error) {
        console.error('Error loading doubts:', error);
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}

async function loadPendingDoubts() {
    const container = document.getElementById('doubtsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING PENDING...</div>';
    
    try {
        const response = await DoubtAPI.getPending();
        console.log('Pending Doubts Response:', response);
        
        let doubts = [];
        if (Array.isArray(response)) {
            doubts = response;
        } else if (response.data && Array.isArray(response.data)) {
            doubts = response.data;
        } else {
            doubts = response || [];
        }
        
        if (!doubts || doubts.length === 0) {
            container.innerHTML = '<div class="empty-state">🎉 NO PENDING ANOMALIES! GREAT JOB!</div>';
            return;
        }
        
        container.innerHTML = `<div class="subjects-grid">${doubts.map(doubt => {
            let subjectName = 'Unknown Subject';
            if (doubt.subjectName) subjectName = doubt.subjectName;
            else if (doubt.subject?.name) subjectName = doubt.subject.name;
            
            return `
            <div class="subject-card" style="border-left: 3px solid var(--accent-crimson);">
                <div class="subject-header">
                    <span class="subject-name">⚠️ ${escapeHtml(doubt.topicName || 'Untitled')}</span>
                    <span class="difficulty-badge difficulty-hard">${doubt.priority || 'MEDIUM'}</span>
                </div>
                <p><strong>Subject:</strong> ${escapeHtml(subjectName)}</p>
                <p><strong>Description:</strong> ${escapeHtml(doubt.description?.substring(0, 100) || 'No description')}</p>
                <div class="subject-actions">
                    <button class="btn-icon" onclick="resolveDoubt(${doubt.id})" style="color:var(--accent-emerald);"><i class="fas fa-check"></i> Resolve</button>
                    <button class="btn-icon" onclick="deleteDoubt(${doubt.id})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `}).join('')}</div>`;
        
    } catch (error) {
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}

async function loadDoubtStats() {
    try {
        const stats = await DoubtAPI.getStatistics();
        console.log('Doubt Stats:', stats);
        
        const data = stats.data || stats;
        showToast(
            `📊 STATISTICS | Total: ${data.totalDoubts || 0} | Pending: ${data.pendingDoubts || 0} | Resolved: ${data.resolvedDoubts || 0} | Rate: ${data.resolutionRate || 0}%`,
            'success'
        );
    } catch (error) {
        showToast('Error loading stats: ' + error.message, 'error');
    }
}

// ============================================
// FIXED - ADD DOUBT MODAL WITH SUBJECTS
// ============================================

async function showAddDoubtModal() {
    // First check if subjects exist
    const hasSubjects = await checkSubjectsExist();
    if (!hasSubjects) {
        showToast('Please add subjects first in DOMAINS section!', 'error');
        return;
    }
    
    const modalHtml = `
        <div class="modal-overlay" id="doubtModal">
            <div class="modal-container" style="max-width:550px; max-height:80vh; overflow-y:auto;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                    <h3 style="font-family:'Playfair Display',serif;">⚠️ REPORT ANOMALY</h3>
                    <button onclick="closeModal()" style="background:none; border:none; color:var(--text-muted); font-size:1.2rem; cursor:pointer;">✕</button>
                </div>
                <form id="addDoubtForm" onsubmit="createDoubt(event)">
                    <div class="form-group">
                        <label>📚 SUBJECT <span style="color:var(--accent-crimson);">*</span></label>
                        <select id="doubtSubjectId" required style="width:100%; padding:0.75rem;">
                            <option value="">-- Loading subjects... --</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>📖 TOPIC NAME <span style="color:var(--accent-crimson);">*</span></label>
                        <input type="text" id="doubtTopic" required placeholder="e.g., Integration, Work-Energy Theorem" style="width:100%;">
                    </div>
                    <div class="form-group">
                        <label>📝 DESCRIPTION <span style="color:var(--accent-crimson);">*</span></label>
                        <textarea id="doubtDescription" rows="4" placeholder="Describe your doubt in detail. What part don't you understand?" required style="width:100%;"></textarea>
                    </div>
                    <div class="form-group">
                        <label>⚠️ PRIORITY</label>
                        <select id="doubtPriority" style="width:100%; padding:0.75rem;">
                            <option value="HIGH">🔴 HIGH - Urgent, blocking progress</option>
                            <option value="MEDIUM" selected>🟡 MEDIUM - Important, can wait a bit</option>
                            <option value="LOW">🟢 LOW - Can wait, not urgent</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>📅 DATE</label>
                        <input type="date" id="doubtDate" value="${new Date().toISOString().split('T')[0]}" style="width:100%;">
                    </div>
                    <div style="display:flex; gap:1rem; margin-top:1.5rem;">
                        <button type="submit" class="btn-primary" style="flex:1;">🚨 SUBMIT ANOMALY</button>
                        <button type="button" class="btn-secondary" onclick="closeModal()" style="flex:1;">CANCEL</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Load subjects into dropdown
    await loadSubjectsForDoubtSelect();
}

async function checkSubjectsExist() {
    try {
        const response = await SubjectAPI.getAll();
        let subjects = [];
        if (Array.isArray(response)) {
            subjects = response;
        } else if (response.subjects && Array.isArray(response.subjects)) {
            subjects = response.subjects;
        } else if (response.data && Array.isArray(response.data)) {
            subjects = response.data;
        } else {
            subjects = response || [];
        }
        
        if (subjects.length === 0) {
            return false;
        }
        return true;
    } catch (error) {
        console.error('Error checking subjects:', error);
        return false;
    }
}

async function loadSubjectsForDoubtSelect() {
    const select = document.getElementById('doubtSubjectId');
    if (!select) return;
    
    select.innerHTML = '<option value="">⏳ Loading subjects...</option>';
    
    try {
        const response = await SubjectAPI.getAll();
        console.log('Subjects for doubt dropdown:', response);
        
        let subjects = [];
        if (Array.isArray(response)) {
            subjects = response;
        } else if (response.subjects && Array.isArray(response.subjects)) {
            subjects = response.subjects;
        } else if (response.data && Array.isArray(response.data)) {
            subjects = response.data;
        } else {
            subjects = response || [];
        }
        
        if (subjects.length === 0) {
            select.innerHTML = '<option value="">❌ No subjects found. Add subjects first!</option>';
            return;
        }
        
        select.innerHTML = '<option value="">-- Select Subject --</option>';
        subjects.forEach(subject => {
            select.innerHTML += `<option value="${subject.id}">📚 ${subject.name} (${subject.difficulty})</option>`;
        });
        
        console.log(`✅ Loaded ${subjects.length} subjects into doubt dropdown`);
        
    } catch (error) {
        console.error('Error loading subjects:', error);
        select.innerHTML = '<option value="">❌ Error loading subjects</option>';
        showToast('Error loading subjects: ' + error.message, 'error');
    }
}

async function createDoubt(event) {
    event.preventDefault();
    
    const subjectId = document.getElementById('doubtSubjectId').value;
    if (!subjectId) {
        showToast('Please select a subject', 'error');
        return;
    }
    
    const topicName = document.getElementById('doubtTopic').value;
    if (!topicName) {
        showToast('Please enter topic name', 'error');
        return;
    }
    
    const description = document.getElementById('doubtDescription').value;
    if (!description) {
        showToast('Please enter description', 'error');
        return;
    }
    
    const data = {
        subjectId: parseInt(subjectId),
        topicName: topicName,
        description: description,
        priority: document.getElementById('doubtPriority').value,
        doubtDate: document.getElementById('doubtDate').value || new Date().toISOString().split('T')[0]
    };
    
    console.log('Sending doubt data:', data);
    
    try {
        const response = await DoubtAPI.save(data);
        console.log('Save response:', response);
        closeModal();
        showToast('✅ Anomaly reported successfully!', 'success');
        await refreshDoubtsList();
    } catch (error) {
        console.error('Error saving doubt:', error);
        showToast('❌ Error: ' + error.message, 'error');
    }
}

async function resolveDoubt(id) {
    const solution = prompt('📝 Enter solution/explanation for this doubt:');
    if (solution && solution.trim()) {
        try {
            await DoubtAPI.resolve(id, solution);
            showToast('✅ Anomaly resolved! Solution saved.', 'success');
            await refreshDoubtsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    } else if (solution !== null) {
        showToast('Solution cannot be empty', 'error');
    }
}

async function editDoubt(id) {
    const newDesc = prompt('✏️ Update description:');
    if (newDesc && newDesc.trim()) {
        try {
            await DoubtAPI.update(id, { description: newDesc });
            showToast('✅ Anomaly updated!', 'success');
            await refreshDoubtsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    }
}

async function deleteDoubt(id) {
    if (confirm('⚠️ Permanently delete this anomaly? This action cannot be undone.')) {
        try {
            await DoubtAPI.delete(id);
            showToast('✅ Anomaly deleted!', 'success');
            await refreshDoubtsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

window.closeModal = function() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
};