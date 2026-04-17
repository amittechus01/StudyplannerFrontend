// ============================================
// COMPLETE ANALYTICS & HEATMAP SYSTEM
// ============================================

async function loadAnalytics() {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = `
        <style>
            .heatmap-legend {
                display: flex;
                gap: 1rem;
                justify-content: flex-end;
                margin-bottom: 1rem;
                padding: 0.5rem;
                background: rgba(15,15,26,0.5);
                border-radius: 8px;
            }
            .legend-item {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 0.7rem;
                color: var(--text-muted);
            }
            .legend-color {
                width: 12px;
                height: 12px;
                border-radius: 3px;
            }
            .heatmap-month {
                margin-bottom: 1.2rem;
                max-width: 340px;
            }
            .heatmap-month-title {
                font-family: 'Playfair Display', serif;
                font-size: 0.9rem;
                margin-bottom: 0.5rem;
                color: #ff4d4d;
            }
            .heatmap-weekdays {
                display: grid;
                grid-template-columns: repeat(7, 1fr);
                gap: 4px;
                margin-bottom: 6px;
                padding-left: 4px;
            }
            .weekday-label {
                font-size: 0.55rem;
                color: var(--text-muted);
                text-align: center;
                letter-spacing: 0.5px;
            }
            .heatmap-rows {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .heatmap-row {
                display: flex;
                gap: 4px;
                align-items: center;
            }
            .week-label {
                width: 18px;
                font-size: 0.55rem;
                color: var(--text-muted);
                text-align: right;
            }
            .heatmap-cells {
                display: grid;
                grid-template-columns: repeat(7, 1fr);
                gap: 4px;
                flex: 1;
            }
            .heatmap-cell {
                width: 22px;
                height: 22px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.18s ease;
                border: 1px solid transparent;
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .heatmap-cell:hover {
                transform: scale(1.1);
                border-color: #ff4d4d;
                box-shadow: 0 0 0 4px rgba(255, 77, 77, 0.12);
            }
            .heatmap-cell-date {
                color: #20ff20;
                font-size: 0.55rem;
                font-weight: 700;
                line-height: 1;
            }
            .heatmap-tooltip {
                position: fixed;
                pointer-events: none;
                z-index: 3000;
                background: #ff4d4d;
                color: #8cff65;
                padding: 0.35rem 0.6rem;
                border-radius: 8px;
                font-size: 0.75rem;
                font-weight: 700;
                box-shadow: 0 12px 24px rgba(0,0,0,0.25);
                white-space: nowrap;
            }
            .intensity-high { background: #32c54e; }
            .intensity-medium { background: #7dde8e; }
            .intensity-low { background: #c8f1cf; }
            .intensity-none { background: #f5f7f1; border-color: rgba(255,255,255,0.2); }
            .heatmap-controls {
                display: flex;
                gap: 1rem;
                margin-bottom: 2rem;
                flex-wrap: wrap;
            }
            .year-selector {
                display: flex;
                gap: 0.5rem;
                align-items: center;
            }
            .year-selector select {
                background: rgba(15,15,26,0.8);
                border: 1px solid rgba(0,240,255,0.3);
                border-radius: 8px;
                padding: 0.5rem 1rem;
                color: var(--text-primary);
                font-family: 'Space Mono', monospace;
            }
            .popup-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.85);
                backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 2000;
            }
            .popup-card {
                background: linear-gradient(135deg, #0f0f1a, #0a0a0f);
                border: 1px solid var(--neon-cyan);
                border-radius: 24px;
                padding: 2rem;
                max-width: 400px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                animation: modalSlideIn 0.3s ease;
            }
            .popup-card h3 {
                font-family: 'Playfair Display', serif;
                color: var(--neon-cyan);
                margin-bottom: 1rem;
            }
            .popup-stats {
                margin: 1rem 0;
                padding: 1rem;
                background: rgba(0,240,255,0.05);
                border-radius: 12px;
            }
            .subject-breakdown {
                margin-top: 1rem;
            }
            .subject-item {
                display: flex;
                justify-content: space-between;
                padding: 0.5rem 0;
                border-bottom: 1px solid rgba(0,240,255,0.1);
            }
        </style>
        
        <div class="analytics-header">
            <h2 style="font-family:'Playfair Display',serif; font-size:2rem; margin-bottom:1rem;">INSIGHTS</h2>
            <div class="heatmap-controls">
                <button class="btn-primary" onclick="loadAnalyticsDashboard()">📊 DASHBOARD</button>
                <button class="btn-primary" onclick="loadSubjectTrends()">📈 SUBJECT TRENDS</button>
                <button class="btn-primary" onclick="loadHeatmap()">🔥 HEATMAP</button>
                <div class="year-selector">
                    <span style="color:var(--text-muted);">YEAR:</span>
                    <select id="heatmapYear" onchange="loadYearlyHeatmap()">
                        <option value="2024">2024</option>
                        <option value="2025">2025</option>
                        <option value="2026" selected>2026</option>
                    </select>
                </div>
            </div>
        </div>
        <div id="analyticsContainer"></div>
    `;
    await loadHeatmap();
}

