// js/vaults/search.js
window.GlobalSearch = {
    init() {
        this.overlay = document.getElementById('search-overlay');
        this.input = document.getElementById('global-search-input');
        this.resultsContainer = document.getElementById('global-search-results');
        
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const overlay = document.getElementById('search-overlay');
                if (overlay && overlay.style.display === 'flex') {
                    this.close();
                } else {
                    this.open();
                }
            } else if (e.key === 'Escape') {
                const overlay = document.getElementById('search-overlay');
                if (overlay && overlay.style.display === 'flex') {
                    this.close();
                }
            }
        });

        // Also close when clicking outside the modal box
        this.overlay.addEventListener('click', (e) => {
            if (e.target === this.overlay) this.close();
        });

        this.input.addEventListener('input', (e) => {
            try {
                this.search(e.target.value);
            } catch(err) {
                console.error("Search error:", err);
            }
        });
    },

    open() {
        this.overlay = this.overlay || document.getElementById('search-overlay');
        this.input = this.input || document.getElementById('global-search-input');
        this.resultsContainer = this.resultsContainer || document.getElementById('global-search-results');
        
        if (this.overlay) {
            this.overlay.style.display = 'flex';
        }
        if (this.input) this.input.value = '';
        if (this.resultsContainer) {
            this.resultsContainer.innerHTML = '<div style="color:var(--text-tertiary); text-align:center; padding:20px;">Type to search Tasks, Notes, Shopping, Links & Docs</div>';
        }
        setTimeout(() => { if (this.input) this.input.focus(); }, 50);
    },

    close() {
        this.overlay = document.getElementById('search-overlay');
        if (this.overlay) {
            this.overlay.style.display = 'none';
        }
        if (this.input) {
            this.input.blur();
        }
    },

    search(query) {
        query = query.toLowerCase().trim();
        if (!query) {
            this.resultsContainer.innerHTML = '<div style="color:var(--text-tertiary); text-align:center; padding:20px;">Type to search Tasks, Notes, Shopping, Links & Docs</div>';
            return;
        }

        let results = [];
        
        // Search Tasks
        VaultStorage.get('tasks').forEach(t => {
            if ((t.title || '').toLowerCase().includes(query) || (t.notes || '').toLowerCase().includes(query)) {
                results.push({...t, vault: 'tasks', vaultIcon: '✓'});
            }
        });
        
        // Search Notes
        VaultStorage.get('notes').forEach(n => {
            if ((n.title || '').toLowerCase().includes(query) || (n.content || '').toLowerCase().includes(query)) {
                results.push({...n, vault: 'notes', vaultIcon: '📝'});
            }
        });

        // Search Shopping (name, category, size, fit)
        VaultStorage.get('shopping').forEach(s => {
            const hay = `${s.name || ''} ${s.category || ''} ${s.size || ''} ${s.fit || ''}`.toLowerCase();
            if (hay.includes(query)) results.push({...s, vault: 'shopping', vaultIcon: '🛒'});
        });

        // Search Links
        VaultStorage.get('links').forEach(l => {
            if ((l.title || '').toLowerCase().includes(query) || (l.url || '').toLowerCase().includes(query)) {
                results.push({...l, vault: 'links', vaultIcon: '🔗'});
            }
        });

        // Search Documents
        VaultStorage.get('documents').forEach(d => {
            if ((d.title || '').toLowerCase().includes(query) || (d.category || '').toLowerCase().includes(query)) {
                results.push({...d, vault: 'documents', vaultIcon: '📄'});
            }
        });

        this.renderResults(results);
    },

    renderResults(results) {
        if (results.length === 0) {
            this.resultsContainer.innerHTML = '<div style="color:var(--text-tertiary); text-align:center; padding:20px;">No results found</div>';
            return;
        }

        let html = '<div style="display:flex; flex-direction:column; gap:8px;">';
        results.forEach(res => {
            const title = res.title || res.name;
            const sub = res.vault.charAt(0).toUpperCase() + res.vault.slice(1);
            html += `
                <div class="glass-card" style="padding:12px 16px; cursor:pointer; display:flex; align-items:center; gap:12px;" onclick="GlobalSearch.goTo('${res.vault}')">
                    <span style="font-size:20px;">${res.vaultIcon}</span>
                    <div style="flex:1; overflow:hidden;">
                        <div style="font-weight:600; font-size:15px; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${title}</div>
                        <div style="font-size:11px; color:var(--text-tertiary);">${sub} Vault</div>
                    </div>
                    <span style="color:var(--text-tertiary);">›</span>
                </div>
            `;
        });
        html += '</div>';
        this.resultsContainer.innerHTML = html;
    },

    goTo(vault) {
        this.close();
        window.App.navigate(vault);
    }
};

// Initialize after DOM loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.GlobalSearch) window.GlobalSearch.init();
    }, 100);
});
