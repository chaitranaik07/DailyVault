// js/vaults/trash.js
window.TrashVault = {
    render(container) {
        const items = VaultStorage.get('trash').filter(x=>x.sourceVault!=='memory');
        const query = AppState.get().searchQuery.toLowerCase();

        const filteredItems = items.filter(i => {
            const d = i.itemData || {};
            return (d.title  && d.title.toLowerCase().includes(query))  ||
                   (d.name   && d.name.toLowerCase().includes(query))   ||
                   (d.content && d.content.toLowerCase().includes(query));
        });

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="font-size:20px; margin:0;">Trash</h2>
                ${items.length > 0 ? `<button class="glass-btn" onclick="TrashVault.emptyTrash()" style="padding:7px 14px; font-size:12px; color:#ff3b30; border-color:rgba(255,59,48,0.25);">Empty Trash</button>` : ''}
            </div>
            <div style="position:relative; margin-bottom:16px;">
                <span style="position:absolute; left:12px; top:50%; transform:translateY(-50%); opacity:0.4; pointer-events:none;">🔍</span>
                <input type="text" class="glass-input" placeholder="Search trash..." style="padding-left:36px;" value="${DV.e(AppState.get().searchQuery || '')}" oninput="AppState.set({searchQuery: this.value}); window.App.renderCurrentView();">
            </div>
        `;

        if (filteredItems.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:48px 20px; margin-top:16px;">
                    <div style="margin-bottom:16px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-tertiary);"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </div>
                    <h3 style="margin-bottom:6px; color:var(--text-secondary);">Trash is Empty</h3>
                    <p class="text-small">Deleted items will appear here.</p>
                </div>
            `;
        } else {
            html += `<div style="display:flex; flex-direction:column; gap:10px;">`;
            filteredItems.forEach(item => {
                const icons = { 
                    shopping: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>', 
                    notes: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>', 
                    tasks: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>', 
                    links: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>', 
                    memory: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
                    documents: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>'
                };
                const icon  = icons[item.sourceVault] || '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>';
                const title = (item.itemData && item.itemData.title) ? item.itemData.title : ((item.itemData && item.itemData.name) ? item.itemData.name : 'Untitled');
                const vault = item.sourceVault ? (item.sourceVault.charAt(0).toUpperCase() + item.sourceVault.slice(1)) : 'Unknown';
                const date  = item.deletedAt ? new Date(item.deletedAt).toLocaleDateString('en-US', {month:'short', day:'numeric'}) : '';

                html += `
                    <div class="glass-card" style="padding:14px 16px; display:flex; gap:14px; align-items:center;">
                        <div style="width:40px; height:40px; border-radius:10px; background:rgba(255,255,255,0.05); display:flex; align-items:center; justify-content:center; font-size:20px; flex-shrink:0;">${icon}</div>
                        <div style="flex:1; overflow:hidden;">
                            <div style="font-weight:600; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${DV.e(title)}</div>
                            <div style="font-size:11px; color:var(--text-tertiary); margin-top:2px;">From ${vault}${date ? ' · ' + date : ''}</div>
                        </div>
                        <div style="display:flex; gap:6px; flex-shrink:0;">
                            <button class="glass-btn" onclick="TrashVault.restoreItem('${item.id}')" style="padding:4px 10px; font-size:11px; border-radius:6px; color:var(--accent-cyan); border-color:rgba(50,173,230,0.2);">Restore</button>
                            <button class="glass-btn" onclick="TrashVault.permanentlyDeleteItem('${item.id}')" style="padding:6px; font-size:14px; border-radius:6px; color:#ff3b30; border-color:rgba(255,59,48,0.2); display:flex; align-items:center; justify-content:center;" title="Permanently Delete">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                            </button>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
        }

        container.innerHTML = html;
    },

    restoreItem(id) {
        VaultStorage.restore(id);
        window.UI.showToast('Item restored');
        window.App.renderCurrentView();
    },

    permanentlyDeleteItem(id) {
        window.UI.confirm(
            'This item will be permanently deleted and cannot be recovered.',
            () => {
                VaultStorage.permanentlyDelete(id);
                window.UI.showToast('Item permanently deleted');
                window.App.renderCurrentView();
            },
            { confirmText: 'Delete Forever', confirmColor: '#ff3b30' }
        );
    },

    emptyTrash() {
        window.UI.confirm(
            'All items in Trash will be permanently deleted. This cannot be undone.',
            () => {
                VaultStorage.emptyTrash();
                window.UI.showToast('Trash emptied');
                window.App.renderCurrentView();
            },
            { confirmText: 'Empty Trash', confirmColor: '#ff3b30' }
        );
    }
};