// ============================================
// HEATMAP FUNCTIONS
// ============================================

async function loadHeatmap() {
    const container = document.getElementById('analyticsContainer');
    container.innerHTML = '<div style="text-align:center;padding:3rem;"><i class="fas fa-spinner fa-spin"></i> LOADING HEATMAP...</div>';
    
    try {
        const year = document.getElementById('heatmapYear')?.value || 2026;
        const response = await AnalyticsAPI.getYearlyHeatmap(year);
        const yearlyData = response.data || response;
        
        let html = `<div class="heatmap-legend">
            <div class="legend-item"><div class="legend-color intensity-high"></div><span>4+ hours (Elite)</span></div>
            <div class="legend-item"><div class="legend-color intensity-medium"></div><span>2-4 hours (Good)</span></div>
            <div class="legend-item"><div class="legend-color intensity-low"></div><span>0-2 hours (Low)</span></div>
            <div class="legend-item"><div class="legend-color intensity-none"></div><span>No study (Rest)</span></div>
        </div>`;
        
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
        
        for (let month = 0; month < 12; month++) {
            const monthName = months[month];
            const monthData = yearlyData[monthName] || [];
            
            if (monthData.length > 0) {
                html += `<div class="heatmap-month">
                    <div class="heatmap-month-title">${monthName.toUpperCase()} ${year}</div>
                    <div class="heatmap-weekdays">
                        <div class="weekday-label">MON</div>
                        <div class="weekday-label">TUE</div>
                        <div class="weekday-label">WED</div>
                        <div class="weekday-label">THU</div>
                        <div class="weekday-label">FRI</div>
                        <div class="weekday-label">SAT</div>
                        <div class="weekday-label">SUN</div>
                    </div>
                    <div class="heatmap-rows">
                `;
                
                // Group by weeks (7 days per row)
                for (let i = 0; i < monthData.length; i += 7) {
                    const weekData = monthData.slice(i, i + 7);
                    const weekNum = Math.floor(i / 7) + 1;
                    html += `<div class="heatmap-row">
                        <div class="week-label">W${weekNum}</div>
                        <div class="heatmap-cells">
                    `;
                    
                    for (let j = 0; j < 7; j++) {
                        const day = weekData[j];
                        if (day) {
                            const intensity = day.intensity || 'none';
                            const title = `${day.date}: ${day.totalStudyTime || 0} hrs | ${day.sessionCount || 0} sessions`;
                            const displayDate = day.date ? new Date(day.date).getDate() : '';
                            html += `<div class="heatmap-cell intensity-${intensity}"
                                onclick="showHeatmapDayDetails('${day.date}')"
                                onmouseover="showHeatmapTooltip(event, '${displayDate}')"
                                onmousemove="moveHeatmapTooltip(event)"
                                onmouseout="hideHeatmapTooltip()"
                                title="${title}">
                                <span class="heatmap-cell-date">${displayDate}</span>
                            </div>`;
                        } else {
                            html += `<div class="heatmap-cell intensity-none" style="opacity:0.3;"></div>`;
                        }
                    }
                    
                    html += `</div></div>`;
                }
                
                html += `</div></div>`;
            }
        }
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Heatmap error:', error);
        container.innerHTML = `<div class="error-state">ERROR LOADING HEATMAP: ${error.message}<br><br>
            <button class="btn-primary" onclick="loadHeatmap()">RETRY</button></div>`;
    }
}

