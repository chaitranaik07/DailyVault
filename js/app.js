// js/app.js
window.App = {
    _notifOpen: false,

    async init() {
        const authContainer=document.getElementById('auth-container');
        const authStatus=document.getElementById('auth-status');
        this.container=document.getElementById('app-container');
        const appLayout=document.querySelector('.app-layout');
        try {
            if(!this.container||!authContainer)throw Error('Missing app markup');
            this.container.style.display='none';
            if(appLayout)appLayout.style.visibility='hidden';
            authContainer.classList.add('hidden');
            window.UI.init();
            window.Auth.init();
            const user=await window.Auth.waitForAuth();
            if(!user){authContainer.classList.remove('hidden');return;}
            this.enterVault(user);
        }catch(error){
            console.error('DailyVault startup error:',error);
            authContainer?.classList.remove('hidden');
            if(authStatus)authStatus.textContent='DailyVault could not finish loading. Reload to retry. Your data has not been cleared.';
        }finally{document.getElementById('dv-startup')?.classList.add('hidden');}
    },
    enterVault(user){
        if(!user||this._entered===user.id)return;
        const authContainer=document.getElementById('auth-container'),appLayout=document.querySelector('.app-layout');
        if(!user.local){try{window.FirestoreSync.init(user.id);}catch{}}
        this._entered=user.id;
            this.sidebar=document.getElementById('sidebar');
            this.overlay=document.getElementById('sidebar-overlay');
            this.headerTitle=document.getElementById('header-title');
            this.navItems=document.querySelectorAll('.nav-item[data-target]');
            this.notifPanel=document.getElementById('notif-panel');
            if(user.local)document.querySelectorAll('[data-target="circle"]').forEach(el=>el.classList.add('hidden'));
            this.renderUserProfile();
            document.addEventListener('click',e=>{
                if(this._notifOpen&&!document.getElementById('bell-btn').contains(e.target)&&!this.notifPanel.contains(e.target))this.closeNotifications();
            });
            this._updateBellState();
            this._startRealtimeReminders();
            const candidate=window.location.hash.replace('#','');
            const initialView=['dashboard','shopping','notes','tasks','links','documents','memory','trash','about','circle','settings','profile','privacy','hobbies','expenses','activity-history'].includes(candidate)&&!(user.local&&candidate==='circle')?candidate:'dashboard';
            this.container.style.display='';
            this.navigate(initialView);
            window.DVAppLock?.start();
            if(appLayout)appLayout.style.visibility='';
            authContainer.classList.add('hidden');
            window.addEventListener?.('popstate',()=>{if(window.DVAppLock?.locked)return;const view=location.hash.slice(1)||'dashboard';if(view!==AppState.get().currentView){this._viewStack=[];this.navigate(view,null,true);}});
        document.body?.classList.add('dv-signed-in');
        window.DVUI?.updateNav(AppState.get().currentView);
        if(!user.local){
            const sync=()=>{if(Auth.getCurrentUser()?.id===user.id)window.FirestoreSync?.syncFromCloud();};
            window.addEventListener?.('online',sync);
            document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
            // Yield to render the dashboard before requesting cloud data.
            setTimeout(()=>{if(Auth.getCurrentUser()?.id!==user.id)return;sync();try{
                firebase.firestore().collection('users').doc(user.id).set({email:user.email.toLowerCase(),name:user.name,photoURL:user.photoURL,lastLogin:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(()=>{});
                window.CircleSync?.init();window.SharedShopping?.init();
            }catch{}},0);
        }
        window.DVQuick?.consumeNative?.();
    },
    refreshCloudView(){
        if(window.DVAppLock?.locked||!this.container||!['dashboard','notes','links','shopping','tasks'].includes(AppState.get().currentView))return;
        if(UI.modalContainer&&!UI.modalContainer.classList.contains('hidden'))return;
        if(document.activeElement?.matches?.('input,textarea,[contenteditable=true]'))return;
        const scroll=this.container.scrollTop;this.renderCurrentView();this.container.scrollTop=scroll;
    },

    handleForgotPassword() {
        UI.showModal('<div class="modal-header"><h3>Reset password</h3><button class="modal-close" onclick="UI.closeModal()" aria-label="Close">×</button></div><p class="dv-subtle">Enter the email linked to your account. We will send a password reset link.</p><form id="dv-reset-form"><label>Email address<input id="dv-reset-email" type="email" class="glass-input" required autocomplete="email"></label><p id="dv-reset-status" role="status" class="dv-subtle"></p><div class="dv-dialog-actions"><button type="button" class="glass-btn" onclick="UI.closeModal()">Cancel</button><button class="btn-primary" type="submit">Send reset link</button></div></form>');
        const form=document.getElementById('dv-reset-form'),email=document.getElementById('dv-reset-email'),status=document.getElementById('dv-reset-status');
        email.value=document.getElementById('auth-email-login')?.value||'';
        form.onsubmit=async e=>{e.preventDefault();const btn=form.querySelector('[type=submit]');btn.disabled=true;status.textContent='Sending…';try{if(!window.firebase?.auth)throw Error('Offline');await firebase.auth().sendPasswordResetEmail(email.value.trim());status.textContent='If this email is registered, a reset link will arrive in your inbox.';btn.textContent='Sent';}catch(err){status.textContent='Could not send the link. Check your connection and email, then retry.';btn.disabled=false;}};
    },

    switchAuthTab(tab) {
        const login=tab==='login';
        document.getElementById('auth-form-login').classList.toggle('hidden',!login);
        document.getElementById('auth-form-register').classList.toggle('hidden',login);
        document.getElementById('auth-switch-login').classList.toggle('hidden',!login);
        document.getElementById('auth-switch-register').classList.toggle('hidden',login);
        document.getElementById('auth-heading').textContent=login?'Welcome back':'Create your account';
        document.getElementById('auth-subtitle').textContent=login?'Sign in to manage your vault.':'Organize your everyday life with DailyVault.';
    },
    togglePassword(id,btn){const input=document.getElementById(id);input.type=input.type==='password'?'text':'password';btn.setAttribute('aria-label',input.type==='password'?'Show password':'Hide password');},

    async handleLogin() {
        if(this._authBusy)return;
        const email = document.getElementById('auth-email-login').value.trim();
        const pass = document.getElementById('auth-password-login').value;
        if (!email || !pass) return window.UI.showToast('Please enter email and password');

        const btn = document.querySelector('#auth-form-login .btn-primary');
        const originalText = btn.textContent;
        btn.textContent = 'Signing in...';
        btn.disabled = true;

        this._authBusy=true;
        const result = await window.Auth.login(email, pass);
        this._authBusy=false;
        if (result.success) {
            this.enterVault(result.user);
        } else {
            window.UI.showToast(result.message);
            btn.textContent = originalText;
            btn.disabled = false;
        }
    },

    async handleRegister() {
        if(this._authBusy)return;
        const name = document.getElementById('auth-name-register').value.trim();
        const email = document.getElementById('auth-email-register').value.trim();
        const pass = document.getElementById('auth-password-register').value;
        if (!name || !email || !pass) return window.UI.showToast('Please fill all fields');
        if (pass.length < 6) return window.UI.showToast('Password must be at least 6 characters');

        const btn = document.querySelector('#auth-form-register .btn-primary');
        const originalText = btn.textContent;
        btn.textContent = 'Creating account...';
        btn.disabled = true;

        this._authBusy=true;
        const result = await window.Auth.register(name, email, pass);
        this._authBusy=false;
        if (result.success) {
            this.enterVault(result.user);
        } else {
            window.UI.showToast(result.message);
            btn.textContent = originalText;
            btn.disabled = false;
        }
    },

    async handleGoogleLogin() {
        if(this._authBusy)return;
        const btn = document.querySelector('.btn-google');
        const originalHtml = btn.innerHTML;
        btn.innerHTML = 'Connecting to Google...';
        btn.disabled = true;

        this._authBusy=true;
        const result = await window.Auth.loginWithGoogle();
        this._authBusy=false;
        if (result.success) {
            this.enterVault(result.user);
        } else {
            if (result.message) window.UI.showToast(result.message);
            btn.innerHTML = originalHtml;
            btn.disabled = false;
        }
    },

    renderUserProfile() {
        const user = window.Auth.getCurrentUser();
        if (!user) return;
        
        const profileHtml='<div class="dv-profile-footer"><button class="dv-profile-button" onclick="App.navigate(&quot;profile&quot;)">'+DVProfile.avatar(user)+'<span class="dv-profile-copy"><strong>'+DV.e(user.name)+'</strong><small>Vault Owner</small></span></button><button class="dv-icon-button" aria-label="Sign out" onclick="App.closeSidebar();DVProfile.signout()">'+DVUI.icon('logout')+'</button></div>';
        let root=document.getElementById('sidebar-user-profile');if(!root){root=document.createElement('div');root.id='sidebar-user-profile';document.getElementById('sidebar').append(root);}root.innerHTML=profileHtml;
    },

    // ── Sidebar ──────────────────────────────────────
    openSidebar() {
        this.sidebar.classList.add('open');
        this.overlay.classList.add('open');
    },

    closeSidebar() {
        this.sidebar.classList.remove('open');
        this.overlay.classList.remove('open');
    },

    // ── Navigation ───────────────────────────────────
    _viewStack: [],
    back() {
        if(window.DVAppLock?.locked)return true;
        if(UI.modalContainer&&!UI.modalContainer.classList.contains('hidden')){UI.closeModal();return true;}
        if(this._notifOpen){this.closeNotifications();return true;}
        if(this.sidebar?.classList.contains('open')){this.closeSidebar();return true;}
        const state=AppState.get();
        if(state.currentView==='documents'&&DocumentsVault.currentFolderId){DocumentsVault.goBack();return true;}
        if(state.currentView==='tasks'&&TasksVault.currentCategory){TasksVault.goBackToCategories();return true;}
        if(this._viewStack.length){const previous=this._viewStack.pop();this.navigate(previous.view,previous.param,true);if(previous.view==='documents'&&previous.folder){DocumentsVault.currentFolderId=previous.folder;this.renderCurrentView();}if(previous.view==='tasks'&&previous.category){TasksVault.currentCategory=previous.category;this.renderCurrentView();}return true;}
        if(state.currentView==='activity-history'){this.navigate('hobbies',null,true);return true;}
        if(state.currentView!=='dashboard'){this.navigate('dashboard',null,true);return true;}
        return false;
    },
    handleSystemBack(){return this.back();},
    navigate(view, param = null, isBack = false) {
        if (view === 'activity-history') view = 'hobbies';
        if(window.DVAppLock?.locked)return;
        this.closeSidebar();this.closeNotifications();
        const allowed=['dashboard','shopping','notes','tasks','links','documents','memory','trash','about','circle','settings','profile','privacy','hobbies','expenses','activity-history'];
        if(!allowed.includes(view))view='dashboard';
        if(view==='circle'&&Auth.getCurrentUser()?.local){UI.showToast('Sign in to use My Circle');return;}
        const previous=AppState.get();
        if(!isBack&&this._navigated&&(previous.currentView!==view||previous.viewParam!==param)){
            this._viewStack.push({view:previous.currentView,param:previous.viewParam||null,folder:previous.currentView==='documents'?DocumentsVault.currentFolderId:null,category:previous.currentView==='tasks'?TasksVault.currentCategory:null});
            if(this._viewStack.length>50)this._viewStack.shift();
        }
        this._navigated=true;
        if(view!=='memory')window.MemoryVault?.lock();
        if(view==='documents'&&previous.currentView!=='documents')DocumentsVault.currentFolderId=null;
        if(view==='tasks'&&previous.currentView!=='tasks')TasksVault.currentCategory=null;
        if(location.hash!=='#'+view){if(isBack)history.replaceState(null,'','#'+view);else history.pushState(null,'','#'+view);}
        AppState.set({currentView:view,searchQuery:'',viewParam:param});
        this.navItems.forEach(btn=>{const active=btn.dataset.target===view;btn.classList.toggle('active',active);if(active)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');});
        window.DVUI?.updateNav(view);
        const titles={dashboard:'Dashboard',shopping:'Shopping',notes:'Notes',tasks:'Reminders',links:'Links',memory:'Secure Memory',documents:'Documents',settings:'Settings',trash:'Trash',about:'About App',circle:'My Circle',profile:'Profile',privacy:'Privacy Policy',hobbies:'My Routine',expenses:'My Expenses','activity-history':'Activity History'};
        if(this.headerTitle)this.headerTitle.innerHTML=(view==='dashboard'?'':'<button class="dv-icon-button dv-back-button" onclick="App.back()" aria-label="Back">'+DVUI.icon('left',21)+'</button>')+'<span class="dv-header-label">'+titles[view]+'</span>';
        this.renderCurrentView();
    },

    renderCurrentView() {
        const view = AppState.get().currentView;
        
        // Save search input focus state before re-rendering
        const searchInput = document.getElementById('vault-search-input');
        const hadFocus = searchInput && document.activeElement === searchInput;
        const selStart = hadFocus ? searchInput.selectionStart : null;
        const selEnd = hadFocus ? searchInput.selectionEnd : null;

        this.container.innerHTML = '';
        this.container.scrollTop = 0;

        switch (view) {
            case 'dashboard': window.DashboardVault.render(this.container); break;
            case 'hobbies': window.HobbiesVault.render(this.container); break;
            case 'activity-history': window.HobbiesVault.renderHistory(this.container); break;
            case 'expenses': window.ExpensesVault.render(this.container); break;
            case 'shopping':  window.ShoppingVault.render(this.container);  break;
            case 'notes':     window.NotesVault.render(this.container);     break;
            case 'tasks':     window.TasksVault.render(this.container);     break;
            case 'documents': window.DocumentsVault.render(this.container); break;
            case 'links':     window.LinksVault.render(this.container);     break;
            case 'memory':    window.MemoryVault.render(this.container);    break;
            case 'trash':     window.TrashVault.render(this.container);     break;
            case 'settings': window.DVSettings.render(this.container); break;
            case 'profile': window.DVProfile.render(this.container); break;
            case 'privacy': window.DVPrivacy.render(this.container); break;
            case 'about':     window.AboutVault.render(this.container);     break;
            case 'circle':    window.CircleVault.render(this.container);    break;
            default:
                this.container.innerHTML = `<div style="padding:40px;text-align:center;color:var(--text-secondary)">Not found</div>`;
        }

        // Restore focus to prevent mobile keyboard from dropping
        if (hadFocus) {
            const newSearchInput = document.getElementById('vault-search-input');
            if (newSearchInput) {
                newSearchInput.focus();
                try { newSearchInput.setSelectionRange(selStart, selEnd); } catch(e) {}
            }
        }
    },

    // ── Theme ────────────────────────────────────────
    toggleTheme() {
        const isLight = document.documentElement.classList.toggle('light-mode');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
        const btn = document.getElementById('theme-toggle-btn');
        window.DVUI?.themeIcon();
    },

    // ── Notifications / Reminders ─────────────────────
    toggleNotifications() {
        this._notifOpen ? this.closeNotifications() : this.openNotifications();
    },

    openNotifications() {
        this._notifOpen = true;document.getElementById('bell-btn')?.setAttribute('aria-expanded','true');
        this.notifPanel.style.display = 'block';
        this._renderNotifList();
        if(DV.plugin()) DVReminders.refresh();
    },

    closeNotifications() {
        this._notifOpen = false;document.getElementById('bell-btn')?.setAttribute('aria-expanded','false');
        if (this.notifPanel) this.notifPanel.style.display = 'none';
    },

    requestNotifPermission() {
        if(DV.plugin())return DVReminders.toggle();
        if (!('Notification' in window)) {
            window.UI.showToast('Your browser does not support notifications');
            return;
        }

        const isAppEnabled = localStorage.getItem('app_notifs') === 'true';

        if (isAppEnabled) {
            localStorage.setItem('app_notifs', 'false');
        } else {
            localStorage.setItem('app_notifs', 'true');
            
            if (Notification.permission === 'default') {
                Notification.requestPermission().then(() => {
                    this._startRealtimeReminders();
                    this._renderNotifList();
                    this._updateBellState();
                });
                return; // Wait for promise to resolve before updating state
            } else {
                this._startRealtimeReminders();
            }
        }
        
        this._updateBellState();
    },

    _updateBellState() {
        const dot    = document.getElementById('bell-dot');
        const btn    = document.getElementById('notif-enable-btn');
        const isAppEnabled = DV.plugin()?DVReminders.enabled:(localStorage.getItem('app_notifs') === 'true'&&window.Notification?.permission==='granted');

        if (dot) dot.style.display = isAppEnabled ? 'block' : 'none';
        
        if (btn) {
            btn.onclick = () => App.requestNotifPermission();
            btn.style.cursor = 'pointer';

            if (isAppEnabled) {
                btn.textContent = 'Enabled ✓';
                btn.style.color = '#30d158';
                btn.style.background = 'rgba(48,209,88,0.12)';
            } else {
                btn.textContent = 'Enable';
                btn.style.color = 'var(--accent-purple)';
                btn.style.background = 'rgba(181,128,255,0.15)';
            }
        }
    },

    _renderNotifList() {
        const list=document.getElementById('notif-list');if(!list)return;
        const precision=DV.plugin()&&DVReminders.enabled&&!DVReminders.exact;
        list.innerHTML='';
        if(precision){const btn=document.createElement('button');btn.className='dv-text-action';btn.textContent='Allow precise reminders';btn.onclick=()=>DV.plugin().openAlarmSettings();list.append(btn);}
        const upcoming=DVReminders.items(VaultStorage.get('tasks')).sort((a,b)=>a.when-b.when).slice(0,20);
        const cap=document.createElement('p');cap.className='dv-subtle';cap.style.margin='0 0 3px';cap.textContent='Upcoming';list.append(cap);
        if(!upcoming.length){const empty=document.createElement('div');empty.className='dv-empty';empty.innerHTML=DVUI.icon('bell',34)+'<p style="margin-top:8px">No upcoming reminders</p><small>Add a reminder with a future date.</small>';list.append(empty);return;}
        for(const item of upcoming){
            const date=new Date(item.when),now=new Date(),tomorrow=new Date();tomorrow.setDate(now.getDate()+1);
            const label=date.toDateString()===now.toDateString()?'Today':date.toDateString()===tomorrow.toDateString()?'Tomorrow':date.toLocaleDateString(undefined,{month:'short',day:'numeric'});
            const r=document.createElement('div');r.className='dv-reminder-row';r.innerHTML=DVUI.icon('calendar',20)+'<div class="dv-reminder-info"><strong></strong><small></small></div><button class="dv-icon-button" aria-label="Open reminder">'+DVUI.icon('right',18)+'</button>';
            r.querySelector('strong').textContent=item.title;r.querySelector('small').textContent=label+' · '+date.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
            r.querySelector('button').onclick=()=>{const task=VaultStorage.get('tasks').find(t=>String(t.id)===item.id);if(task){this.navigate('tasks');TasksVault.currentCategory=task.category||'general';this.renderCurrentView();TasksVault.editItem(task.id);}};
            list.append(r);
        }
    },

    _sendReminder(taskId) {
        if(DV.plugin())return DVReminders.send(taskId);
        const task = VaultStorage.get('tasks').find(t => t.id === taskId);
        if (!task) return;
        const isAppEnabled = localStorage.getItem('app_notifs') === 'true';
        if (typeof Notification!=='undefined'&&Notification.permission === 'granted' && isAppEnabled) {
            new Notification('DailyVault Reminder 🔔', {
                body: `Task due: "${task.title}" on ${task.dueDate}`,
                icon: '/favicon.ico'
            });
            window.UI.showToast('Reminder sent! 🔔');
        } else {
            window.UI.showToast('Please enable notifications first.');
        }
    },

    _startRealtimeReminders() {
        if (this._reminderInterval) clearInterval(this._reminderInterval);
        if(DV.plugin()){DVReminders.refresh();return;}
        
        // Check every 30 seconds to make sure we don't miss the exact minute
        const check=()=>{
            if (typeof Notification==='undefined'||Notification.permission!=='granted'||localStorage.getItem('app_notifs')!=='true')return;
            const now=Date.now(),scope=DV.scope();if(!Auth.getCurrentUser())return;
            const occurrences=[...DVReminders.items(VaultStorage.get('tasks'),now-60001),...(window.HobbiesVault?.reminderItems(now-60001)||[])];
            let sent=DV.readJSON('webReminderDelivery',{});if(!sent||typeof sent!=='object'||Array.isArray(sent))sent={};
            for(const [key,time] of Object.entries(sent))if(time<now-7*86400000)delete sent[key];
            let changed=false;
            for(const x of occurrences){
                for(const [kind,target] of [['early',x.when-180000],['exact',x.when]]){
                    const key=x.id+':'+x.when+':'+kind;
                    if(now<target||now>=target+60000||sent[key])continue;
                    if(kind==='early'&&now>=x.when)continue;
                    try{new Notification(kind==='early'?'DailyVault · Upcoming':'DailyVault · Reminder',{body:x.title,icon:'Assets/icon.png',tag:key});sent[key]=now;changed=true;}catch{if(!document.hidden){UI.showToast((kind==='early'?'Upcoming: ':'Reminder: ')+x.title);sent[key]=now;changed=true;}}
                }
            }
            if(changed&&scope===DV.scope())DV.writeJSON('webReminderDelivery',sent);
        };
        check();this._reminderInterval=setInterval(check,15000);
    }
};

document.addEventListener('DOMContentLoaded', () => window.App.init());
