// js/vaults/dashboard.js
window.DashboardVault = {
    currentCalendarMonth: new Date(),
    selectedDate: new Date(),
    modalCalendarMonth: new Date(),

    changeMonth(offset) {
        this.currentCalendarMonth.setMonth(this.currentCalendarMonth.getMonth() + offset);
        window.App.renderCurrentView();
    },

    changeModalMonth(offset) {
        this.modalCalendarMonth.setMonth(this.modalCalendarMonth.getMonth() + offset);
        this.updateModalCalendar();
    },

    selectDate(dateString) {
        this.selectedDate = new Date(dateString);
        window.UI.closeModal();
        window.App.renderCurrentView();
    },

    openQuickAdd() {
        window.UI.showActionMenu('Quick Add', [
            { label: 'New Task', icon: '✅', action: () => UI.openForm('tasks') },
            { label: 'New Note', icon: '📝', action: () => UI.openForm('notes') },
            { label: 'New Shopping Item', icon: '🛒', action: () => UI.openForm('shopping') },
            { label: 'New Link', icon: '🔗', action: () => UI.openForm('links') }
        ]);
    },

    openFullCalendarModal() {
        this.modalCalendarMonth = new Date(this.selectedDate);
        
        const html = `
            <div class="modal-header" style="border:none; padding-bottom:0;">
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <div id="modal-calendar-container" style="padding-top:10px;">
                ${this.getCalendarHtml(this.modalCalendarMonth)}
            </div>
        `;
        window.UI.showModal(html);
    },

    updateModalCalendar() {
        const container = document.getElementById('modal-calendar-container');
        if (container) {
            container.innerHTML = this.getCalendarHtml(this.modalCalendarMonth);
        }
    },

    getCalendarHtml(monthDate) {
        const year = monthDate.getFullYear();
        const month = monthDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay(); // 0 = Sun
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const monthYearStr = `${monthNames[month]} ${year}`;

        // Get selected date formatted string
        const selYear = this.selectedDate.getFullYear();
        const selMonth = this.selectedDate.getMonth();
        const selDay = this.selectedDate.getDate();
        const selDateStr = `${selYear}-${String(selMonth + 1).padStart(2, '0')}-${String(selDay).padStart(2, '0')}`;

        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const allTasks = VaultStorage.get('tasks') || [];
        const pendingTasks = allTasks.filter(t => !t.completed);
        const datesWithTasks = {};
        pendingTasks.forEach(t => {
            if (t.dueDate) {
                datesWithTasks[t.dueDate] = true;
            }
        });

        let calendarGridHtml = '';
        for (let i = 0; i < firstDay; i++) {
            calendarGridHtml += `<div class="calendar-day empty"></div>`;
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const dateValue = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            let classes = 'calendar-day';
            if (dateValue === selDateStr) classes += ' active';
            if (dateValue === todayStr) classes += ' today';
            
            const reminderDot = datesWithTasks[dateValue] ? '<div class="has-reminder"></div>' : '';

            calendarGridHtml += `
                <div class="${classes}" onclick="DashboardVault.selectDate('${dateValue}')">
                    ${i}
                    ${reminderDot}
                </div>
            `;
        }

        return `
            <div class="full-calendar" style="width: 100%; background: var(--bg-card); border-radius: 16px; padding: 12px;">
                <div class="calendar-header" style="margin-bottom: 16px; display:flex; justify-content:space-between; align-items:center;">
                    <div class="calendar-nav-btn" style="width:32px; height:32px; border-radius:8px; cursor:pointer; display:flex; align-items:center; justify-content:center; background:var(--glass-overlay);" onclick="DashboardVault.changeModalMonth(-1)">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </div>
                    <h3 style="font-size: 16px; font-weight:700;">${monthYearStr}</h3>
                    <div class="calendar-nav-btn" style="width:32px; height:32px; border-radius:8px; cursor:pointer; display:flex; align-items:center; justify-content:center; background:var(--glass-overlay);" onclick="DashboardVault.changeModalMonth(1)">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </div>
                </div>
                <div class="calendar-grid" style="gap: 6px;">
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Su</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Mo</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Tu</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">We</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Th</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Fr</div>
                    <div class="calendar-day-header" style="font-size:12px; margin-bottom:8px;">Sa</div>
                    ${calendarGridHtml}
                </div>
            </div>
        `;
    },

    render(container) {
        // Data gathering
        const allTasks = VaultStorage.get('tasks') || [];
        const pendingTasks = allTasks.filter(t => !t.completed);
        const completedTasks = allTasks.filter(t => t.completed);
        const totalTasks = allTasks.length;
        const progressPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks.length / totalTasks) * 100);
        const strokeDashoffset = 170 - (170 * progressPercentage) / 100;

        const products = VaultStorage.get('shopping') || [];

        // Current Date formatting for header
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const dateStr = new Date().toLocaleDateString('en-US', options);
        
        // Greeting
        const hour = new Date().getHours();
        let greeting = 'Good evening';
        let subGreeting = 'Time to wind down or plan ahead.';
        if (hour < 12) {
            greeting = 'Good morning';
            subGreeting = 'Ready to conquer the day?';
        } else if (hour < 18) {
            greeting = 'Good afternoon';
            subGreeting = 'Keep up the great momentum!';
        }

        const currentUser = window.Auth ? window.Auth.getCurrentUser() : null;
        const userName = (currentUser && (currentUser.name || currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : ''))) || 'User';

        // Get selected date formatted string
        const selYear = this.selectedDate.getFullYear();
        const selMonth = this.selectedDate.getMonth();
        const selDay = this.selectedDate.getDate();
        const selDateStr = `${selYear}-${String(selMonth + 1).padStart(2, '0')}-${String(selDay).padStart(2, '0')}`;
        
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        const selDateDisplay = `${selDay} ${monthNames[selMonth].substring(0, 3)} ${selYear}`;

        // Create a map of dates that have pending tasks
        const datesWithTasks = {};
        pendingTasks.forEach(t => {
            if (t.dueDate) {
                datesWithTasks[t.dueDate] = true;
            }
        });

        // --- Reminders for selected date ---
        const upcoming=DVReminders.items(pendingTasks);
        const selectedReminders = upcoming.filter(t=>{const d=new Date(t.when);return d.getFullYear()===selYear && d.getMonth()===selMonth && d.getDate()===selDay;}).sort((a,b)=>a.when-b.when).map(t=>({...t,dueTime:new Date(t.when).toTimeString().slice(0,5)}));
        if(window.DVReminders?.scheduleDashboardRefresh)DVReminders.scheduleDashboardRefresh(upcoming);
        let remindersHtml = '';

        if (selectedReminders.length === 0) {
            remindersHtml = `
                <div class="glass-card" style="padding:24px; text-align:center; color:var(--text-secondary); font-size:14px;">
                    No upcoming reminders for this date
                </div>
            `;
        } else {
            remindersHtml = selectedReminders.map(task => `
                <div class="recent-activity-card" onclick="App.navigate('tasks')">
                    <div class="icon-box" style="background:rgba(50,173,230,0.15); color:var(--accent-cyan);">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </div>
                    <div class="content">
                        <div class="title">${DV.e(task.title)}</div>
                        <div class="meta">${task.dueTime ? UI.formatTime12(task.dueTime) : 'All day'}</div>
                    </div>
                    <span style="color:var(--text-tertiary); font-size:18px;">›</span>
                </div>
            `).join('');
        }

        let html = `
            <!-- SVG Definitions for Gradients -->
            <svg style="width:0; height:0; position:absolute;">
                <defs>
                    <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="var(--accent-purple)" />
                        <stop offset="100%" stop-color="var(--accent-cyan)" />
                    </linearGradient>
                </defs>
            </svg>

            <div class="dv-dashboard-main" style="margin-bottom:18px;">
                
                <!-- Premium Header with Mini Calendar -->
                <div class="dash-header-gradient" style="padding: 20px; display: flex; flex-direction: column; gap: 16px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap: 16px; flex-wrap: wrap;">
                        
                        <!-- Left: Greeting Text -->
                        <div style="flex: 1; min-width: 200px;">
                            <h2 style="margin-bottom:8px; font-weight:800; letter-spacing:-0.5px; line-height:1.1; color:var(--text-primary);">
                                <span style="font-size:20px;">${greeting},</span><br>
                                <span style="font-size:36px; background: linear-gradient(135deg, var(--accent-purple), var(--accent-cyan)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${DV.e(userName)}</span>
                            </h2>
                            <p style="color:var(--text-secondary); font-size:14px; margin:0; font-weight:400; max-width:95%; line-height: 1.4;">${subGreeting}</p>
                        </div>
                        
                        <!-- Right: Small Date Badge -->
                        <div style="flex-shrink: 0;">
                            <button onclick="DashboardVault.openFullCalendarModal()" class="glass-btn" style="display:flex; align-items:center; gap:8px; padding:10px 16px; border-radius:12px; cursor:pointer; font-family:var(--font-family);">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent-purple);"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                                <span style="font-size:14px; font-weight:600; color:var(--text-primary);">${dateStr}</span>
                            </button>
                        </div>
                        
                    </div>
                </div>
                
                <!-- At a Glance -->
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--spacing-sm);">
                    <h3 style="font-size:12px; color:var(--text-secondary); text-transform:uppercase; letter-spacing:1px; font-weight:700;">At a Glance</h3>
                </div>
                <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:var(--spacing-md); margin-bottom:var(--spacing-md);">
                    <!-- Task Progress -->
                    <div class="glass-card" style="padding:16px 12px; display:flex; align-items:center; gap:12px; cursor:pointer;" onclick="App.navigate('tasks')">
                        <div class="circular-progress" style="flex-shrink:0;">
                            <svg viewBox="0 0 60 60">
                                <circle class="bg" cx="30" cy="30" r="27"></circle>
                                <circle class="fg" cx="30" cy="30" r="27" style="stroke-dasharray: 170; stroke-dashoffset: ${strokeDashoffset};"></circle>
                            </svg>
                            <div class="text">${totalTasks > 0 ? progressPercentage + '%' : '0%'}</div>
                        </div>
                        <div style="min-width:0;">
                            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:2px; font-weight:600; white-space:normal; overflow-wrap:normal;">Daily Reminders</div>
                            <div style="font-size:16px; font-weight:700; white-space:nowrap;">${completedTasks.length} / ${totalTasks}</div>
                        </div>
                    </div>
                    
                    <!-- Shopping Stats -->
                    <div class="glass-card" style="padding:16px 12px; display:flex; align-items:center; gap:12px; cursor:pointer;" onclick="App.navigate('shopping')">
                        <div style="width:50px; height:50px; border-radius:50%; background:rgba(255,159,10,0.15); display:flex; align-items:center; justify-content:center; color:#ff9f0a; flex-shrink:0;">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                        </div>
                        <div style="min-width:0;">
                            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:2px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">Shopping</div>
                            <div style="font-size:16px; font-weight:700; white-space:nowrap;">${products.length} ${products.length===1?'Item':'Items'}</div>
                        </div>
                    </div>
                </div>

                <!-- Selected Date Reminders -->
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--spacing-sm);">
                    <h3 style="font-size:14px; color:var(--text-primary); font-weight:700;">Reminders for ${selDateDisplay}</h3>
                </div>
                <div style="display:flex; flex-direction:column; gap:var(--spacing-sm);">
                    ${remindersHtml}
                </div>

            </div>
        `;

        container.innerHTML = html;
        
        // Trigger reflow to ensure the circular progress animation plays smoothly
        const fgCircle = container.querySelector('.circular-progress .fg');
        if (fgCircle) {
            fgCircle.style.transition = 'none';
            fgCircle.style.strokeDashoffset = '170';
            void fgCircle.offsetWidth; // force reflow
            fgCircle.style.transition = 'stroke-dashoffset 1s ease-out';
            fgCircle.style.strokeDashoffset = strokeDashoffset;
        }
    }
};
