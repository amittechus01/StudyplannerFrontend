// ============================================
// COMPLETE FIXED TOPICS.JS
// ============================================

async function loadTopics() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem;">MEMORY VAULT</h2>
            <button class="btn-primary" onclick="showAddTopicModal()"><i class="fas fa-plus"></i> NEW ENTRY</button>
        </div>
        <div class="form-group">
            <label>SEARCH</label>
            <input type="text" id="topicSearch" placeholder="Search topics..." onkeyup="searchTopics()">
        </div>
        <div id="topicsContainer"></div>
    `;
    await refreshTopicsList();
}

async function refreshTopicsList() {
    const container = document.getElementById('topicsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    
    try {
        const response = await TopicAPI.getAll();
        console.log('Topics API Response:', response);
        
        let topics = [];
        if (Array.isArray(response)) {
            topics = response;
        } else if (response.data && Array.isArray(response.data)) {
            topics = response.data;
        } else if (response.topics && Array.isArray(response.topics)) {
            topics = response.topics;
        } else {
            topics = response || [];
        }
        
        if (!topics || topics.length === 0) {
            container.innerHTML = '<div class="empty-state">NO TOPICS RECORDED. ADD YOUR FIRST STUDY ENTRY.</div>';
            return;
        }
        
        container.innerHTML = `<div class="subjects-grid">${topics.map(topic => {
            let subjectName = 'Unknown Subject';
            if (topic.subjectName) {
                subjectName = topic.subjectName;
            } else if (topic.subject && typeof topic.subject === 'object') {
                subjectName = topic.subject.name || 'Unknown Subject';
            } else if (topic.subject && typeof topic.subject === 'string') {
                subjectName = topic.subject;
            }
            
            return `
            <div class="subject-card">
                <div class="subject-header">
                    <span class="subject-name">${escapeHtml(topic.topicName || 'Untitled')}</span>
                    <span class="difficulty-badge">${topic.strength || 'MEDIUM'}</span>
                </div>
                <p><strong>Subject:</strong> ${escapeHtml(subjectName)}</p>
                <p><strong>Studied:</strong> ${topic.studiedDate || new Date().toLocaleDateString()}</p>
                <p><strong>Revisions:</strong> ${topic.revisionCount || 0}</p>
                <div class="subject-actions">
                    <button class="btn-icon" onclick="editTopic(${topic.id}, '${escapeHtml(topic.topicName || '')}', '${topic.strength || 'MEDIUM'}', '${escapeHtml(topic.notes || '')}')">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="btn-icon" onclick="deleteTopic(${topic.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `}).join('')}</div>`;
        
    } catch (error) {
        console.error('Error loading topics:', error);
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}

// ============================================
// FIXED - ADD TOPIC MODAL WITH SUBJECTS
// ============================================

async function showAddTopicModal() {
    // First check if subjects exist
    const hasSubjects = await checkAndLoadSubjects();
    if (!hasSubjects) {
        showToast('Please add subjects first in DOMAINS section!', 'error');
        return;
    }
    
    const modalHtml = `
        <div class="modal-overlay" id="topicModal">
            <div class="modal-container" style="max-width:550px; max-height:80vh; overflow-y:auto;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem;">
                    <h3 style="font-family:'Playfair Display',serif;">📝 ADD STUDY ENTRY</h3>
                    <button onclick="closeModal()" style="background:none; border:none; color:var(--text-muted); font-size:1.2rem; cursor:pointer;">✕</button>
                </div>
                <form id="addTopicForm" onsubmit="createTopic(event)">
                    <div class="form-group">
                        <label>📚 SUBJECT <span style="color:var(--accent-crimson);">*</span></label>
                        <select id="topicSubjectId" required style="width:100%; padding:0.75rem;">
                            <option value="">-- Loading subjects... --</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>📖 TOPIC NAME <span style="color:var(--accent-crimson);">*</span></label>
                        <input type="text" id="topicName" required placeholder="e.g., Derivatives, Newton's Laws" style="width:100%;">
                    </div>
                    <div class="form-group">
                        <label>📝 CONTENT (NOTES)</label>
                        <textarea id="topicContent" rows="4" placeholder="What did you learn? Write your notes here..." style="width:100%;"></textarea>
                    </div>
                    <div class="form-group">
                        <label>💪 STRENGTH</label>
                        <select id="topicStrength" style="width:100%; padding:0.75rem;">
                            <option value="WEAK">🔴 WEAK - Need revision</option>
                            <option value="MEDIUM" selected>🟡 MEDIUM - Somewhat confident</option>
                            <option value="STRONG">🟢 STRONG - Fully mastered</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>📅 STUDY DATE</label>
                        <input type="date" id="topicDate" value="${new Date().toISOString().split('T')[0]}" style="width:100%;">
                    </div>
                    <div class="form-group">
                        <label>📌 NOTES</label>
                        <textarea id="topicNotes" rows="2" placeholder="Additional notes..." style="width:100%;"></textarea>
                    </div>
                    <div style="display:flex; gap:1rem; margin-top:1.5rem;">
                        <button type="submit" class="btn-primary" style="flex:1;">💾 SAVE</button>
                        <button type="button" class="btn-secondary" onclick="closeModal()" style="flex:1;">CANCEL</button>
                    </div>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Load subjects into dropdown
    await loadSubjectsForTopicSelect();
}

