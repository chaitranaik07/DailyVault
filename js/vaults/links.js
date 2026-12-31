// js/vaults/links.js
window.LinksVault = {
    _filter:'All',
    filterOptions(){return ['All',...new Set(['Work','Study','Personal',...VaultStorage.get('links').map(x=>String(x.category||'').trim()).filter(Boolean)])];},
    selectFilter(i){this._filter=this.filterOptions()[i]||'All';App.renderCurrentView();},

    render(container) {
        const items = VaultStorage.get('links').sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned));
        const query = AppState.get().searchQuery.toLowerCase();
        
        const filteredItems=items.filter(i=>(this._filter==='All'||String(i.category||'').toLowerCase()===this._filter.toLowerCase())&&(String(i.title||'').toLowerCase().includes(query)||String(i.category||'').toLowerCase().includes(query)||String(i.url||'').toLowerCase().includes(query)));

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="font-size:20px; margin:0;">Links Vault</h2>
                <button class="btn-primary" style="padding:8px 16px; font-size:13px;" onclick="UI.openForm('links')">+ Add Link</button>
            </div>
            <div style="position:relative; margin-bottom:16px;">
                <span class="dv-search-icon">${DVUI.icon('search',17)}</span>
                <input id="vault-search-input" type="text" class="glass-input" placeholder="Search links..." style="padding-left:36px;" value="${DV.e(AppState.get().searchQuery || '')}" oninput="AppState.set({searchQuery: this.value}); window.App.renderCurrentView();">
            </div>
            ${DVUI.segmented(this.filterOptions(),this._filter,'LinksVault.selectFilter')}
        `;

        if (filteredItems.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:40px 20px; margin-top:24px;">
                    <div style="margin-bottom:16px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-tertiary);"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                    </div>
                    <h3 style="margin-bottom:5px;">No Links Saved</h3>
                    <p class="text-small">Bookmark your important websites here.</p>
                </div>
            `;
        } else {
            html += `<div style="display:flex; flex-direction:column; gap:12px;">`;
            filteredItems.forEach(item => {
                const safeTitle = (item.title || 'Untitled').replace(/'/g, "\\'").replace(/"/g, '&quot;');
                const safeUrl = (item.url || '').replace(/'/g, "\\'");
                html += `
                    <div class="glass-card" onclick="LinksVault.editItem('${item.id}')" style="padding:14px 16px; display:flex; gap:14px; align-items:center; cursor:pointer; position:relative;">
                        <div style="width:40px; height:40px; border-radius:10px; background:rgba(50,173,230,0.1); display:flex; align-items:center; justify-content:center; flex-shrink:0;"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent-cyan);"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg></div>
                        <div style="flex:1; overflow:hidden; padding-right:54px;">
                            <div style="font-weight:600; font-size:14px; margin-bottom:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.pinned?"★ ":""}${DV.e(item.title)}</div>
                            <div style="font-size:12px; color:var(--text-tertiary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${DV.e(item.url)}</div>
                        </div>
                        <div style="position:absolute; right:16px; top:50%; transform:translateY(-50%); display:flex; align-items:center; gap:6px;">
                            <a href="${/^https?:\/\//i.test(item.url)?DV.e(item.url):"#"}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" class="glass-btn" style="width:26px; height:26px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; border-color:rgba(50,173,230,0.25); background:rgba(50,173,230,0.08); color:var(--accent-cyan); text-decoration:none; font-size:13px;" title="Open Link">↗</a>
                            <button class="glass-btn" style="width:26px; height:26px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; border-color:rgba(255,255,255,0.08); background:rgba(255,255,255,0.02); color:var(--text-secondary);" onclick="event.stopPropagation(); LinksVault.showLinkMenu('${item.id}', '${safeTitle}', '${safeUrl}')" title="Options">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle></svg>
                            </button>
                        </div>
                    </div>
                `;
            });
            html += `</div>`;
        }

        container.innerHTML = html;
    },

    deleteItem(id) {
        VaultStorage.delete('links', id);
        window.UI.showToast('Moved to Trash');
        window.App.renderCurrentView();
    },

    showLinkMenu(id, title, url) {
        const actions = [
            {
                label: 'Open Link',
                icon: '🔗',
                action: () => window.open(url, '_blank')
            },
            {
                label: 'Copy Link',
                icon: '📋',
                action: () => navigator.clipboard && navigator.clipboard.writeText(url).then(() => window.UI.showToast('Link copied 📋'))
            },
            {
                label: 'Edit Link',
                icon: '✏️',
                action: () => LinksVault.editItem(id)
            },
            {
                label: 'Delete Link',
                icon: '🗑️',
                action: () => UI.confirmDelete(title, () => LinksVault.deleteItem(id)),
                danger: true
            }
        ];
        window.UI.showActionMenu(title, actions);
    },
    
    getAddFormHTML() {
        return `
            <div class="modal-header">
                <h3>Add Link</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-add-link" onsubmit="LinksVault.handleSubmit(event)">
                <div class="form-group">
                    <label>URL *</label>
                    <input type="text" id="link-url" required placeholder="https://...">
                </div>
                <div class="form-group">
                    <label>Title *</label>
                    <input type="text" id="link-title" autocomplete="off" required placeholder="Website name">
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="link-category" placeholder="Tools, Reading, Banking...">
                </div>
                <button type="submit" class="btn-primary">Save Link</button>
            </form>
        `;
    },
    
    handleSubmit(e) {
        e.preventDefault();
        let url = document.getElementById('link-url').value.trim();
        if (url && !url.startsWith('http')) {
            url = 'https://' + url;
        }
        const item = {
            url: url,
            title: document.getElementById('link-title').value,
            category: document.getElementById('link-category').value
        };
        VaultStorage.add('links', item);
        window.UI.closeModal();
        window.UI.showToast('Link saved');
        if (AppState.get().currentView === 'links') {
            window.App.renderCurrentView();
        }
    },
    
    editItem(id) {
        const items = VaultStorage.get('links');
        const item = items.find(i => i.id === id);
        if (!item) return;

        const html = `
            <div class="modal-header">
                <h3>Edit Link</h3>
                <button class="modal-close" onclick="UI.closeModal()">✕</button>
            </div>
            <form id="form-edit-link" onsubmit="LinksVault.handleEditSubmit(event, '${id}')">
                <div class="form-group">
                    <label>URL *</label>
                    <input type="text" id="link-url" required value="${item.url.replace(/"/g, '&quot;')}">
                </div>
                <div class="form-group">
                    <label>Title *</label>
                    <input type="text" id="link-title" autocomplete="off" required value="${item.title.replace(/"/g, '&quot;')}">
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="link-category" value="${item.category ? item.category.replace(/"/g, '&quot;') : ''}">
                </div>
                <button type="submit" class="btn-primary">Save Changes</button>
            </form>
        `;
        window.UI.showModal(html);
    },

    handleEditSubmit(e, id) {
        e.preventDefault();
        const items = VaultStorage.get('links');
        const index = items.findIndex(i => i.id === id);
        if (index > -1) {
            let url = document.getElementById('link-url').value.trim();
            if (url && !url.startsWith('http')) {
                url = 'https://' + url;
            }
            items[index].url = url;
            items[index].title = document.getElementById('link-title').value;
            items[index].category = document.getElementById('link-category').value;
            
            VaultStorage.set('links', items);
            window.UI.closeModal();
            window.UI.showToast('Changes saved');
            window.App.renderCurrentView();
        }
    }
};
