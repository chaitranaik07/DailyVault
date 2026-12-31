// js/vaults/circle.js
window.CircleVault = {
    render(container) {
        let html = `
            <div style="max-width:600px; margin:0 auto; padding-bottom:40px;">
                <div style="background:linear-gradient(135deg, rgba(181,128,255,0.1), rgba(181,128,255,0.05)); border:1px solid rgba(181,128,255,0.2); border-radius:16px; padding:20px; margin-bottom:24px; position:relative; overflow:hidden;">
                    <div style="position:relative; z-index:2;">
                        <h2 style="font-size:22px; font-weight:800; color:#b580ff; margin-bottom:8px;">My Circle</h2>
                        <p style="color:var(--text-secondary); font-size:14px; margin-bottom:16px;">Add family and friends to your circle to automatically share and collaborate on your Shopping Vault.</p>
                        
                        <div style="display:flex; gap:10px;">
                            <input type="email" id="circle-email-input" class="glass-input" placeholder="Friend's email address" style="flex:1;">
                            <button class="btn-primary" style="background:#b580ff; border:none; padding:0 20px; border-radius:12px; font-weight:600; cursor:pointer;" onclick="CircleVault.sendRequest()">Invite</button>
                        </div>
                    </div>
                </div>
        `;

        // INCOMING REQUESTS
        const incoming = window.CircleSync.incomingRequests;
        if (incoming && incoming.length > 0) {
            html += `<h3 style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:12px; letter-spacing:0.5px; text-transform:uppercase;">Incoming Requests</h3>`;
            html += `<div style="display:flex; flex-direction:column; gap:12px; margin-bottom:24px;">`;
            
            incoming.forEach(req => {
                const initial = (req.fromName || req.from).charAt(0).toUpperCase();
                html += `
                    <div class="glass-card" style="padding:16px; display:flex; align-items:center; gap:16px;">
                        ${req.fromPhotoURL 
                            ? `<img src="${req.fromPhotoURL}" style="width:40px; height:40px; border-radius:50%; object-fit:cover;">`
                            : `<div style="width:40px; height:40px; border-radius:50%; background:var(--accent-purple); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:18px;">${initial}</div>`
                        }
                        <div style="flex:1;">
                            <div style="font-weight:600; font-size:16px;">${req.fromName || req.from}</div>
                        </div>
                        <div style="display:flex; gap:8px;">
                            <button class="glass-btn" style="padding:8px 12px; border-radius:10px; color:#30d158; background:rgba(48,209,88,0.1); border:1px solid rgba(48,209,88,0.3); font-weight:600; font-size:13px;" onclick="CircleVault.accept('${req.id}', '${req.from}', '${(req.fromName || '').replace(/'/g, "\\'")}', '${req.fromPhotoURL || ''}')">Accept</button>
                            <button class="glass-btn" style="padding:8px 12px; border-radius:10px; color:#ff3b30; font-weight:600; font-size:13px;" onclick="CircleVault.reject('${req.id}')">Decline</button>
                        </div>
                    </div>
                `;
            });
            
            html += `</div>`;
        }

        // CURRENT FRIENDS
        const friends = window.CircleSync.friends;
        html += `<h3 style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:12px; letter-spacing:0.5px; text-transform:uppercase;">My Circle Members</h3>`;
        
        if (!friends || friends.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:32px; margin-bottom:12px;">👋</div>
                    <h3 style="margin-bottom:8px; font-size:16px;">No one here yet</h3>
                    <p style="color:var(--text-secondary); font-size:13px;">Invite someone to start sharing your shopping list!</p>
                </div>
            `;
        } else {
            html += `<div style="display:flex; flex-direction:column; gap:12px;">`;
            friends.forEach(f => {
                const initial = (f.name || f.email).charAt(0).toUpperCase();
                html += `
                    <div class="glass-card" style="padding:16px; display:flex; align-items:center; gap:16px; cursor:pointer;" onclick="App.navigate('shopping', '${f.email}')">
                        ${f.photoURL 
                            ? `<img src="${f.photoURL}" style="width:40px; height:40px; border-radius:50%; object-fit:cover;">`
                            : `<div style="width:40px; height:40px; border-radius:50%; background:var(--accent-cyan); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:18px;">${initial}</div>`
                        }
                        <div style="flex:1;">
                            <div style="font-weight:600; font-size:16px;">${f.name}</div>
                        </div>
                        <button class="glass-btn" style="padding:8px; border-radius:10px; color:var(--text-tertiary);" onclick="event.stopPropagation(); CircleVault.remove('${f.id}', '${(f.name || f.email).replace(/'/g, "\\'")}')" title="Remove from Circle">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="18" y1="8" x2="23" y2="13"></line><line x1="23" y1="8" x2="18" y2="13"></line></svg>
                        </button>
                    </div>
                `;
            });
            html += `</div>`;
        }
        
        // OUTGOING REQUESTS
        const outgoing = window.CircleSync.outgoingRequests;
        if (outgoing && outgoing.length > 0) {
            html += `<h3 style="font-size:13px; font-weight:700; color:var(--text-tertiary); margin-top:32px; margin-bottom:12px; letter-spacing:0.5px; text-transform:uppercase;">Sent Requests</h3>`;
            html += `<div style="display:flex; flex-direction:column; gap:8px;">`;
            
            outgoing.forEach(req => {
                html += `
                    <div class="glass-card" style="padding:12px 16px; display:flex; align-items:center; justify-content:space-between; opacity:0.7;">
                        <div style="font-size:13px; color:var(--text-secondary);">To: <span style="color:var(--text-primary); font-weight:500;">${req.to}</span></div>
                        <div style="font-size:11px; background:rgba(255,255,255,0.05); padding:4px 8px; border-radius:6px; color:var(--text-tertiary);">Pending</div>
                    </div>
                `;
            });
            html += `</div>`;
        }

        html += `</div>`;
        container.innerHTML = html;
        
        // Ensure UI updates if state changes while we are on this view
        window.CircleSync.onUpdate(() => {
            if (window.AppState.get().currentView === 'circle') {
                this.render(container);
            }
        });
    },

    async sendRequest() {
        const input = document.getElementById('circle-email-input');
        const email = input.value;
        if (!email) return;
        
        const btn = event.currentTarget;
        const origText = btn.innerText;
        btn.innerText = '...';
        btn.disabled = true;

        const res = await window.CircleSync.sendRequest(email);
        window.UI.showToast(res.message);
        
        if (res.success) {
            input.value = '';
        }
        
        btn.innerText = origText;
        btn.disabled = false;
    },

    async accept(reqId, email, name, photoURL) {
        await window.CircleSync.acceptRequest(reqId, email, name, photoURL);
    },

    async reject(reqId) {
        await window.CircleSync.rejectRequest(reqId);
    },
    
    async remove(connId, name) {
        window.UI.confirmDelete(
            name, 
            "CircleSync.removeFriend('" + connId + "')", 
            "Are you sure you want to remove {title} from your Circle?", 
            "Remove Member"
        );
    }
};
