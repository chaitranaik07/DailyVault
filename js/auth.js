// js/auth.js — Firebase Authentication
window.Auth = {
    _currentUser: null,
    _authReady: false,
    _authReadyCallbacks: [],

    native() { return !!(window.Capacitor?.isNativePlatform?.() || window.Capacitor?.isNative); },
    useLocal() { if(this.native())return; localStorage.setItem('dv_local_mode','1');location.reload(); },
    _finish(user) {
        if(this._authReady)return;
        this._currentUser=user;
        this._authReady=true;
        const callbacks=this._authReadyCallbacks.splice(0);
        callbacks.forEach(cb=>cb(user));
    },

    profile(user){return user?.uid?{name:user.displayName||user.email?.split("@")[0]||"Vault owner",email:user.email||user.uid,id:user.uid,photoURL:user.photoURL||null}:null;},
    accept(user){const profile=this.profile(user||firebase.auth().currentUser);if(!profile)return {success:false,message:"Sign-in did not finish. Please retry."};this._currentUser=profile;return {success:true,user:profile};},
    async init() {
        if(this.native()){document.getElementById('local-auth-option')?.setAttribute('hidden','');}
        if(!this.native() && localStorage.getItem('dv_local_mode')==='1'){
            this._finish({name:'On this device',email:'local@dailyvault.invalid',id:'local',local:true});
            return;
        }
        const status=document.getElementById('auth-status');
        if(status)status.textContent=this.native()?'Connecting to sign-in…':'Connecting to cloud sign-in. You can use local mode now.';
        const enable=(available)=>{
            document.querySelectorAll('[data-cloud-action]').forEach(x=>x.disabled=!available);
            if(status)status.textContent=available?(this.native()?'':'Sign in or use DailyVault locally.'):(this.native()?'Sign-in unavailable. Check your connection and reopen the app.':'Cloud sign-in is unavailable. Use local mode or reload to retry.');
        };
        try {
            if(!await window.DVCloud.ready()){enable(false);this._finish(null);return;}
            enable(true);
            const timer=setTimeout(()=>{if(!this._authReady){if(status)status.textContent=this.native()?'Sign-in is taking longer than expected. Please retry.':'Cloud sign-in is taking longer than expected. You can use local mode.';this._finish(null);}},6000);
            firebase.auth().onAuthStateChanged(user=>{
                clearTimeout(timer);
                if(!user){this._currentUser=null;this._finish(null);return;}
                const profile=this.profile(user);
                // When the first auth result arrives late, render on the next explicit sign-in/reload, not over an active form.
                if(this._authReady){if(!this._currentUser&&!window.App?._authBusy&&!document.activeElement?.matches?.('input,textarea')){this._currentUser=profile;window.App?.enterVault?.(profile);}return;}
                this._currentUser=profile;
                this._finish(profile);
            },error=>{clearTimeout(timer);console.warn('Cloud authentication unavailable:',error);enable(false);this._finish(null);});
        }catch(error){console.warn('Cloud startup failed:',error);enable(false);this._finish(null);}
    },

    // Returns a promise that resolves when Firebase auth state is known
    waitForAuth() {
        return new Promise((resolve) => {
            if (this._authReady) {
                resolve(this._currentUser);
            } else {
                this._authReadyCallbacks.push(resolve);
            }
        });
    },

    getCurrentUser() {
        return this._currentUser;
    },

    async login(email, password) {
        if(!window.firebase?.auth)return {success:false,message:this.native()?"Sign-in unavailable. Check your connection and retry.":"Cloud sign-in unavailable. Use local mode or reload."};
        try {
            const result = await firebase.auth().signInWithEmailAndPassword(email, password);
            return this.accept(result?.user);
        } catch (error) {
            return { success: false, message: this._getErrorMessage(error.code) };
        }
    },

    async register(name, email, password) {
        if(!window.firebase?.auth)return {success:false,message:this.native()?"Sign-in unavailable. Check your connection and retry.":"Cloud sign-in unavailable. Use local mode or reload."};
        try {
            const result = await firebase.auth().createUserWithEmailAndPassword(email, password);
            // Set the display name
            await result.user.updateProfile({ displayName: name });
            const accepted=this.accept(result.user);
            if(accepted.success)accepted.user.name=name;
            return accepted;
        } catch (error) {
            return { success: false, message: this._getErrorMessage(error.code) };
        }
    },

    async loginWithGoogle() {
        if(!window.firebase?.auth)return {success:false,message:this.native()?"Sign-in unavailable. Check your connection and retry.":"Cloud sign-in unavailable. Use local mode or reload."};
        try {
            // Check if running on Android/iOS natively via Capacitor
            if (window.Capacitor?.isNativePlatform?.() || window.Capacitor?.isNative) {
                if(!window.FirebaseAuthentication?.signInWithGoogle)throw Error('Native Google sign-in is unavailable in this build.');
                let result;
                try {
                    result = await window.FirebaseAuthentication.signInWithGoogle({skipNativeAuth:true,useCredentialManager:true});
                } catch (e) {
                    // Retry only unsupported/no-provider errors, not a user cancellation.
                    if (!/credential manager|credentialmanager|provider configuration|no credentials|unsupported|not supported|no provider/i.test(String(e?.message||e))) throw e;
                    result = await window.FirebaseAuthentication.signInWithGoogle({skipNativeAuth:true,useCredentialManager:false});
                }
                if (result.credential && result.credential.idToken) {
                    const credential = firebase.auth.GoogleAuthProvider.credential(result.credential.idToken);
                    const signed=await firebase.auth().signInWithCredential(credential);
                    return this.accept(signed?.user);
                } else {
                    return { success: false, message: 'Google Sign-In failed to get credentials.' };
                }
            } else {
                // Standard web fallback for Vercel / Browser
                const provider = new firebase.auth.GoogleAuthProvider();
                provider.setCustomParameters({ prompt: 'select_account' });
                const result = await firebase.auth().signInWithPopup(provider);
                return this.accept(result?.user);
            }
        } catch (error) {
            console.error('Google Auth Error:', error);
            if (error.code === 'auth/popup-closed-by-user' || (error.message && error.message.includes('cancel'))) {
                return { success: false, message: null }; // Silent — user cancelled
            }
            if(this.native()&&/credential manager|credentialmanager|unsupported|not supported|no provider/i.test(error.message||''))return {success:false,message:'Google sign-in is unavailable on this device. Update Google Play Services or sign in by email.'};
            if(this.native()&&/DEVELOPER_ERROR|developer error|10|configuration|server client id/i.test(error.message||''))return {success:false,message:'Google sign-in configuration needs updating. Contact the app administrator.'};
            return { success: false, message: error.code==='auth/unauthorized-domain'?'This web domain is not authorized in Firebase. Contact the project administrator.':(error.message || error.code || 'Google login failed.') };
        }
    },

    async logout() {
        if(this._currentUser?.local){localStorage.removeItem('dv_local_mode');location.reload();return;}
        try {
            window.MemoryVault?.lock();
            await window.HobbiesVault?.stopForSignOut?.();
            window.FirestoreSync?.deactivate?.();
            await window.DVReminders?.clear();
            if(window.Capacitor?.isNativePlatform?.()||window.Capacitor?.isNative){try{await window.FirebaseAuthentication?.signOut();}catch{}}
            await firebase.auth().signOut();
            localStorage.removeItem('dv_active_user');
            this._currentUser = null;
            window.location.reload();
        } catch (error) {
            console.error('Logout error:', error);
            window.location.reload();
        }
    },

    _getErrorMessage(code) {
        const messages = {
            'auth/user-not-found': 'No account found with this email.',
            'auth/wrong-password': 'Incorrect password. Please try again.',
            'auth/invalid-credential': 'Invalid email or password.',
            'auth/email-already-in-use': 'This email is already registered. Try signing in instead.',
            'auth/weak-password': 'Password must be at least 6 characters.',
            'auth/invalid-email': 'Please enter a valid email address.',
            'auth/too-many-requests': 'Too many attempts. Please try again later.',
            'auth/network-request-failed': 'Network error. Please check your connection.',
            'auth/popup-blocked': 'Popup was blocked. Please allow popups for this site.',
            'auth/account-exists-with-different-credential': 'An account already exists with this email using a different sign-in method.',
        };
        return messages[code] || 'Authentication failed. Please try again.';
    }
};
