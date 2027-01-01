// js/ui.js
window.ActionRegistry = {
    _actions: {},
    _nextId: 1,
    register(callback) {
        const id = 'act_' + this._nextId++;
        this._actions[id] = callback;
        return `ActionRegistry.run('${id}')`;
    },
    run(id) {
        if (this._actions[id]) {
            this._actions[id]();
        }
    }
};

window.UI = {
    init() {
        this.modalContainer = document.getElementById('modal-container');
        this.modalBody      = document.getElementById('modal-body');
        this.toastContainer = document.getElementById('toast-container');

        // Close modal on backdrop click
        this.modalContainer.addEventListener('click', (e) => {
            if (e.target === this.modalContainer) this.closeModal();
        });

        this.initSwipeActions();
    },

    initSwipeActions() {
        let startX = 0, startY = 0, activeCard = null;
        const onStart = (x, y, target) => {
            const card = target.closest('.glass-card');
            if (!card || !card.querySelector('button[title="Options"]')) return;
            startX = x; startY = y; activeCard = card;
        };
        const onEnd = (x, y) => {
            if (!activeCard) return;
            const dx = x - startX;
            const dy = y - startY;
            if (dx < -50 && Math.abs(dy) < 40) {
                const menuBtn = activeCard.querySelector('button[title="Options"]');
                if (menuBtn) menuBtn.click();
            }
            activeCard = null;
        };
        document.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX, e.touches[0].clientY, e.target), { passive: true });
        document.addEventListener('touchend', (e) => onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY), { passive: true });
        document.addEventListener('mousedown', (e) => { if (e.button === 0) onStart(e.clientX, e.clientY, e.target); });
        document.addEventListener('mouseup', (e) => { if (e.button === 0) onEnd(e.clientX, e.clientY); });
    },

    formatTime12(time24) {
        if (!time24) return '';
        const [hours, minutes] = time24.split(':');
        let h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        h = h ? h : 12;
        return `${h}:${minutes} ${ampm}`;
    },

    openForm(type) {
        let html = '';
        switch (type) {
            case 'shopping': html = window.ShoppingVault.getAddFormHTML(); break;
            case 'notes':    html = window.NotesVault.getAddFormHTML();    break;
            case 'tasks':    html = window.TasksVault.getAddFormHTML();    break;
            case 'links':    html = window.LinksVault.getAddFormHTML();    break;
            case 'memory': App.navigate('memory');if(MemoryVault.unlocked)MemoryVault.addForm();return;
            case 'documents':html = window.DocumentsVault.getAddFormHTML();break;
        }
        this.showModal(html);
    },

    showModal(html) {
        if (this._closeTimeout) {
            clearTimeout(this._closeTimeout);
            this._closeTimeout = null;
        }
        this.modalBody.innerHTML = html;
        this.modalContainer.classList.toggle('dv-note-editor',!!this.modalBody.querySelector('.dv-note-form'));
        if(this.modalContainer.classList.contains('dv-note-editor')) NotesVault.bindEditor();
        window.MemoryVault?.bindPinEyes?.(this.modalBody);
        this.modalContainer.classList.remove('hidden');
        requestAnimationFrame(() => this.modalContainer.classList.add('active'));
    },

    closeModal() {
        if(this.modalBody?.querySelector('#dv-scanner')&&window.DVScanner)DVScanner.state=null;
        if (this._closeTimeout) {
            clearTimeout(this._closeTimeout);
        }
        this.modalContainer.classList.remove('active');
        this._closeTimeout = setTimeout(() => {
            this.modalContainer.classList.add('hidden');
            this.modalBody.innerHTML = '';
            this._closeTimeout = null;
        }, 220);
    },

    showActionMenu(title, items) {
        let itemsHtml = items.map((item, index) => {
            const dangerStyle = item.danger ? 'color:#ff3b30; background:rgba(255,59,48,0.06); border-color:rgba(255,59,48,0.2);' : '';
            const actionStr = typeof item.action === 'function' ? ActionRegistry.register(item.action) : item.action;
            return `
                <button class="glass-btn" style="width:100%; padding:14px; border-radius:12px; font-weight:600; text-align:left; font-size:14px; display:flex; align-items:center; gap:10px; margin-bottom:8px; justify-content:flex-start; ${dangerStyle}" onclick="UI.closeModal(); setTimeout(() => { ${actionStr} }, 50);">
                    <span style="font-size:16px; width:20px; text-align:center;">${item.icon || '⚙️'}</span>
                    <span>${item.label}</span>
                </button>
            `;
        }).join('');

        const html = `
            <div class="modal-header" style="border-bottom:none; margin-bottom:12px;">
                <h3 style="font-size:15px; font-weight:700; color:var(--text-secondary); margin:0;">${title || 'Options'}</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <div style="padding-bottom:10px;">
                ${itemsHtml}
            </div>
        `;
        this.showModal(html);
    },

    confirmDelete(title, action, customMsg, btnText = 'Delete') {
        const escapedTitle = title ? DV.e(title) : 'this item';
        const actionStr = typeof action === 'function' ? ActionRegistry.register(action) : action;
        const msgHtml = customMsg 
            ? customMsg.replace('{title}', `<strong>${escapedTitle}</strong>`) 
            : `Are you sure you want to delete <strong>${escapedTitle}</strong>?`;

        const html = `
            <div class="modal-header">
                <h3>Confirm Action</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <div style="text-align:center; padding:10px 0 20px;">
                <div style="color:#df4b5e;margin-bottom:16px;">${window.DVUI?.icon('trash',32)||''}</div>
                <p style="color:var(--text-secondary); margin-bottom:24px; font-size:15px;">
                    ${msgHtml}
                </p>
                <div style="display:flex; gap:12px;">
                    <button class="glass-btn" style="flex:1; padding:12px; border-radius:8px;" onclick="UI.closeModal()">Cancel</button>
                    <button class="btn-primary" style="flex:1; background:#cc4254!important; color:white; border:none;" onclick="UI.closeModal(); setTimeout(() => { ${actionStr} }, 50);">${btnText}</button>
                </div>
            </div>
        `;
        this.showModal(html);
    },

    showConfetti(x, y) {
        const colors = ['#ff3b30', '#ff9f0a', '#32ade6', '#b580ff', '#30d158'];
        for (let i = 0; i < 40; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.left = x + 'px';
            confetti.style.top = y + 'px';
            confetti.style.width = Math.random() * 8 + 4 + 'px';
            confetti.style.height = Math.random() * 8 + 4 + 'px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            confetti.style.transition = 'all 1s cubic-bezier(.25,.8,.25,1)';
            
            const angle = Math.random() * Math.PI * 2;
            const velocity = 50 + Math.random() * 150;
            const tx = Math.cos(angle) * velocity;
            const ty = Math.sin(angle) * velocity - (Math.random() * 50);

            document.body.appendChild(confetti);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    confetti.style.transform = `translate(${tx}px, ${ty}px) rotate(${Math.random()*360}deg)`;
                    confetti.style.opacity = '0';
                });
            });

            setTimeout(() => confetti.remove(), 1000);
        }
    },

    /**
     * Custom styled confirmation dialog — replaces ugly browser confirm()
     * @param {string} message
     * @param {Function} onConfirm - called if user clicks Confirm
     * @param {Object} opts - optional: { confirmText, confirmColor }
     */
    confirm(message, onConfirm, opts = {}) {
        const confirmText  = opts.confirmText  || 'Confirm';
        const confirmColor = opts.confirmColor || '#ff3b30';

        const html = `
            <div style="text-align:center; padding:8px 0 4px;">
                <div style="color:var(--accent-purple);margin-bottom:14px;">${window.DVUI?.icon('info',32)||''}</div>
                <h3 style="margin-bottom:10px; font-size:17px;">Are you sure?</h3>
                <p style="color:var(--text-secondary); font-size:14px; line-height:1.6; margin-bottom:24px;">${message}</p>
                <div style="display:flex; gap:10px;">
                    <button onclick="UI.closeModal()" style="flex:1; padding:11px; border-radius:10px; background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.08); color:var(--text-primary); font-size:14px; font-weight:500; cursor:pointer; font-family:var(--font-family);">Cancel</button>
                    <button id="confirm-action-btn" style="flex:1; padding:11px; border-radius:10px; background:${confirmColor}; border:none; color:#fff; font-size:14px; font-weight:600; cursor:pointer; font-family:var(--font-family);">${confirmText}</button>
                </div>
            </div>
        `;

        this.showModal(html);

        // Attach handler after DOM renders
        requestAnimationFrame(() => {
            const btn = document.getElementById('confirm-action-btn');
            if (btn) btn.onclick = () => { this.closeModal(); onConfirm(); };
        });
    },

    showToast(message, actionText = null, actionCallback = null) {
        const toast = document.createElement('div');
        toast.className = 'toast';

        const msgSpan = document.createElement('span');
        msgSpan.textContent = message;
        toast.appendChild(msgSpan);

        if (actionText && actionCallback) {
            const btn = document.createElement('button');
            btn.textContent = actionText;
            btn.style.cssText = 'color:var(--accent-cyan); background:transparent; border:none; font-weight:bold; cursor:pointer;';
            btn.onclick = () => { actionCallback(); toast.remove(); };
            toast.appendChild(btn);
        }

        this.toastContainer.appendChild(toast);

        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.cssText += 'opacity:0; transform:translateY(-12px); transition:all 0.3s ease;';
                setTimeout(() => toast.remove(), 300);
            }
        }, actionText ? 5000 : 3000);
    },

    showMaintenanceToast() {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 24px;
            right: 24px;
            background: rgba(15, 23, 42, 0.95);
            border: 1px solid rgba(139, 92, 246, 0.4);
            box-shadow: 0 4px 20px rgba(139, 92, 246, 0.2);
            color: #F8FAFC;
            padding: 16px 20px;
            border-radius: 12px;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            max-width: 320px;
            z-index: 10001;
            opacity: 0;
            transform: translateY(-20px);
            transition: opacity 0.4s ease, transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            line-height: 1.5;
        `;
        toast.innerHTML = `<strong style="color: #8B5CF6; font-size: 15px; display: block; margin-bottom: 6px;">Documents Vault under maintenance</strong><span style="color:#94A3B8; font-size:13.5px;">We're working on it and it will be available soon. Thank you for your patience.</span>`;
        
        document.body.appendChild(toast);

        // Fade in
        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        // Fade out and remove after 3.5s
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-15px)';
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    }
};