// ============================================
// FIXED - LOAD SUBJECTS INTO DROPDOWN
// ============================================

async function checkAndLoadSubjects() {
    try {
        console.log('Fetching subjects...');
        const response = await SubjectAPI.getAll();
        console.log('Subjects API Response:', response);
        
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
        
        console.log('Parsed subjects:', subjects);
        
        if (subjects.length === 0) {
            showToast('No subjects found! Please add subjects first in DOMAINS section.', 'error');
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Error checking subjects:', error);
        showToast('Error loading subjects: ' + error.message, 'error');
        return false;
    }
}

async function loadSubjectsForTopicSelect() {
    const select = document.getElementById('topicSubjectId');
    if (!select) return;
    
    select.innerHTML = '<option value="">⏳ Loading subjects...</option>';
    
    try {
        console.log('Fetching subjects for dropdown...');
        const response = await SubjectAPI.getAll();
        console.log('Subjects API Response:', response);
        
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
        
        console.log('Parsed subjects for dropdown:', subjects);
        
        if (subjects.length === 0) {
            select.innerHTML = '<option value="">❌ No subjects found. Add subjects first!</option>';
            showToast('Please add subjects first in DOMAINS section', 'error');
            return;
        }
        
        select.innerHTML = '<option value="">-- Select Subject --</option>';
        subjects.forEach(subject => {
            select.innerHTML += `<option value="${subject.id}">📚 ${subject.name} (${subject.difficulty})</option>`;
        });
        
        console.log(`✅ Loaded ${subjects.length} subjects into dropdown`);
        
    } catch (error) {
        console.error('Error loading subjects:', error);
        select.innerHTML = '<option value="">❌ Error loading subjects</option>';
        showToast('Error loading subjects: ' + error.message, 'error');
    }
}

async function createTopic(event) {
    event.preventDefault();
    
    const subjectId = document.getElementById('topicSubjectId').value;
    if (!subjectId) {
        showToast('Please select a subject', 'error');
        return;
    }
    
    const topicName = document.getElementById('topicName').value;
    if (!topicName) {
        showToast('Please enter topic name', 'error');
        return;
    }
    
    const data = {
        subjectId: parseInt(subjectId),
        topicName: topicName,
        content: document.getElementById('topicContent').value || '',
        strength: document.getElementById('topicStrength').value,
        studiedDate: document.getElementById('topicDate').value || new Date().toISOString().split('T')[0],
        notes: document.getElementById('topicNotes').value || ''
    };
    
    console.log('Sending topic data:', data);
    
    try {
        const response = await TopicAPI.save(data);
        console.log('Save response:', response);
        closeModal();
        showToast('✅ Topic saved successfully!', 'success');
        await refreshTopicsList();
    } catch (error) {
        console.error('Error saving topic:', error);
        showToast('❌ Error: ' + error.message, 'error');
    }
}

async function editTopic(id, name, strength, notes) {
    const newStrength = prompt('Update strength (WEAK/MEDIUM/STRONG):', strength);
    if (newStrength && ['WEAK', 'MEDIUM', 'STRONG'].includes(newStrength.toUpperCase())) {
        try {
            await TopicAPI.update(id, { 
                strength: newStrength.toUpperCase(),
                notes: notes 
            });
            showToast('✅ Topic updated successfully!', 'success');
            await refreshTopicsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    } else if (newStrength) {
        showToast('Invalid strength. Use WEAK, MEDIUM, or STRONG', 'error');
    }
}

async function deleteTopic(id) {
    if (confirm('Are you sure you want to delete this topic?')) {
        try {
            await TopicAPI.delete(id);
            showToast('✅ Topic deleted successfully!', 'success');
            await refreshTopicsList();
        } catch (error) {
            showToast('❌ Error: ' + error.message, 'error');
        }
    }
}

async function searchTopics() {
    const keyword = document.getElementById('topicSearch').value;
    if (!keyword || keyword.trim() === '') {
        await refreshTopicsList();
        return;
    }
    
    const container = document.getElementById('topicsContainer');
    container.innerHTML = '<div style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> SEARCHING...</div>';
    
    try {
        const response = await TopicAPI.search(keyword);
        let topics = [];
        if (Array.isArray(response)) {
            topics = response;
        } else if (response.data && Array.isArray(response.data)) {
            topics = response.data;
        } else {
            topics = response || [];
        }
        
        if (!topics || topics.length === 0) {
            container.innerHTML = '<div class="empty-state">No matching topics found.</div>';
            return;
        }
        
        container.innerHTML = `<div class="subjects-grid">${topics.map(topic => {
            let subjectName = 'Unknown Subject';
            if (topic.subjectName) subjectName = topic.subjectName;
            else if (topic.subject?.name) subjectName = topic.subject.name;
            
            return `
            <div class="subject-card">
                <h3>${escapeHtml(topic.topicName || 'Untitled')}</h3>
                <p>Subject: ${escapeHtml(subjectName)}</p>
                <p>Date: ${topic.studiedDate || 'N/A'}</p>
            </div>
        `}).join('')}</div>`;
    } catch (error) {
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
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