// js/storage.js
/**
 * DailyVault LocalStorage Wrapper
 * Handles all data persistence synchronously for instant loading.
 */

const Storage = {
    _getPrefix() {
        const user = window.Auth ? window.Auth.getCurrentUser() : null;
        return user ? `dv_${user.email}_` : 'dv_guest_';
    },

    get(collectionName) {
        try {
            const data = localStorage.getItem(this._getPrefix() + collectionName);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error(`Error reading ${collectionName} from storage`, e);
            return [];
        }
    },

    set(collectionName, data) {
        try {
            localStorage.setItem(this._getPrefix() + collectionName, JSON.stringify(data));
            if(collectionName==='tasks'||collectionName==='hobbies')window.DVReminders?.changed();
            // Sync to Firestore in background
            if (window.FirestoreSync && window.FirestoreSync._uid) {
                window.FirestoreSync.syncToCloud(collectionName, data);
            }
        } catch (e) {
            console.error(`Error writing ${collectionName} to storage`, e);
            if (e.name === 'QuotaExceededError') {
                window.UI?.showToast('Storage is full. Empty Trash or remove unused files.');
            }
            throw e;
        }
    },

    add(collectionName, item) {
        const items = this.get(collectionName);
        const newItem = {
            ...item,
            id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
            createdAt: Date.now()
        };
        items.unshift(newItem); // Add to beginning
        this.set(collectionName, items);
        return newItem;
    },

    update(collectionName, id, updates) {
        const items = this.get(collectionName);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updatedAt: Date.now() };
            this.set(collectionName, items);
            return items[index];
        }
        return null;
    },

    /**
     * Move an item to the trash vault instead of permanent deletion.
     */
    delete(collectionName, id) {
        const items = this.get(collectionName);
        const itemIndex = items.findIndex(item => item.id === id);
        
        if (itemIndex !== -1) {
            const [deletedItem] = items.splice(itemIndex, 1);
            this.set(collectionName, items);
            
            // Add to trash using the structure trash.js expects
            const trash = this.get('trash');
            trash.unshift({
                id: deletedItem.id,
                sourceVault: collectionName,
                itemData: deletedItem,
                deletedAt: Date.now()
            });
            this.set('trash', trash);
        }
    },

    /**
     * Restore an item from trash back to its original collection.
     */
    restore(trashId) {
        const trash = this.get('trash');
        const index = trash.findIndex(item => item.id === trashId);
        
        if (index !== -1) {
            const trashEntry = trash[index];
            const collectionName = trashEntry.sourceVault;
            const itemToRestore = trashEntry.itemData;
            
            const originalCollection = this.get(collectionName);
            originalCollection.unshift(itemToRestore);
            this.set(collectionName, originalCollection);
            
            // Remove from trash
            trash.splice(index, 1);
            this.set('trash', trash);
        }
    },

    /**
     * Permanently delete an item from trash.
     */
    permanentlyDelete(trashId) {
        const trash = this.get('trash');
        const filtered = trash.filter(item => item.id !== trashId);
        this.set('trash', filtered);
    },

    /**
     * Empty the entire trash collection.
     */
    emptyTrash() {
        this.set('trash', []);
    },

    clear(collectionName) {
        localStorage.removeItem(this._getPrefix() + collectionName);
    },

    exportData() {
        const backup = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(STORAGE_PREFIX)) {
                backup[key] = localStorage.getItem(key);
            }
        }
        return JSON.stringify(backup);
    },

    importData(jsonString) {
        try {
            const backup = JSON.parse(jsonString);
            for (const key in backup) {
                if (key.startsWith(STORAGE_PREFIX)) {
                    localStorage.setItem(key, backup[key]);
                }
            }
            return true;
        } catch (e) {
            console.error('Failed to import backup', e);
            return false;
        }
    }
};

window.VaultStorage = Storage;
