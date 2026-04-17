// ============================================
// SUBJECTS.JS - WITH HIDE/SHOW FEATURE
// ============================================

let showArchived = false;

async function loadSubjects() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem; flex-wrap:wrap; gap:1rem;">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem;">DOMAIN REGISTRY</h2>
            <div>
                <button class="btn-primary" onclick="showAddSubjectModal()">
                    <i class="fas fa-plus"></i> NEW DOMAIN
                </button>
                <button class="btn-secondary" onclick="toggleArchived()" id="archiveBtn" style="margin-left:0.5rem;">
                    <i class="fas fa-archive"></i> SHOW ARCHIVED
                </button>
            </div>
        </div>
        <div id="subjectsContainer"></div>
    `;
    await refreshSubjectsList();
}

async function toggleArchived() {
    showArchived = !showArchived;
    const btn = document.getElementById('archiveBtn');
    if (showArchived) {
        btn.innerHTML = '<i class="fas fa-eye"></i> SHOW ACTIVE';
        btn.style.background = 'rgba(0,240,255,0.2)';
    } else {
        btn.innerHTML = '<i class="fas fa-archive"></i> SHOW ARCHIVED';
        btn.style.background = 'transparent';
    }
    await refreshSubjectsList();
}

async function refreshSubjectsList() {
    const container = document.getElementById('subjectsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    
    try {
        let response;
        if (showArchived) {
            response = await SubjectAPI.getArchived();
        } else {
            response = await SubjectAPI.getActive();
        }
        
        let subjects = response.subjects || response;
        
        if (!subjects || subjects.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align:center; padding:3rem;">
                    <i class="fas fa-database" style="font-size:3rem; color:var(--text-muted); margin-bottom:1rem;"></i>
                    <p>${showArchived ? 'NO ARCHIVED DOMAINS' : 'NO ACTIVE DOMAINS'}</p>
                    <p style="font-size:0.8rem;">Click "NEW DOMAIN" to add subjects</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `<div class="subjects-grid">${subjects.map(subject => `
            <div class="subject-card" style="border-left: 3px solid ${subject.active ? 'var(--accent-emerald)' : 'var(--accent-crimson)'};">
                <div class="subject-header">
                    <span class="subject-name">📚 ${escapeHtml(subject.name)}</span>
                    <span class="difficulty-badge difficulty-${subject.difficulty.toLowerCase()}">${subject.difficulty.toUpperCase()}</span>
                </div>
                <div style="margin-top:0.5rem; font-size:0.7rem; color:${subject.active ? 'var(--accent-emerald)' : 'var(--accent-crimson)'};">
                    <i class="fas ${subject.active ? 'fa-check-circle' : 'fa-eye-slash'}"></i>
                    ${subject.active ? 'Active in timetable' : 'Hidden from timetable (data preserved)'}
                </div>
                <div class="subject-actions">
                    <button class="btn-icon" onclick="editSubject(${subject.id}, '${escapeHtml(subject.name)}', '${subject.difficulty}')">
                        <i class="fas fa-pen"></i> Edit
                    </button>
                    ${subject.active ? `
                        <button class="btn-icon" onclick="hideSubject(${subject.id}, '${escapeHtml(subject.name)}')" style="color:var(--accent-amber);">
                            <i class="fas fa-eye-slash"></i> Hide
                        </button>
                    ` : `
                        <button class="btn-icon" onclick="showSubject(${subject.id}, '${escapeHtml(subject.name)}')" style="color:var(--accent-emerald);">
                            <i class="fas fa-eye"></i> Show
                        </button>
                        <button class="btn-icon" onclick="deleteSubjectPermanently(${subject.id}, '${escapeHtml(subject.name)}')" style="color:var(--accent-crimson);">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    `}
                </div>
            </div>
        `).join('')}</div>`;
        
    } catch (error) {
        container.innerHTML = `<div class="error-state">❌ ERROR: ${error.message}</div>`;
    }
}

// ============================================
// HIDE SUBJECT (Remove from timetable, keep data)
// ============================================
async function hideSubject(id, name) {
    if (confirm(`⚠️ Hide "${name}" from timetable?\n\n✅ Study data will be preserved\n✅ Analytics will still show history\n✅ Can be restored anytime`)) {
        try {
            await SubjectAPI.hide(id);
            showToast(`✅ "${name}" hidden from timetable. Data preserved.`, 'success');
            await refreshSubjectsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    }
}

// ============================================
// SHOW SUBJECT (Add back to timetable)
// ============================================
async function showSubject(id, name) {
    try {
        await SubjectAPI.show(id);
        showToast(`✅ "${name}" added back to timetable!`, 'success');
        await refreshSubjectsList();
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

// ============================================
// PERMANENT DELETE (Use with caution)
// ============================================
async function deleteSubjectPermanently(id, name) {
    if (confirm(`⚠️⚠️ PERMANENT DELETE "${name}"?\n\n⚠️ This will delete ALL study data for this subject!\n⚠️ This action CANNOT be undone!\n\nRecommend using HIDE instead.`)) {
        try {
            await SubjectAPI.delete(id);
            showToast(`🗑️ "${name}" deleted permanently!`, 'success');
            await refreshSubjectsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    }
}

// ============================================
// ADD SUBJECT MODAL
// ============================================
function showAddSubjectModal() {
    const modalHtml = `
        <div class="modal-overlay" id="subjectModal">
            <div class="modal-container" style="max-width:400px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                    <h3 style="font-family:'Playfair Display',serif;">📚 ADD NEW DOMAIN</h3>
                    <button onclick="closeModal()" style="background:none; border:none; color:var(--text-muted); font-size:1.2rem; cursor:pointer;">✕</button>
                </div>
                <form id="addSubjectForm" onsubmit="createSubject(event)">
                    <div class="form-group">
                        <label>DOMAIN NAME</label>
                        <input type="text" id="subjectName" required placeholder="e.g., Mathematics">
                    </div>
                    <div class="form-group">
                        <label>DIFFICULTY LEVEL</label>
                        <select id="subjectDifficulty">
                            <option value="Hard">🔴 HARD (3x weight)</option>
                            <option value="Medium">🟡 MEDIUM (2x weight)</option>
                            <option value="Easy">🟢 EASY (1x weight)</option>
                        </select>
                    </div>
                    <div style="display:flex; gap:1rem; margin-top:1.5rem;">
                        <button type="submit" class="btn-primary" style="flex:1;">💾 CREATE</button>
                        <button type="button" class="btn-secondary" onclick="closeModal()" style="flex:1;">CANCEL</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

