window.TasksVault = {
    _longPressTimer: null,
    _isLongPressing: false,
    currentCategory: null,
    
    categories: [
        { id: 'birthdays', icon: '🎂', title: 'Birthdays & Anniversaries', desc: 'Track upcoming events with automatic age calculations.' },
        { id: 'bills', icon: '💡', title: 'Bills & Subscriptions', desc: 'Track amounts, due dates, and payment status.' },
        { id: 'health', icon: '💊', title: 'Health & Medicines', desc: 'Track dosage, timings, and refill alerts.' },
        { id: 'work', icon: '💼', title: 'Work', desc: 'Track deadlines, meetings, and follow-ups.' },
        { id: 'student', icon: '🎓', title: 'Student/Education', desc: 'Track assignments, deadlines, and exams.' },
        { id: 'general', icon: '📝', title: 'General Reminders', desc: 'All other reminders and tasks.' }
    ],

    render(container) {
        if (!this.currentCategory) {
            this.renderCategoryList(container);
        } else {
            this.renderTaskList(container);
        }
    },

    renderCategoryList(container) {
        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="font-size:20px; margin:0;">Reminders Vault</h2>
                <button class="btn-primary" onclick="UI.openForm('tasks')" style="padding:10px 12px;font-size:13px;">+ Add Reminder</button>
            </div>
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
        `;
        
        this.categories.forEach(cat => {
            html += `
                <div class="glass-card" style="padding:16px 12px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:10px; cursor:pointer; transition:transform 0.2s;" 
                     onclick="TasksVault.openCategory('${cat.id}')"
                     onmouseover="this.style.transform='scale(1.04)'"
                     onmouseout="this.style.transform='scale(1)'">
                    <div style="color:var(--accent-purple);padding:9px;border-radius:12px;background:var(--glass-overlay)">${DVUI.icon(({birthdays:"calendar",bills:"database",health:"shield",work:"folder",student:"notes",general:"bell"})[cat.id],28)}</div>
                    <div style="font-weight:600; font-size:14px; color:var(--text-primary); line-height:1.2;">${cat.title}</div>
                </div>
            `;
        });
        
        html += `</div>`;
        container.innerHTML = html;
    },

    openCategory(id) {
        this.currentCategory = id;
        window.App.renderCurrentView();
    },

    goBackToCategories() {
        this.currentCategory = null;
        window.App.renderCurrentView();
    },

    renderTaskList(container) {
        const items = VaultStorage.get('tasks');
        const query = AppState.get().searchQuery.toLowerCase();
        
        const categoryDetails = this.categories.find(c => c.id === this.currentCategory);
        
        const filteredItems = items.filter(i => {
            const itemCategory = i.category || 'general';
            return itemCategory === this.currentCategory && i.title.toLowerCase().includes(query);
        });

        // Sort by incomplete first, but keep manual array order for drag-and-drop
        filteredItems.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            return 0;
        });

        let html = `
            <div style="display:flex; align-items:center; margin-bottom:20px; gap:12px;">
                <button class="glass-btn" onclick="TasksVault.goBackToCategories()" style="padding:8px; border-radius:8px; display:flex; align-items:center; justify-content:center;" title="Back to Categories">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                <h2 style="font-size:20px; margin:0; display:flex; align-items:center; gap:8px;">
                    <span>${categoryDetails.icon}</span> ${categoryDetails.title}
                </h2>
            </div>
            <button class="fab" onclick="UI.openForm('tasks')" title="Add Reminder in ${categoryDetails.title}">+</button>
            <div style="position:relative; margin-bottom:16px;">
                <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); opacity:0.4; pointer-events:none;">🔍</span>
                <input type="text" id="vault-search-input" class="glass-input" placeholder="Search in ${categoryDetails.title}..." style="padding-left:36px;" value="${DV.e(AppState.get().searchQuery || '')}" oninput="AppState.set({searchQuery: this.value}); window.App.renderCurrentView();">
            </div>
        `;

        if (filteredItems.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:40px 20px; margin-top:24px;">
                    <div style="margin-bottom:16px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-tertiary);"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    </div>
                    <h3 style="margin-bottom:5px;">All Caught Up!</h3>
                    <p class="text-small">No pending reminders in ${categoryDetails.title}.</p>
                </div>
            `;
        } else {
            html += `<div style="display:flex; flex-direction:column; gap:12px;">`;
            filteredItems.forEach(item => {
                html += `
                    <div id="task-card-${item.id}" class="glass-card" style="padding:14px 16px; display:flex; gap:14px; align-items:center; opacity:1; cursor:pointer; position:relative; overflow:hidden;"
                         onpointerdown="TasksVault.startLongPress(event, '${item.id}')" 
                         onpointerup="TasksVault.endLongPress(event, '${item.id}')" 
                         onpointercancel="TasksVault.cancelLongPress(event)"
                         onpointerleave="TasksVault.cancelLongPress(event)">
                        <div onclick="event.stopPropagation()" style="display:flex; z-index:10;">
                            <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="TasksVault.toggleComplete('${item.id}', event)" style="width:18px; height:18px; accent-color:var(--accent-purple); flex-shrink:0; cursor:pointer;">
                        </div>
                        <div style="flex:1; overflow:hidden; z-index:10;">
                            <div style="font-weight:600; font-size:14px; text-decoration:${item.completed ? 'line-through' : 'none'}; margin-bottom:3px; word-break:break-word;">${DV.e(item.title)}</div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                ${(item.dueDate || item.dueTime) ? `<span style="font-size:11px; color:var(--text-tertiary); display:flex; align-items:center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> ${item.dueDate || ''} ${item.dueTime ? UI.formatTime12(item.dueTime) : ''}</span>` : ''}
                                ${item.recurring ? `<span style="font-size:10px; padding:2px 6px; background:rgba(255,255,255,0.1); border-radius:4px; color:var(--text-secondary);">↻ ${item.recurring}</span>` : ''}
                            </div>
                            ${item.notes ? `<div style="font-size:11px; color:var(--text-tertiary); margin-top:4px; display:-webkit-box; -webkit-line-clamp:1; -webkit-box-orient:vertical; overflow:hidden;">📝 ${item.notes}</div>` : ''}
                        </div>
                        <button class="glass-btn" style="width:26px; height:26px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; border-color:rgba(255,255,255,0.08); background:rgba(255,255,255,0.02); color:var(--text-secondary); z-index:10;" onclick="event.stopPropagation(); TasksVault.showTaskMenu('${item.id}')" title="Options">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle></svg>
                        </button>
                    </div>
                `;
            });
            html += `</div>`;
        }

        container.innerHTML = html;
    },

    toggleComplete(id, event) {
        const items = VaultStorage.get('tasks');
        const item = items.find(i => i.id === id);
        if (item) {
            VaultStorage.update('tasks', id, { completed: !item.completed });
            
            if (!item.completed && event) {
                const rect = event.target.getBoundingClientRect();
                window.UI.showConfetti(rect.left + rect.width/2, rect.top + rect.height/2);
            }
            
            // Give confetti a tiny moment to start before re-rendering
            setTimeout(() => window.App.renderCurrentView(), 50);
        }
    },

    deleteItem(id) {
        VaultStorage.delete('tasks', id);
        window.UI.showToast('Moved to Trash');
        window.App.renderCurrentView();
    },

    showTaskMenu(id, title) {
        title=VaultStorage.get('tasks').find(x=>x.id===id)?.title||title||'Reminder';
        const actions = [
            {
                label: 'Edit Reminder',
                icon: '✏️',
                action: () => TasksVault.editItem(id)
            },
            {
                label: 'Delete Reminder',
                icon: '🗑️',
                action: () => UI.confirmDelete(title, () => TasksVault.deleteItem(id)),
                danger: true
            }
        ];
        window.UI.showActionMenu(DV.e(title), actions);
    },

    confirmTaskDelete(id){const item=VaultStorage.get('tasks').find(x=>x.id===id);if(item)UI.confirmDelete(item.title,()=>this.deleteItem(id));},
    startLongPress(e, id) {
        // Only trigger on primary touch/click
        if (e.button !== undefined && e.button !== 0) return;
        this._isLongPressing = false;
        const card = document.getElementById(`task-card-${id}`);
        if (card) card.classList.add('long-pressing');

        this._longPressTimer = setTimeout(() => {
            this._isLongPressing = true;
            if (card) card.classList.remove('long-pressing');
            this.showRadialMenu(id);
        }, 500);
    },

    endLongPress(e, id) {
        if (this._longPressTimer) clearTimeout(this._longPressTimer);
        const card = document.getElementById(`task-card-${id}`);
        if (card) card.classList.remove('long-pressing');

        // If it was a short tap, let the click handler fire.
        // If it was a long press, we prevent default so it doesn't trigger a click.
        if (this._isLongPressing) {
            e.preventDefault();
            e.stopPropagation();
        } else {
            // It was a short tap. Open the edit modal!
            // We ignore taps on the checkbox, radial menu, or the three-dot button.
            if (!e.target.closest('input[type="checkbox"]') && !e.target.closest('.quick-actions-overlay') && !e.target.closest('button')) {
                this.editItem(id);
            }
        }
    },

    cancelLongPress(e) {
        if (this._longPressTimer) clearTimeout(this._longPressTimer);
        const card = e.currentTarget;
        if (card) card.classList.remove('long-pressing');
    },

    showRadialMenu(id) {
        const card = document.getElementById(`task-card-${id}`);
        if (!card) return;

        // Prevent multiple overlays
        if (card.querySelector('.quick-actions-overlay')) return;

        const overlay = document.createElement('div');
        overlay.className = 'quick-actions-overlay';
        
        // Find if task is completed to show appropriate action
        const items = VaultStorage.get('tasks');
        const item = items.find(i => i.id === id);
        const isDone = item ? item.completed : false;

        overlay.innerHTML = `
            <button class="quick-action-btn qa-edit" onclick="event.stopPropagation(); TasksVault.closeRadialMenu('${id}'); TasksVault.editItem('${id}')">
                <div class="quick-action-btn__icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </div>
                <span class="quick-action-btn__label">Edit</span>
            </button>
            <button class="quick-action-btn qa-done" onclick="event.stopPropagation(); TasksVault.closeRadialMenu('${id}'); TasksVault.toggleComplete('${id}', {stopPropagation:()=>{}})">
                <div class="quick-action-btn__icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="quick-action-btn__label">${isDone ? 'Undo' : 'Done'}</span>
            </button>
            <button class="quick-action-btn qa-delete" onclick="event.stopPropagation(); TasksVault.closeRadialMenu('${id}'); TasksVault.confirmTaskDelete('${id}')">
                <div class="quick-action-btn__icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </div>
                <span class="quick-action-btn__label">Delete</span>
            </button>
        `;

        // Close when clicking empty space on the overlay
        overlay.onclick = (e) => {
            e.stopPropagation();
            this.closeRadialMenu(id);
        };

        card.appendChild(overlay);
    },

    closeRadialMenu(id) {
        const card = document.getElementById(`task-card-${id}`);
        if (card) {
            const overlay = card.querySelector('.quick-actions-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.remove(), 200);
            }
        }
    },
    
    getAddFormHTML() {
        const catId = this.currentCategory || 'general';
        const categoryDetails = this.categories.find(c => c.id === catId);
        const formTitle = categoryDetails && catId !== 'general' ? `Add to ${categoryDetails.title}` : 'Add Reminder';
        
        let customFields = '';
        if (catId === 'birthdays') {
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="Birthday">🎂 Birthday</option>
                        <option value="Anniversary">💍 Anniversary</option>
                    </select>
                    <label>Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input">
                    <label>Name / Event *</label>
                </div>
                <div style="display:flex; align-items:center; gap:8px; margin: 12px 0;">
                    <input type="checkbox" id="task-recurring" style="accent-color:var(--accent-purple); width:18px; height:18px;">
                    <label for="task-recurring" style="font-size:13px; font-weight:600; color:var(--text-secondary);">Recurring every year</label>
                </div>
            `;
        } else if (catId === 'bills') {
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="Electricity">💡 Electricity</option>
                        <option value="Water">💧 Water</option>
                        <option value="Gas">🔥 Gas</option>
                        <option value="Internet">📶 Internet</option>
                        <option value="Mobile">📱 Mobile</option>
                        <option value="Rent">🏠 Rent</option>
                        <option value="Other">📄 Other</option>
                    </select>
                    <label>Bill Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" placeholder=" " class="glass-input">
                    <label>Name (Optional)</label>
                </div>
                <div class="form-group floating">
                    <select id="task-recurring" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="None">None</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                    </select>
                    <label>Recurring Interval</label>
                </div>
            `;
        } else if (catId === 'student' || catId === 'work' || catId === 'health') {
            let options = '';
            if (catId === 'student') options = `<option value="Exam">Exam</option><option value="Assignment">Assignment</option><option value="Registration">Registration</option><option value="Scholarship">Scholarship</option>`;
            if (catId === 'work') options = `<option value="Meeting">Meeting</option><option value="Deadline">Deadline</option><option value="Task">Task</option>`;
            if (catId === 'health') options = `<option value="Medicine">Medicine</option><option value="Appointment">Appointment</option><option value="Other">Other</option>`;
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        ${options}
                    </select>
                    <label>Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input">
                    <label>Title *</label>
                </div>
            `;
        } else {
            customFields = `
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input">
                    <label>Reminder Title *</label>
                </div>
            `;
        }

        let timeFields = '';
        if (catId !== 'birthdays' && catId !== 'bills') {
            timeFields = `
                <div class="form-group floating" style="margin-top:12px;">
                    <input type="time" id="task-time" class="glass-input" placeholder=" ">
                    <label>Time</label>
                </div>
            `;
        }

        return `
            <div class="modal-header">
                <h3>${formTitle}</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-add-task" onsubmit="TasksVault.handleSubmit(event)">
                ${customFields}
                <div style="margin-bottom:12px;">
                    <label style="font-size:12px; color:var(--text-secondary); display:block; margin-bottom:6px;">📅 Date *</label>
                    <button type="button" id="task-date-btn" onclick="TasksVault._toggleDatePicker()" class="glass-input" style="width:100%; text-align:left; display:flex; justify-content:space-between; align-items:center; cursor:pointer; padding:12px 14px;">
                        <span id="task-date-label">Select Date</span>
                        <span style="opacity:0.6;">▼</span>
                    </button>
                    <input type="hidden" id="task-date" required value="">
                    <div id="task-custom-cal" style="display:none; margin-top:8px; padding:14px; border-radius:14px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1);"></div>
                </div>
                ${this._renderTimePicker('')}
                <div class="form-group floating" style="margin-top:12px;">
                    <textarea id="task-notes" class="glass-input" placeholder=" " style="min-height:80px; resize:none; padding-top:12px;"></textarea>
                    <label>Notes (Optional)</label>
                </div>
                <button type="submit" class="btn-primary" style="width:100%; margin-top:8px;">Add</button>
            </form>
        `;
    },

    _calMonth: new Date(),

    _toggleDatePicker() {
        const cal = document.getElementById('task-custom-cal');
        if (!cal) return;
        const isHidden = cal.style.display === 'none';
        cal.style.display = isHidden ? 'block' : 'none';
        if (isHidden) this._renderCustomCal();
    },

    _shiftCalMonth(offset) {
        this._calMonth.setMonth(this._calMonth.getMonth() + offset);
        this._renderCustomCal();
    },

    _pickCalDate(dateStr, labelStr) {
        const inp = document.getElementById('task-date');
        const lbl = document.getElementById('task-date-label');
        const cal = document.getElementById('task-custom-cal');
        if (inp) inp.value = dateStr;
        if (lbl) lbl.textContent = labelStr;
        if (cal) cal.style.display = 'none';
    },

    _renderCustomCal() {
        const cal = document.getElementById('task-custom-cal');
        if (!cal) return;
        const y = this._calMonth.getFullYear();
        const m = this._calMonth.getMonth();
        const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const selVal = (document.getElementById('task-date') || {}).value || '';
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

        let cells = '';
        for (let i = 0; i < firstDay; i++) cells += `<div></div>`;
        for (let d = 1; d <= daysInMonth; d++) {
            const dStr = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            const lblStr = `${d} ${monthNames[m].slice(0,3)} ${y}`;
            const isSel = dStr === selVal;
            const isToday = dStr === todayStr;
            const bg = isSel ? 'var(--accent-purple)' : (isToday ? 'rgba(181,128,255,0.2)' : 'transparent');
            const col = isSel ? '#fff' : 'var(--text-primary)';
            cells += `<button type="button" onclick="TasksVault._pickCalDate('${dStr}','${lblStr}')" style="height:36px; border-radius:10px; border:none; background:${bg}; color:${col}; font-size:14px; font-weight:${isSel||isToday?'700':'500'}; cursor:pointer;">${d}</button>`;
        }

        cal.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <button type="button" onclick="TasksVault._shiftCalMonth(-1)" class="glass-btn" style="padding:4px 12px; border-radius:8px; font-size:15px;">‹</button>
                <span style="font-weight:700; font-size:15px;">${monthNames[m]} ${y}</span>
                <button type="button" onclick="TasksVault._shiftCalMonth(1)" class="glass-btn" style="padding:4px 12px; border-radius:8px; font-size:15px;">›</button>
            </div>
            <div style="display:grid; grid-template-columns:repeat(7,1fr); gap:4px; text-align:center; font-size:11px; color:var(--text-tertiary); margin-bottom:6px;">
                <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(7,1fr); gap:4px;">${cells}</div>
        `;
    },

    _renderTimePicker(currentVal) {
        const value=/^([01]\d|2[0-3]):[0-5]\d$/.test(currentVal)?currentVal:'';
        return `<div class="dv-time-field"><label for="task-time">Reminder time</label><input type="time" step="60" id="task-time" class="glass-input" required value="${value}"></div>`;
    },
    async pickTime(){
        const input=document.getElementById('task-time');
        if(!input)return;
        if(DV.plugin()){try{const r=await DV.plugin().pickTime({value:input.value,dark:!document.documentElement.classList.contains('light-mode')});if(r.value&&document.getElementById('task-time')===input)input.value=r.value;return;}catch{}}
        window.DVTimePicker?.open(input);
    },

    handleSubmit(e) {
        e.preventDefault();
        const dateVal = document.getElementById('task-date').value;
        if (!dateVal) { UI.showToast('Choose a reminder date'); return; }
        if (dateVal) {
            const year = parseInt(dateVal.split('-')[0], 10);
            if (isNaN(year) || year < 1900 || year > 2100) {
                window.UI.showToast('Please enter a valid year (1900-2100) 📅');
                return;
            }
        }
        const catId = this.currentCategory || 'general';
        
        let finalTime = '';
        const timeEl = document.getElementById('task-time');
        if (timeEl && timeEl.value) {
            finalTime = timeEl.value;
        } else { DVTimePicker.open(timeEl); return; }

        const titleEl = document.getElementById('task-title');
        const subTypeEl = document.getElementById('task-subtype');
        let title = titleEl ? titleEl.value : '';
        if (catId === 'bills' && !title && subTypeEl) {
            title = subTypeEl.value + ' Bill';
        } else if (catId !== 'general' && catId !== 'bills' && subTypeEl) {
            title = `[${subTypeEl.value}] ` + title;
        }

        const recurringEl = document.getElementById('task-recurring');
        let recurring = null;
        if (recurringEl) {
            if (recurringEl.type === 'checkbox') {
                recurring = recurringEl.checked ? 'Yearly' : null;
            } else {
                recurring = recurringEl.value !== 'None' ? recurringEl.value : null;
            }
        }

        const notesEl = document.getElementById('task-notes');

        const item = {
            title: title,
            dueDate: document.getElementById('task-date').value,
            dueTime: finalTime,
            completed: false,
            notified: false,
            category: catId,
            subType: subTypeEl ? subTypeEl.value : null,
            recurring: recurring,
            notes: notesEl ? notesEl.value : ''
        };
        VaultStorage.add('tasks', item);
        window.UI.closeModal();
        window.UI.showToast('Reminder saved');
        if (AppState.get().currentView === 'tasks') {
            window.App.renderCurrentView();
        }
    },

    editItem(id) {
        const items = VaultStorage.get('tasks');
        const item = items.find(i => i.id === id);
        if (!item) return;

        const catId = item.category || 'general';
        const categoryDetails = this.categories.find(c => c.id === catId);
        const formTitle = categoryDetails && catId !== 'general' ? `Edit in ${categoryDetails.title}` : 'Edit Reminder';
        
        let customFields = '';
        let baseTitle = item.title;
        if (catId !== 'general' && catId !== 'bills' && item.subType) {
            baseTitle = baseTitle.replace(`[${item.subType}] `, '');
        }

        if (catId === 'birthdays') {
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="Birthday" ${item.subType === 'Birthday' ? 'selected' : ''}>🎂 Birthday</option>
                        <option value="Anniversary" ${item.subType === 'Anniversary' ? 'selected' : ''}>💍 Anniversary</option>
                    </select>
                    <label>Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input" value="${DV.e(baseTitle)}">
                    <label>Name / Event *</label>
                </div>
                <div style="display:flex; align-items:center; gap:8px; margin: 12px 0;">
                    <input type="checkbox" id="task-recurring" style="accent-color:var(--accent-purple); width:18px; height:18px;" ${item.recurring === 'Yearly' ? 'checked' : ''}>
                    <label for="task-recurring" style="font-size:13px; font-weight:600; color:var(--text-secondary);">Recurring every year</label>
                </div>
            `;
        } else if (catId === 'bills') {
            const bt = item.subType || 'Other';
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="Electricity" ${bt === 'Electricity' ? 'selected' : ''}>💡 Electricity</option>
                        <option value="Water" ${bt === 'Water' ? 'selected' : ''}>💧 Water</option>
                        <option value="Gas" ${bt === 'Gas' ? 'selected' : ''}>🔥 Gas</option>
                        <option value="Internet" ${bt === 'Internet' ? 'selected' : ''}>📶 Internet</option>
                        <option value="Mobile" ${bt === 'Mobile' ? 'selected' : ''}>📱 Mobile</option>
                        <option value="Rent" ${bt === 'Rent' ? 'selected' : ''}>🏠 Rent</option>
                        <option value="Other" ${bt === 'Other' ? 'selected' : ''}>📄 Other</option>
                    </select>
                    <label>Bill Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" placeholder=" " class="glass-input" value="${(baseTitle.endsWith(' Bill') && baseTitle.startsWith(bt)) ? '' : DV.e(baseTitle)}">
                    <label>Name (Optional)</label>
                </div>
                <div class="form-group floating">
                    <select id="task-recurring" class="glass-input" style="appearance:none; cursor:pointer;">
                        <option value="None" ${!item.recurring ? 'selected' : ''}>None</option>
                        <option value="Monthly" ${item.recurring === 'Monthly' ? 'selected' : ''}>Monthly</option>
                        <option value="Yearly" ${item.recurring === 'Yearly' ? 'selected' : ''}>Yearly</option>
                    </select>
                    <label>Recurring Interval</label>
                </div>
            `;
        } else if (catId === 'student' || catId === 'work' || catId === 'health') {
            let options = '';
            const st = item.subType || '';
            if (catId === 'student') options = `<option value="Exam" ${st==='Exam'?'selected':''}>Exam</option><option value="Assignment" ${st==='Assignment'?'selected':''}>Assignment</option><option value="Registration" ${st==='Registration'?'selected':''}>Registration</option><option value="Scholarship" ${st==='Scholarship'?'selected':''}>Scholarship</option>`;
            if (catId === 'work') options = `<option value="Meeting" ${st==='Meeting'?'selected':''}>Meeting</option><option value="Deadline" ${st==='Deadline'?'selected':''}>Deadline</option><option value="Task" ${st==='Task'?'selected':''}>Task</option>`;
            if (catId === 'health') options = `<option value="Medicine" ${st==='Medicine'?'selected':''}>Medicine</option><option value="Appointment" ${st==='Appointment'?'selected':''}>Appointment</option><option value="Other" ${st==='Other'?'selected':''}>Other</option>`;
            customFields = `
                <div class="form-group floating">
                    <select id="task-subtype" class="glass-input" style="appearance:none; cursor:pointer;">
                        ${options}
                    </select>
                    <label>Type</label>
                </div>
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input" value="${DV.e(baseTitle)}">
                    <label>Title *</label>
                </div>
            `;
        } else {
            customFields = `
                <div class="form-group floating">
                    <input type="text" id="task-title" autocomplete="off" required placeholder=" " class="glass-input" value="${DV.e(baseTitle)}">
                    <label>Reminder Title *</label>
                </div>
            `;
        }

        let timeFields = '';
        if (catId !== 'birthdays' && catId !== 'bills') {
            timeFields = `
                <div class="form-group floating" style="margin-top:12px;">
                    <input type="time" id="task-time" class="glass-input" value="${item.dueTime || ''}" placeholder=" ">
                    <label>Time</label>
                </div>
            `;
        }

        const html = `
            <div class="modal-header">
                <h3>${formTitle}</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-edit-task" onsubmit="TasksVault.handleEditSubmit(event, '${id}', '${catId}')">
                ${customFields}
                <div style="display:flex; gap:12px;">
                    <div class="form-group floating" style="flex:1;">
                        <input type="date" id="task-date" class="glass-input" required placeholder=" " value="${item.dueDate || ''}">
                        <label>Date *</label>
                    </div>
                </div>
                ${this._renderTimePicker(item.dueTime||'')}
                <div class="form-group floating" style="margin-top:12px;">
                    <textarea id="task-notes" class="glass-input" placeholder=" " style="min-height:80px; resize:none; padding-top:12px;">${(item.notes || '').replace(/</g, '&lt;')}</textarea>
                    <label>Notes (Optional)</label>
                </div>
                <button type="submit" class="btn-primary" style="width:100%; margin-top:8px;">Save Changes</button>
            </form>
        `;
        window.UI.showModal(html);
    },

    handleEditSubmit(e, id, catId) {
        e.preventDefault();
        const dateVal = document.getElementById('task-date').value;
        if (!dateVal) { UI.showToast('Choose a reminder date'); return; }
        if (dateVal) {
            const year = parseInt(dateVal.split('-')[0], 10);
            if (isNaN(year) || year < 1900 || year > 2100) {
                window.UI.showToast('Please enter a valid year (1900-2100) 📅');
                return;
            }
        }
        
        let finalTime = '';
        const timeEl = document.getElementById('task-time');
        if (timeEl && timeEl.value) {
            finalTime = timeEl.value;
        } else { DVTimePicker.open(timeEl); return; }

        const titleEl = document.getElementById('task-title');
        const subTypeEl = document.getElementById('task-subtype');
        let title = titleEl ? titleEl.value : '';
        if (catId === 'bills' && !title && subTypeEl) {
            title = subTypeEl.value + ' Bill';
        } else if (catId !== 'general' && catId !== 'bills' && subTypeEl) {
            title = `[${subTypeEl.value}] ` + title;
        }

        const recurringEl = document.getElementById('task-recurring');
        let recurring = null;
        if (recurringEl) {
            if (recurringEl.type === 'checkbox') {
                recurring = recurringEl.checked ? 'Yearly' : null;
            } else {
                recurring = recurringEl.value !== 'None' ? recurringEl.value : null;
            }
        }

        const notesEl = document.getElementById('task-notes');

        const updates = {
            title: title,
            dueDate: document.getElementById('task-date').value,
            dueTime: finalTime,
            notified: false,
            subType: subTypeEl ? subTypeEl.value : null,
            recurring: recurring,
            notes: notesEl ? notesEl.value : ''
        };
        
        VaultStorage.update('tasks', id, updates);
        window.UI.closeModal();
        window.UI.showToast('Changes saved');
        window.App.renderCurrentView();
    }
};
