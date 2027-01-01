// js/vaults/notes.js
window.NotesVault = {
    _filter:'All',
    filterOptions(){return ['All',...new Set(['Personal','Study','Work',...VaultStorage.get('notes').map(x=>String(x.folder||'').trim()).filter(Boolean)])];},
    selectFilter(i){this._filter=this.filterOptions()[i]||'All';App.renderCurrentView();},

    render(container) {
        const items = VaultStorage.get('notes');
        const query = AppState.get().searchQuery.toLowerCase();
        
        const filteredItems=items.filter(i=>(this._filter==='All'||String(i.folder||'').toLowerCase()===this._filter.toLowerCase())&&(String(i.title||'').toLowerCase().includes(query)||String(i.content||'').toLowerCase().includes(query)));

        // Sort by pinned first, maintain manual array order for the rest
        filteredItems.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return 0;
        });

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <h2 style="font-size:20px; margin:0;">Notes Vault</h2>
                <button class="btn-primary" style="padding:8px 16px; font-size:13px;" onclick="UI.openForm('notes')">+ Add Note</button>
            </div>
            <div style="position:relative; margin-bottom:16px;">
                <span class="dv-search-icon">${DVUI.icon('search',17)}</span>
                <input id="vault-search-input" type="text" class="glass-input" placeholder="Search notes..." style="padding-left:36px;" value="${DV.e(AppState.get().searchQuery || '')}" oninput="AppState.set({searchQuery: this.value}); window.App.renderCurrentView();">
            </div>
            ${DVUI.segmented(this.filterOptions(),this._filter,'NotesVault.selectFilter')}
        `;

        if (filteredItems.length === 0) {
            html += `
                <div class="glass-card" style="text-align:center; padding:40px 20px; margin-top:24px;">
                    <div style="margin-bottom:16px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text-tertiary);"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    </div>
                    <h3 style="margin-bottom:5px;">No Notes Yet</h3>
                    <p class="text-small">Write down your thoughts.</p>
                </div>
            `;
        } else {
            html += `
                <style>
                    .notes-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 12px;
                        grid-auto-rows: 150px;
                    }
                    @media (max-width: 500px) {
                        .notes-grid {
                            grid-template-columns: 1fr;
                        }
                    }
                </style>
                <div class="notes-grid">
            `;
            filteredItems.forEach(item => {
                const date = new Date(item.createdAt).toLocaleDateString('en-US', {month:'short', day:'numeric'});
                const safeTitle = (item.title || 'Untitled').replace(/'/g, "\\'").replace(/"/g, '&quot;');
                html += `
                    <div class="glass-card" onclick="NotesVault.editItem('${item.id}')" style="padding:16px; display:flex; flex-direction:column; cursor:pointer; position:relative;">
                        <style>
                            .note-rich-text ul { padding-left: 20px; margin: 4px 0; }
                            .note-rich-text li { margin-bottom: 2px; }
                        </style>
                        <div style="font-weight:600; font-size:14px; margin-bottom:8px; color:var(--text-primary); line-height:1.4; padding-right:24px;">${item.pinned?'★ ':''}${DV.e(item.title || 'Untitled')}</div>
                        <div class="text-small note-rich-text" style="color:var(--text-secondary); margin-bottom:14px; line-height:1.6; flex:1; overflow:hidden; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical;">${DV.rich(item.content)}</div>
                        <div style="display:flex; align-items:center; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.05); padding-top:10px;">
                            <span style="font-size:11px; color:var(--text-tertiary);">${date}${item.folder?' · '+DV.e(item.folder):''}</span>
                            <button class="glass-btn" style="width:24px; height:24px; border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; border-color:rgba(255,255,255,0.08); background:rgba(255,255,255,0.02); color:var(--text-secondary);" onclick="event.stopPropagation(); NotesVault.showNoteMenu('${item.id}', '${safeTitle}')" title="Options">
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
        VaultStorage.delete('notes', id);
        window.UI.showToast('Moved to Trash');
        window.App.renderCurrentView();
    },

    showNoteMenu(id, title) {
        const actions = [
            {
                label: 'Edit Note',
                icon: '✏️',
                action: () => NotesVault.editItem(id)
            },
            {
                label: 'Delete Note',
                icon: '🗑️',
                action: () => UI.confirmDelete(title, () => NotesVault.deleteItem(id)),
                danger: true
            }
        ];
        window.UI.showActionMenu(title, actions);
    },

    dragStart(e, id) {
        e.dataTransfer.setData('text/plain', id);
        e.dataTransfer.effectAllowed = 'move';
        e.target.style.opacity = '0.5';
    },

    dragEnd(e) {
        e.target.style.opacity = '1';
    },

    dragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    },

    drop(e, targetId) {
        e.preventDefault();
        const draggedId = e.dataTransfer.getData('text/plain');
        if (draggedId === targetId) return;

        let items = VaultStorage.get('notes');
        const draggedIndex = items.findIndex(i => i.id === draggedId);
        const targetIndex = items.findIndex(i => i.id === targetId);
        
        if (draggedIndex > -1 && targetIndex > -1) {
            // Reorder only if they share the same pinned status
            if (!!items[draggedIndex].pinned === !!items[targetIndex].pinned) {
                const [draggedItem] = items.splice(draggedIndex, 1);
                items.splice(targetIndex, 0, draggedItem);
                VaultStorage.set('notes', items);
                window.App.renderCurrentView();
            } else {
                window.UI.showToast('Cannot reorder pinned with unpinned items', 'warning');
            }
        }
    },

    editItem(id) {
        const item = VaultStorage.get('notes').find(i => i.id === id);
        if (item) window.UI.showModal(this.getEditFormHTML(item));
    },

    getEditFormHTML(item) { return this.editor(item); },
    getAddFormHTML() { return this.editor(null); },
    editor(item) {
        const draft=DV.readJSON('notes-draft:'+ (item?.id||'new'),null);
        const value=draft||item||{};
        const actions=[['bold','Bold','<b>B</b>'],['italic','Italic','<i>I</i>'],['underline','Underline','<u>U</u>'],['insertUnorderedList','Bulleted list', '• ≡'],['insertOrderedList','Numbered list','1 ≡'],['undo','Undo','↶'],['redo','Redo','↷']];
        return `<form class="dv-note-form" id="${item?'form-edit-note':'form-add-note'}" data-note-id="${DV.e(item?.id||'')}" onsubmit="NotesVault.saveEditor(event)">
          <div class="dv-note-head"><button type="button" class="dv-icon-button" aria-label="Close note" onclick="UI.closeModal()">${DVUI.icon('left')}</button><h3>${item?'Edit note':'New note'}</h3><button type="submit" class="btn-primary">Save</button></div>
          <div class="dv-note-fields"><input id="note-title" aria-label="Title" placeholder="Note title" maxlength="150" value="${DV.e(value.title||'')}" required>
          <input id="note-folder" aria-label="Folder or tag" maxlength="100" value="${DV.e(value.folder||'')}" placeholder="Folder or tag (optional)"></div>
          <div class="dv-note-toolbar" role="toolbar" aria-label="Formatting">${actions.map(([cmd,label,html])=>`<button type="button" data-format="${cmd}" title="${label}" aria-label="${label}" aria-pressed="false">${html}</button>`).join('')}</div>
          <div id="note-content" class="dv-note-writing" contenteditable="true" role="textbox" aria-label="Note content" aria-multiline="true" data-placeholder="Start writing…">${DV.rich(value.content||'')}</div>
          <div class="dv-note-footer"><span>Draft saved on this device</span><button type="button" class="dv-text-action" onclick="NotesVault.discardDraft()">Discard draft</button></div>
        </form>`;
    },
    bindEditor(){
        const f=UI.modalBody.querySelector('.dv-note-form'),content=f.querySelector('#note-content'),account=DV.scope(),key='notes-draft:'+(f.dataset.noteId||'new');
        const save=()=>{if(account!==DV.scope()||!f.isConnected)return;try{DV.writeJSON(key,{title:f.querySelector('#note-title').value,folder:f.querySelector('#note-folder').value,content:DV.rich(content.innerHTML)});}catch{}};
        const update=()=>{for(const b of f.querySelectorAll('[data-format]')){try{b.setAttribute('aria-pressed',String(!['undo','redo'].includes(b.dataset.format)&&document.queryCommandState(b.dataset.format)));}catch{}}};
        f.addEventListener('input',save);content.addEventListener('keyup',update);content.addEventListener('pointerup',update);
        content.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));save();});
        for(const b of f.querySelectorAll('[data-format]')){b.onmousedown=e=>e.preventDefault();b.onclick=()=>{if(!content.contains(document.getSelection()?.anchorNode))content.focus();document.execCommand('styleWithCSS',false,false);document.execCommand(b.dataset.format,false,null);update();save();};}
    },
    discardDraft(){const f=UI.modalBody.querySelector('.dv-note-form');if(!f)return;const id=f.dataset.noteId;DV.writeJSON('notes-draft:'+(id||'new'),null);UI.closeModal();UI.showToast('Draft discarded');},
    saveEditor(e){e.preventDefault();const f=e.target,title=f.querySelector('#note-title').value.trim(),content=DV.rich(f.querySelector('#note-content').innerHTML),folder=f.querySelector('#note-folder').value.trim();if(!title||!f.querySelector('#note-content').textContent.trim())return UI.showToast('Enter a title and note');const id=f.dataset.noteId;id?VaultStorage.update('notes',id,{title,content,folder}):VaultStorage.add('notes',{title,content,folder});DV.writeJSON('notes-draft:'+(id||'new'),null);UI.closeModal();UI.showToast('Note saved');App.renderCurrentView();},
    handleSubmit(e){return this.saveEditor(e);},
    handleEditSubmit(e){return this.saveEditor(e);}
};