function showHeatmapTooltip(event, dateLabel) {
    hideHeatmapTooltip();
    const tooltip = document.createElement('div');
    tooltip.className = 'heatmap-tooltip';
    tooltip.textContent = dateLabel ? `DATE: ${dateLabel}` : 'No date';
    document.body.appendChild(tooltip);
    moveHeatmapTooltip(event);
}

function moveHeatmapTooltip(event) {
    const tooltip = document.querySelector('.heatmap-tooltip');
    if (!tooltip) return;
    const offset = 16;
    tooltip.style.left = `${event.clientX + offset}px`;
    tooltip.style.top = `${event.clientY + offset}px`;
}

function hideHeatmapTooltip() {
    const tooltip = document.querySelector('.heatmap-tooltip');
    if (tooltip) tooltip.remove();
}

async function loadYearlyHeatmap() {
    await loadHeatmap();
}

async function showHeatmapDayDetails(date) {
    try {
        const response = await AnalyticsAPI.getHeatmapDayDetails(date);
        const details = response.data || response;
        
        const modalHtml = `
            <div class="popup-overlay" id="dayPopup" onclick="closePopup(event)">
                <div class="popup-card" onclick="event.stopPropagation()">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                        <h3>📅 ${details.date}</h3>
                        <button onclick="closePopup()" style="background:none; border:none; color:var(--text-muted); font-size:1.2rem; cursor:pointer;">✕</button>
                    </div>
                    <p><strong>${details.dayName || getDayName(date)}</strong></p>
                    
                    <div class="popup-stats">
                        <div style="display:flex; justify-content:space-between; margin-bottom:0.5rem;">
                            <span>📚 Total Study Time:</span>
                            <span style="color:var(--neon-cyan); font-weight:bold;">${details.totalStudyTime || 0} hours</span>
                        </div>
                        <div style="display:flex; justify-content:space-between;">
                            <span>⏱️ Sessions:</span>
                            <span>${details.sessionCount || 0} sessions</span>
                        </div>
                    </div>
                    
                    <div class="subject-breakdown">
                        <strong>📖 Subject Breakdown:</strong>
                        ${renderSubjectBreakdown(details.subjectBreakdown || {})}
                    </div>
                    
                    ${details.sessions && details.sessions.length > 0 ? `
                        <div style="margin-top:1rem;">
                            <strong>🕐 Session Details:</strong>
                            ${renderSessionDetails(details.sessions)}
                        </div>
                    ` : ''}
                    
                    <button class="btn-primary" onclick="closePopup()" style="width:100%; margin-top:1rem;">CLOSE</button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
    } catch (error) {
        showToast('Error loading day details: ' + error.message, 'error');
    }
}

function renderSubjectBreakdown(breakdown) {
    if (!breakdown || Object.keys(breakdown).length === 0) {
        return '<p style="color:var(--text-muted);">No study recorded on this day.</p>';
    }
    
    return Object.entries(breakdown).map(([subject, hours]) => `
        <div class="subject-item">
            <span>${subject}</span>
            <span style="color:var(--neon-cyan);">${hours} hours</span>
        </div>
    `).join('');
}

function renderSessionDetails(sessions) {
    if (!sessions || sessions.length === 0) return '';
    
    return `<div style="margin-top:0.5rem; padding-left:0.5rem;">
        ${sessions.map(s => `
            <div style="display:flex; justify-content:space-between; padding:0.25rem 0; border-bottom:1px solid rgba(0,240,255,0.05);">
                <span>${s.subject}</span>
                <span>${s.duration} hrs</span>
            </div>
        `).join('')}
    </div>`;
}

function getDayName(dateStr) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const date = new Date(dateStr);
    return days[date.getDay()];
}

function closePopup(event) {
    const popup = document.getElementById('dayPopup');
    if (popup) popup.remove();
}

function formatHours(value) {
    const num = Number(value || 0);
    const formatted = num.toFixed(2).replace(/\.00$/, '');
    return formatted.replace(/(\.\d*?)0+$/, '$1');
}

// ============================================
// DASHBOARD ANALYTICS
// ============================================

async function loadAnalyticsDashboard() {
    const container = document.getElementById('analyticsContainer');
    container.innerHTML = '<div style="text-align:center;padding:3rem;"><i class="fas fa-spinner fa-spin"></i> LOADING DASHBOARD...</div>';
    
    try {
        const data = await AnalyticsAPI.getDashboard();
        const dashboard = data.data || data;
        
        container.innerHTML = `
            <div class="dashboard-grid">
                <div class="stat-card">
                    <h4>📊 WEEKLY TOTAL</h4>
                    <div class="stat-value">${formatHours(dashboard.weeklyTotal)}<span style="font-size:1rem;"> hrs</span></div>
                </div>
                <div class="stat-card">
                    <h4>📅 MONTHLY TOTAL</h4>
                    <div class="stat-value">${formatHours(dashboard.monthlyTotal)}<span style="font-size:1rem;"> hrs</span></div>
                </div>
                <div class="stat-card">
                    <h4>🎯 CONSISTENCY</h4>
                    <div class="stat-value">${Math.round(dashboard.consistencyScore || 0)}<span style="font-size:1rem;">%</span></div>
                </div>
                <div class="stat-card">
                    <h4>🏆 BEST DAY</h4>
                    <div class="stat-value" style="font-size:1.5rem;">${dashboard.mostProductiveDay || 'N/A'}</div>
                </div>
            </div>
            
            <div class="progress-section" style="margin-bottom:1.5rem;">
                <h3 style="margin-bottom:1rem;">📈 WEEKLY BREAKDOWN</h3>
                <div class="subjects-grid">
                    ${renderDailyBreakdownGrid(dashboard.dayWiseData || {})}
                </div>
            </div>
            
            <div class="progress-section">
                <h3 style="margin-bottom:1rem;">📊 MONTHLY OVERVIEW</h3>
                <div class="dashboard-grid" style="grid-template-columns:repeat(2,1fr);">
                    <div class="stat-card"><h4>Active Days</h4><div class="stat-value">${dashboard.monthlyAnalytics?.activeDays || 0}<span style="font-size:1rem;"> days</span></div></div>
                    <div class="stat-card"><h4>Most Productive Week</h4><div class="stat-value" style="font-size:1rem;">${dashboard.monthlyAnalytics?.mostProductiveWeek || 'N/A'}</div></div>
                </div>
            </div>
        `;
        
    } catch (error) {
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}

function renderDailyBreakdownGrid(dayWiseData) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days.map(day => `
        <div class="subject-card" style="text-align:center;">
            <h4 style="color:var(--neon-cyan);">${day.substring(0,3)}</h4>
            <p style="font-size:1.2rem; font-weight:bold;">${formatHours(dayWiseData[day])}<span style="font-size:0.8rem;"> hrs</span></p>
        </div>
    `).join('');
}

// ============================================
// SUBJECT TRENDS
// ============================================

async function loadSubjectTrends() {
    const container = document.getElementById('analyticsContainer');
    container.innerHTML = '<div style="text-align:center;padding:3rem;"><i class="fas fa-spinner fa-spin"></i> LOADING TRENDS...</div>';
    
    try {
        const response = await AnalyticsAPI.getCompleteSubjectTrends();
        const data = response.data || response;
        const trends = data.subjectTrends || [];
        
        container.innerHTML = `
            <div class="dashboard-grid">
                <div class="stat-card">
                    <h4>📚 TOTAL STUDY HOURS</h4>
                    <div class="stat-value">${data.totalStudyHours || 0}<span style="font-size:1rem;"> hrs</span></div>
                </div>
            </div>
            
            <div class="progress-section">
                <h3 style="margin-bottom:1rem;">📊 SUBJECT DISTRIBUTION</h3>
                ${trends.map(t => `
                    <div class="progress-item">
                        <div class="progress-header">
                            <span><strong>${t.subjectName}</strong> <span style="color:${t.trend === '📈 INCREASING' ? 'var(--accent-emerald)' : t.trend === '📉 DECREASING' ? 'var(--accent-crimson)' : 'var(--accent-amber)'}">${t.trend}</span></span>
                            <span>${Math.round(t.percentage)}% (${t.totalHours} hrs)</span>
                        </div>
                        <div class="progress-bar-container">
                            <div class="progress-fill" style="width: ${t.percentage}%; background: linear-gradient(90deg, var(--neon-cyan), var(--accent-magenta));"></div>
                        </div>
                        <p style="font-size:0.7rem; margin-top:0.5rem; color:var(--text-muted);">
                            ${t.recommendation || (t.trend === '📈 INCREASING' ? '🎯 Keep up the momentum!' : t.trend === '📉 DECREASING' ? '⚠️ Need more focus on this subject' : '✅ Balanced approach')}
                        </p>
                        <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
                            ${(t.weeklyData || []).map((week, idx) => `<span style="font-size:0.6rem; background:rgba(0,240,255,0.1); padding:0.2rem 0.5rem; border-radius:4px;">W${idx+1}: ${week}hr</span>`).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
            
            ${data.mostStudiedSubject ? `
                <div class="dashboard-grid" style="margin-top:1.5rem;">
                    <div class="stat-card"><h4>🏆 MOST STUDIED</h4><div class="stat-value" style="font-size:1.2rem;">${data.mostStudiedSubject.subjectName}</div><p>${data.mostStudiedSubject.totalHours} hours (${Math.round(data.mostStudiedSubject.percentage)}%)</p></div>
                    <div class="stat-card"><h4>⚠️ NEEDS ATTENTION</h4><div class="stat-value" style="font-size:1.2rem;">${data.leastStudiedSubject?.subjectName || 'None'}</div><p>${data.leastStudiedSubject?.totalHours || 0} hours (${Math.round(data.leastStudiedSubject?.percentage || 0)}%)</p></div>
                </div>
            ` : ''}
        `;
        
    } catch (error) {
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}

// ============================================
// MONTHLY HEATMAP (Single Month View)
// ============================================

async function loadMonthlyHeatmap(year, month) {
    const container = document.getElementById('analyticsContainer');
    container.innerHTML = '<div style="text-align:center;padding:3rem;"><i class="fas fa-spinner fa-spin"></i> LOADING...</div>';
    
    try {
        const response = await AnalyticsAPI.getHeatmap(year, month);
        const data = response.data || response;
        
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        let html = `<div class="heatmap-legend">
            <div class="legend-item"><div class="legend-color intensity-high"></div><span>4+ hours</span></div>
            <div class="legend-item"><div class="legend-color intensity-medium"></div><span>2-4 hours</span></div>
            <div class="legend-item"><div class="legend-color intensity-low"></div><span>0-2 hours</span></div>
            <div class="legend-item"><div class="legend-color intensity-none"></div><span>No study</span></div>
        </div>
        <div class="heatmap-month">
            <div class="heatmap-month-title">${monthNames[month-1].toUpperCase()} ${year}</div>
            <div class="heatmap-weekdays">
                <div class="weekday-label">MON</div><div class="weekday-label">TUE</div><div class="weekday-label">WED</div>
                <div class="weekday-label">THU</div><div class="weekday-label">FRI</div><div class="weekday-label">SAT</div><div class="weekday-label">SUN</div>
            </div>
            <div class="heatmap-rows">`;
        
        // Group by weeks
        for (let i = 0; i < data.length; i += 7) {
            const weekData = data.slice(i, i + 7);
            html += `<div class="heatmap-row">
                <div class="week-label">W${Math.floor(i/7)+1}</div>
                <div class="heatmap-cells">`;
            
            for (let j = 0; j < 7; j++) {
                const day = weekData[j];
                if (day) {
                    html += `<div class="heatmap-cell intensity-${day.intensity || 'none'}" 
                        onclick="showHeatmapDayDetails('${day.date}')"
                        title="${day.date}: ${day.totalStudyTime || 0} hrs">
                    </div>`;
                } else {
                    html += `<div class="heatmap-cell intensity-none" style="opacity:0.3;"></div>`;
                }
            }
            
            html += `</div></div>`;
        }
        
        html += `</div></div>`;
        container.innerHTML = html;
        
    } catch (error) {
        container.innerHTML = `<div class="error-state">ERROR: ${error.message}</div>`;
    }
}