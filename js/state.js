// js/state.js
/**
 * DailyVault Simple State Manager
 * Uses a publish/subscribe pattern to notify UI elements of changes.
 */

const State = {
    _state: {
        currentView: 'dashboard',
        searchQuery: '',
        activeModal: null
    },
    
    _listeners: [],

    subscribe(callback) {
        this._listeners.push(callback);
        return () => {
            this._listeners = this._listeners.filter(cb => cb !== callback);
        };
    },

    _notify() {
        this._listeners.forEach(cb => cb(this._state));
    },

    get() {
        return { ...this._state };
    },

    // Primary update method
    update(updates) {
        let changed = false;
        for (const key in updates) {
            if (this._state[key] !== updates[key]) {
                this._state[key] = updates[key];
                changed = true;
            }
        }
        if (changed) {
            this._notify();
        }
    },

    // Alias so AppState.set() works throughout the codebase
    set(updates) {
        this.update(updates);
    }
};

window.AppState = State;
