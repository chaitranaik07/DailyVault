// js/vaults/more.js
window.MoreVault = {
    render(container) {
        let html = `
            <div style="margin-bottom:var(--spacing-xl);">
                <div style="display:flex; align-items:center; gap:16px; margin-bottom: 24px;">
                    <div style="width:60px; height:60px; border-radius:50%; background:var(--accent-purple); display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:bold;">A</div>
                    <div>
                        <h2 style="margin:0; font-size:20px;">Alex Sterling</h2>
                        <div class="text-small">Pro Plan / Vault Owner</div>
                    </div>
                </div>

                <h3 style="font-size:14px; color:var(--text-secondary); text-transform:uppercase; letter-spacing:1px; margin-bottom:12px;">More Vaults</h3>
                
                <div class="glass-card" style="margin-bottom: 24px;">
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer; border-bottom:var(--glass-border);" onclick="App.navigate('links')">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px;">🔗</span>
                            <span style="font-size:16px; font-weight:500;">Links Vault</span>
                        </div>
                        <span style="color:var(--text-tertiary);">›</span>
                    </button>
                    
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer; border-bottom:var(--glass-border);" onclick="App.navigate('memory')">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px; color:#64d2ff;">📦</span>
                            <span style="font-size:16px; font-weight:500;">Secure Memory</span>
                        </div>
                        <span style="color:var(--text-tertiary);">›</span>
                    </button>
                    
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer;" onclick="App.navigate('trash')">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px; color:#ff3b30;">🗑️</span>
                            <span style="font-size:16px; font-weight:500;">Trash</span>
                        </div>
                        <span style="color:var(--text-tertiary);">›</span>
                    </button>
                </div>

                <h3 style="font-size:14px; color:var(--text-secondary); text-transform:uppercase; letter-spacing:1px; margin-bottom:12px;">Settings</h3>
                
                <div class="glass-card">
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer; border-bottom:var(--glass-border);" onclick="MoreVault.exportData()">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px;">⬆️</span>
                            <span style="font-size:16px; font-weight:500;">Export Data (JSON)</span>
                        </div>
                    </button>
                    
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer; border-bottom:var(--glass-border);" onclick="MoreVault.importData()">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px;">⬇️</span>
                            <span style="font-size:16px; font-weight:500;">Import Data</span>
                        </div>
                    </button>
                    
                    <button style="width:100%; display:flex; align-items:center; justify-content:space-between; background:transparent; border:none; padding:16px; color:var(--text-primary); cursor:pointer;" onclick="MoreVault.setupPIN()">
                        <div style="display:flex; align-items:center; gap:12px;">
                            <span style="font-size:20px;">🔒</span>
                            <span style="font-size:16px; font-weight:500;">Set Master PIN</span>
                        </div>
                    </button>
                </div>
                
                <div style="text-align:center; margin-top:40px; color:var(--text-tertiary); font-size:12px;">
                    DailyVault v2.0
                </div>
            </div>
        `;

        container.innerHTML = html;
    },
    
    exportData() {
        const data = VaultStorage.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `DailyVault_Backup_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = e => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = e => {
                if (VaultStorage.importData(e.target.result)) {
                    window.UI.showToast('Data imported successfully');
                    window.App.renderCurrentView();
                } else {
                    UI.showToast('Invalid backup file');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    },

    setupPIN() {
        App.navigate('memory');UI.showToast('Open Vault settings to manage the Master PIN.');
    }
};
