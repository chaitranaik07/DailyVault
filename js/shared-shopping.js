// js/shared-shopping.js
// Real-time Shared Shopping Vault using Firebase Firestore
window.SharedShopping = {
    _db: null,
    _unsubscribe: null,   // Firestore listener cleanup fn
    _items: [],
    _members: [],
    _code: null,
    _createdBy: null,

    // ── Init ─────────────────────────────────────────
    init() {
        this._db = firebase.firestore();
        const saved = localStorage.getItem('dv_shared_vault_code');
        if (saved) {
            this._code = saved;
            this._startListening();
        }
    },

    isActive() {
        return !!this._code;
    },

    getCode() {
        return this._code || null;
    },

    getItems() {
        return this._items || [];
    },

    getMembers() {
        return this._members || [];
    },

    isOwner() {
        var user = window.Auth ? window.Auth.getCurrentUser() : null;
        if (!user) return false;
        return this._createdBy === user.email;
    },

    // ── Create a new shared vault ─────────────────────
    async createVault() {
        var user = window.Auth ? window.Auth.getCurrentUser() : null;
        if (!user) {
            window.UI.showToast('Please sign in to create a shared vault.');
            return null;
        }

        try {
            var code = this._generateCode();
            var tries = 0;
            while (tries < 5) {
                var doc = await this._db.collection('shared_vaults').doc(code).get();
                if (!doc.exists) break;
                code = this._generateCode();
                tries++;
            }

            var now = new Date().toISOString();
            var memberObj = {};
            memberObj[this._emailToKey(user.email)] = {
                name: user.name || user.email.split('@')[0],
                email: user.email,
                joinedAt: now,
                role: 'owner'
            };

            await this._db.collection('shared_vaults').doc(code).set({
                createdBy: user.email,
                createdAt: now,
                updatedAt: now,
                items: [],
                members: memberObj
            });

            this._code = code;
            this._createdBy = user.email;
            localStorage.setItem('dv_shared_vault_code', code);
            this._startListening();
            return code;
        } catch (err) {
            console.error('[SharedShopping] createVault error:', err);
            window.UI.showToast('Error: ' + (err.message || 'Could not create vault. Check Firebase rules.'));
            return null;
        }
    },

    // ── Join an existing shared vault ─────────────────
    async joinVault(code) {
        var user = window.Auth ? window.Auth.getCurrentUser() : null;
        if (!user) {
            window.UI.showToast('Please sign in to join a shared vault.');
            return false;
        }

        code = code.trim().toUpperCase();
        if (!code || code.length !== 6) {
            window.UI.showToast('Please enter a valid 6-character code.');
            return false;
        }

        var doc = await this._db.collection('shared_vaults').doc(code).get();
        if (!doc.exists) {
            window.UI.showToast('Vault not found. Check the code and try again.');
            return false;
        }

        // Add user as member
        var memberKey = 'members.' + this._emailToKey(user.email);
        var update = {};
        update[memberKey] = {
            name: user.name || user.email.split('@')[0],
            email: user.email,
            joinedAt: new Date().toISOString(),
            role: 'member'
        };

        await this._db.collection('shared_vaults').doc(code).update(update);

        var data = doc.data();
        this._code = code;
        this._createdBy = data.createdBy;
        localStorage.setItem('dv_shared_vault_code', code);
        this._startListening();
        return true;
    },

    // ── Leave / stop sharing ──────────────────────────
    async leaveVault() {
        if (!this._code) return;
        var user = window.Auth ? window.Auth.getCurrentUser() : null;

        if (user && this._db) {
            try {
                if (this.isOwner()) {
                    // Owner dissolves the vault — delete it entirely
                    await this._db.collection('shared_vaults').doc(this._code).delete();
                } else {
                    // Member simply removes themselves
                    var memberKey = 'members.' + this._emailToKey(user.email);
                    var update = {};
                    update[memberKey] = firebase.firestore.FieldValue.delete();
                    await this._db.collection('shared_vaults').doc(this._code).update(update);
                }
            } catch(e) {
                console.error('[SharedShopping] leave error:', e);
            }
        }

        this._stopListening();
        this._code = null;
        this._items = [];
        this._members = [];
        this._createdBy = null;
        localStorage.removeItem('dv_shared_vault_code');
    },

    async removeMember(email) {
        if (!this._code || !this._db) return;
        var user = window.Auth ? window.Auth.getCurrentUser() : null;
        if (!user) return;
        
        var isOwner = this.isOwner();
        var isSelf = (user.email === email);
        
        if (!isOwner && !isSelf) {
            window.UI.showToast('Only the owner can remove other members.');
            return;
        }
        
        if (isSelf) {
            await this.leaveVault();
            return;
        }
        
        var memberKey = 'members.' + this._emailToKey(email);
        var update = {};
        update[memberKey] = firebase.firestore.FieldValue.delete();
        await this._db.collection('shared_vaults').doc(this._code).update(update);
    },

    async updateMemberName(email, newName) {
        if (!this._code || !this._db) return;
        var memberKey = 'members.' + this._emailToKey(email) + '.name';
        var update = {};
        update[memberKey] = newName;
        await this._db.collection('shared_vaults').doc(this._code).update(update);
    },

    // ── CRUD: items in shared vault ───────────────────
    async addItem(item) {
        if (!this._code || !this._db) return;
        var user = window.Auth ? window.Auth.getCurrentUser() : null;
        item.id = 'si_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
        item.addedBy = user ? user.name || user.email : 'Unknown';
        item.addedAt = new Date().toISOString();
        item.bought = false;

        await this._db.collection('shared_vaults').doc(this._code).update({
            items: firebase.firestore.FieldValue.arrayUnion(item),
            updatedAt: new Date().toISOString()
        });
    },

    async updateItem(id, updates) {
        if (!this._code || !this._db) return;
        var newItems = this._items.map(function(it) {
            if (it.id === id) {
                var merged = {};
                for (var k in it) { merged[k] = it[k]; }
                for (var k in updates) { merged[k] = updates[k]; }
                return merged;
            }
            return it;
        });
        await this._db.collection('shared_vaults').doc(this._code).update({
            items: newItems,
            updatedAt: new Date().toISOString()
        });
    },

    async deleteItem(id) {
        if (!this._code || !this._db) return;
        var newItems = this._items.filter(function(it) { return it.id !== id; });
        await this._db.collection('shared_vaults').doc(this._code).update({
            items: newItems,
            updatedAt: new Date().toISOString()
        });
    },

    // ── Real-time listener ────────────────────────────
    _startListening() {
        if (!this._db || !this._code) return;
        this._stopListening();

        this._unsubscribe = this._db
            .collection('shared_vaults')
            .doc(this._code)
            .onSnapshot(function(doc) {
                if (!doc.exists) {
                    // Vault was deleted (owner dissolved it)
                    window.SharedShopping._items = [];
                    window.SharedShopping._members = [];
                    window.SharedShopping._code = null;
                    window.SharedShopping._createdBy = null;
                    localStorage.removeItem('dv_shared_vault_code');
                    window.UI.showToast('The shared vault was closed by the owner.');
                    if (window.App && window.AppState.get().currentView === 'shopping') {
                        window.App.renderCurrentView();
                    }
                    return;
                }

                var data = doc.data();
                window.SharedShopping._items = data.items || [];
                window.SharedShopping._createdBy = data.createdBy;

                // Convert members map to array
                var membersMap = data.members || {};
                var arr = [];
                for (var key in membersMap) {
                    arr.push(membersMap[key]);
                }
                window.SharedShopping._members = arr;

                // Re-render shopping view if visible
                if (window.App && window.AppState && window.AppState.get().currentView === 'shopping') {
                    window.App.renderCurrentView();
                }
            }, function(err) {
                console.error('[SharedShopping] listener error:', err);
            });
    },

    _stopListening() {
        if (this._unsubscribe) {
            this._unsubscribe();
            this._unsubscribe = null;
        }
    },

    // ── Helpers ───────────────────────────────────────
    _generateCode() {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
        var result = '';
        for (var i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    _emailToKey(email) {
        // Firestore field keys can't contain dots
        return email.replace(/\./g, '_').replace(/@/g, '_at_');
    }
};