async function createSubject(event) {
    event.preventDefault();
    const name = document.getElementById('subjectName').value;
    const difficulty = document.getElementById('subjectDifficulty').value;
    
    try {
        await SubjectAPI.create({ name, difficulty });
        closeModal();
        showToast('✅ Domain created successfully!', 'success');
        await refreshSubjectsList();
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

// ============================================
// EDIT SUBJECT
// ============================================
async function editSubject(id, currentName, currentDifficulty) {
    const modalHtml = `
        <div class="modal-overlay" id="editSubjectModal">
            <div class="modal-container" style="max-width:400px;">
                <h3>✏️ EDIT DOMAIN</h3>
                <form id="editSubjectForm" onsubmit="updateSubject(event, ${id})">
                    <div class="form-group">
                        <label>DOMAIN NAME</label>
                        <input type="text" id="editSubjectName" value="${escapeHtml(currentName)}" required>
                    </div>
                    <div class="form-group">
                        <label>DIFFICULTY LEVEL</label>
                        <select id="editSubjectDifficulty">
                            <option value="Hard" ${currentDifficulty === 'Hard' ? 'selected' : ''}>🔴 HARD (3x weight)</option>
                            <option value="Medium" ${currentDifficulty === 'Medium' ? 'selected' : ''}>🟡 MEDIUM (2x weight)</option>
                            <option value="Easy" ${currentDifficulty === 'Easy' ? 'selected' : ''}>🟢 EASY (1x weight)</option>
                        </select>
                    </div>
                    <div style="display:flex; gap:1rem;">
                        <button type="submit" class="btn-primary">💾 UPDATE</button>
                        <button type="button" class="btn-secondary" onclick="closeModal()">CANCEL</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

async function updateSubject(event, id) {
    event.preventDefault();
    const name = document.getElementById('editSubjectName').value;
    const difficulty = document.getElementById('editSubjectDifficulty').value;
    
    try {
        await SubjectAPI.update(id, { name, difficulty });
        closeModal();
        showToast('✅ Domain updated!', 'success');
        await refreshSubjectsList();
    } catch (error) {
        showToast('❌ Error: ' + error.message, 'error');
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}