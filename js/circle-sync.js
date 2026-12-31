// js/circle-sync.js
/**
 * Handles Firestore connections for "My Circle".
 */
window.CircleSync = {
    _db: null,
    _user: null,
    
    // Arrays to store real-time data
    friends: [], 
    incomingRequests: [],
    outgoingRequests: [],

    _listeners: [],
    _onUpdateCb: null,

    init() {
        this._stopListening(); // Clear old listeners if any
        this._db = firebase.firestore();
        this._user = window.Auth ? window.Auth.getCurrentUser() : null;
        if (this._user) {
            this._startListening();
        }
    },
    
    onUpdate(cb) {
        this._onUpdateCb = cb;
    },

    _notify() {
        if (this._onUpdateCb) this._onUpdateCb();
        // Also re-render if current view is circle or shopping
        if (window.App && window.AppState) {
            const view = window.AppState.get().currentView;
            if (view === 'circle' || view === 'shopping') {
                window.App.renderCurrentView();
            }
        }
    },

    _startListening() {
        if (!this._db || !this._user) return;
        this._stopListening();

        const myEmail = this._user.email.toLowerCase();

        // Listen for incoming requests
        const un1 = this._db.collection('circle_requests')
            .where('to', '==', myEmail)
            .onSnapshot(snap => {
                this.incomingRequests = snap.docs
                    .filter(doc => doc.data().status === 'pending')
                    .map(doc => ({ id: doc.id, ...doc.data() }));
                this._notify();
            });
            
        // Listen for outgoing requests
        const un2 = this._db.collection('circle_requests')
            .where('from', '==', myEmail)
            .onSnapshot(snap => {
                this.outgoingRequests = snap.docs
                    .filter(doc => doc.data().status === 'pending')
                    .map(doc => ({ id: doc.id, ...doc.data() }));
                this._notify();
            });

        // Listen for accepted connections where I am 'user1'
        const un3 = this._db.collection('circle_connections')
            .where('user1', '==', myEmail)
            .onSnapshot(snap => {
                this._processConnections(snap, 'user2', 1);
            });

        // Listen for accepted connections where I am 'user2'
        const un4 = this._db.collection('circle_connections')
            .where('user2', '==', myEmail)
            .onSnapshot(snap => {
                this._processConnections(snap, 'user1', 2);
            });

        this._listeners = [un1, un2, un3, un4];
    },
    
    _connCache: { 1: [], 2: [] },
    
    _processConnections(snap, peerField, cacheIdx) {
        this._connCache[cacheIdx] = snap.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                email: data[peerField],
                name: data[peerField + 'Name'] || data[peerField].split('@')[0],
                photoURL: data[peerField + 'PhotoURL'] || null,
                connectedAt: data.connectedAt
            };
        });
        
        // Merge caches and deduplicate
        const allFriends = [...this._connCache[1], ...this._connCache[2]];
        
        // Remove duplicates by email
        const unique = [];
        const seen = new Set();
        for (let f of allFriends) {
            if (!seen.has(f.email)) {
                seen.add(f.email);
                unique.push(f);
            }
        }
        
        this.friends = unique;
        this._notify();
        
        // Whenever friends change, we must start syncing their shopping vaults!
        this._syncFriendsShoppingVaults();
    },

    _stopListening() {
        this._listeners.forEach(un => un());
        this._listeners = [];
        this._stopFriendsShoppingSync();
    },

    // --- API ---

    async sendRequest(toEmail) {
        if (!this._db || !this._user) return { success: false, message: 'Not logged in' };
        toEmail = toEmail.toLowerCase().trim();
        const myEmail = this._user.email.toLowerCase();

        if (toEmail === myEmail) {
            return { success: false, message: 'You cannot send a request to yourself.' };
        }

        // Check if already friends
        if (this.friends.find(f => f.email === toEmail)) {
            return { success: false, message: 'You are already connected to this user.' };
        }

        try {
            // Check if request already exists
            const existing1Snap = await this._db.collection('circle_requests')
                .where('to', '==', toEmail).get();
            const existing1 = existing1Snap.docs.find(doc => doc.data().from === myEmail && doc.data().status === 'pending');
            
            const existing2Snap = await this._db.collection('circle_requests')
                .where('to', '==', myEmail).get();
            const existing2 = existing2Snap.docs.find(doc => doc.data().from === toEmail && doc.data().status === 'pending');
                
            if (existing1) return { success: false, message: 'Request already sent.' };
            if (existing2) return { success: true, message: 'They already sent you a request! Check your incoming requests.' };

            await this._db.collection('circle_requests').add({
                from: myEmail,
                fromName: this._user.name || this._user.email.split('@')[0],
                fromPhotoURL: this._user.photoURL || null,
                to: toEmail,
                status: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            return { success: true, message: 'Request sent successfully!' };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Error: ' + e.message };
        }
    },

    async acceptRequest(requestId, fromEmail, fromName, fromPhotoURL) {
        if (!this._db || !this._user) return;
        const myEmail = this._user.email.toLowerCase();

        try {
            // 1. Mark request as accepted
            await this._db.collection('circle_requests').doc(requestId).update({
                status: 'accepted',
                acceptedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            // 2. Create connection record
            await this._db.collection('circle_connections').add({
                user1: fromEmail,
                user1Name: fromName || fromEmail.split('@')[0],
                user1PhotoURL: fromPhotoURL || null,
                user2: myEmail,
                user2Name: this._user.name || myEmail.split('@')[0],
                user2PhotoURL: this._user.photoURL || null,
                connectedAt: firebase.firestore.FieldValue.serverTimestamp()
            });

            window.UI.showToast('Request accepted!');
        } catch (e) {
            console.error(e);
            window.UI.showToast('Error accepting request.');
        }
    },

    async rejectRequest(requestId) {
        if (!this._db) return;
        try {
            await this._db.collection('circle_requests').doc(requestId).delete();
            window.UI.showToast('Request removed.');
        } catch (e) {
            console.error(e);
        }
    },

    async removeFriend(connectionId) {
        if (!this._db) return;
        try {
            await this._db.collection('circle_connections').doc(connectionId).delete();
            window.UI.showToast('Removed from My Circle.');
        } catch (e) {
            console.error(e);
        }
    },

    // --- Shopping Vault Syncing ---
    
    _friendShoppingData: {}, // map of email -> items array
    _friendShoppingListeners: {},
    
    _stopFriendsShoppingSync() {
        for (const email in this._friendShoppingListeners) {
            this._friendShoppingListeners[email]();
        }
        this._friendShoppingListeners = {};
        this._friendShoppingData = {};
    },
    
    _syncFriendsShoppingVaults() {
        // Stop listening to friends removed from circle
        const currentFriendEmails = this.friends.map(f => f.email);
        for (const email in this._friendShoppingListeners) {
            if (!currentFriendEmails.includes(email)) {
                this._friendShoppingListeners[email](); // unsubscribe
                delete this._friendShoppingListeners[email];
                delete this._friendShoppingData[email];
            }
        }
        
        // Start listening to new friends
        for (const friend of this.friends) {
            if (!this._friendShoppingListeners[friend.email]) {
                // Find friend's UID (requires a users collection lookup or storing UID in connection)
                // Actually, if we use firestore-sync, it uses `users/{uid}/vaults/shopping`
                // But we don't have their UID! We only have email.
                // We must look up their UID first.
                this._listenToFriendShopping(friend);
            }
        }
    },
    
    async _listenToFriendShopping(friend) {
        // Query users collection to find friend's UID by email
        const usersSnap = await this._db.collection('users').where('email', '==', friend.email).limit(1).get();
        if (usersSnap.empty) return;
        
        const friendUid = usersSnap.docs[0].id;
        
        const un = this._db.collection('users').doc(friendUid).collection('vaults').doc('shopping')
            .onSnapshot(doc => {
                if (doc.exists) {
                    const data = doc.data();
                    const previousItems = this._friendShoppingData[friend.email] || [];
                    const items = (data.items || []).map(item => ({
                        ...item,
                        _circleFriend: friend.name || friend.email,
                        _friendEmail: friend.email
                    }));
                    this._friendShoppingData[friend.email] = items;
                    
                    if (items.length > previousItems.length && previousItems.length > 0) {
                        const newItem = items[items.length - 1]; 
                        if ('Notification' in window && Notification.permission === 'granted') {
                            new Notification(`DailyVault: New Item`, {
                                body: `${friend.name || friend.email} added ${newItem.name || 'a new item'} to Shopping`,
                                icon: 'Assets/icon.png'
                            });
                        }
                    }

                    this._notify();
                } else {
                    this._friendShoppingData[friend.email] = [];
                    this._notify();
                }
            });
            
        this._friendShoppingListeners[friend.email] = un;
    },
    
    // This function returns ALL shopping items (local + friends)
    getAllShoppingItems() {
        // 1. Get local items
        const localItems = VaultStorage.get('shopping').map(item => ({ ...item, _isLocal: true }));
        
        // 2. Get friends' items
        let friendItems = [];
        for (const email in this._friendShoppingData) {
            friendItems = friendItems.concat(this._friendShoppingData[email]);
        }
        
        // Merge and sort by createdAt descending
        const all = [...localItems, ...friendItems];
        all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        
        return all;
    },

    getFriendShoppingItems(email) {
        return this._friendShoppingData[email] || [];
    }
};

// Initialization is now handled by auth.js upon successful login/logout
