// js/idb.js
/**
 * DailyVault IndexedDB Wrapper for large files (Documents, Images)
 * Solves the 5MB localStorage limit.
 */

const IDBStorage = (function() {
    const DB_NAME = 'DailyVaultDB';
    const DB_VERSION = 1;
    const STORE_NAME = 'documents';

    let dbInstance = null;

    function initDB() {
        return new Promise((resolve, reject) => {
            if (dbInstance) {
                resolve(dbInstance);
                return;
            }
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            };
            
            request.onsuccess = (e) => {
                dbInstance = e.target.result;
                resolve(dbInstance);
            };
            
            request.onerror = (e) => {
                console.error("IndexedDB Error:", e.target.error);
                reject(e.target.error);
            };
        });
    }

    return {
        /**
         * Save a file (Blob or Base64) to IndexedDB
         * @param {string} id Unique file ID
         * @param {any} data File data
         */
        async saveFile(id, data) {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction([STORE_NAME], 'readwrite');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.put(data, id);
                
                transaction.oncomplete = () => resolve(true);
                transaction.onabort = () => reject(transaction.error || new Error("File transaction aborted"));
                request.onerror = (e) => reject(e.target.error);
            });
        },

        /**
         * Retrieve a file from IndexedDB
         * @param {string} id Unique file ID
         */
        async getFile(id) {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction([STORE_NAME], 'readonly');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.get(id);
                
                request.onsuccess = (e) => resolve(e.target.result);
                request.onerror = (e) => reject(e.target.error);
            });
        },

        /**
         * Delete a file from IndexedDB
         * @param {string} id Unique file ID
         */
        async deleteFile(id) {
            const db = await initDB();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction([STORE_NAME], 'readwrite');
                const store = transaction.objectStore(STORE_NAME);
                const request = store.delete(id);
                
                transaction.oncomplete = () => resolve(true);
                transaction.onabort = () => reject(transaction.error || new Error("File transaction aborted"));
                request.onerror = (e) => reject(e.target.error);
            });
        }
    };
})();

window.IDBStorage = IDBStorage;
