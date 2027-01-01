(function(){
const paths={
 scan:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/>',
 camera:'<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
 eyeOff:'<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9 5.5a10 10 0 0 1 3-.5c6 0 10 7 10 7a16 16 0 0 1-3 3.7M6.2 6.2C3.4 8.3 2 12 2 12s4 7 10 7a10 10 0 0 0 4-.9"/>',

 file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h6"/>',
 grip:'<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',
 moreVertical:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
 chart:'<path d="M4 20h16M6 16v-5m6 5V5m6 11V8"/>',
 sunrise:'<path d="M3 18h18M5 22h14M7 14a5 5 0 0 1 10 0M12 2v5M3 10l3 2m15-2-3 2M9 5l3-3 3 3"/>',
 gym:'<path d="M6 8v8M18 8v8M3 10v4m18-4v4M6 12h12M9 6v12m6-12v12"/>',
 meal:'<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h2a3 3 0 0 1 0 6h-2M8 3v2m4-2v2"/>',
 book:'<path d="M3 4h7a3 3 0 0 1 3 3v14c-1-2-3-3-5-3H3zm10 3a3 3 0 0 1 3-3h5v14h-4c-2 0-3 1-4 3"/>',
 route:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h9a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h4"/>',
 flame:'<path d="M12 2c3 5 7 8 7 13a7 7 0 1 1-14 0c0-3 2-6 4-8 0 3 2 4 3 4 2-3 1-6 0-9z"/>',
 keyboard:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h.01M10 9h.01M14 9h.01M17 9h.01M7 12h.01M10 12h.01M14 12h.01M17 12h.01M8 16h8"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 edit:'<path d="m14 5 5 5M4 20l4-1 12-12-4-4L4 15z"/>',
 routine:'<rect x="3" y="5" width="17" height="16" rx="2"/><path d="M7 3v4M16 3v4M3 10h17"/><circle cx="16.5" cy="16.5" r="4.5" fill="var(--bg-card)"/><path d="M16.5 14v3l2 1"/>',
 walk:'<circle cx="12" cy="4" r="2"/><path d="m8 21 2-7 3 3 1 4m-4-7-1-5 4-2 3 4 4 1M9 9l-4 4m8-6 1 6"/>',
 palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-4c-1-1 0-3 2-3h2a3 3 0 0 0 3-3c0-5-4-8-9-8z"/><path d="M7 10h.01M10 6h.01M15 6h.01M18 10h.01"/>',
 wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-6a3 3 0 0 0 0 6h6M16 13h.01"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
 notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4M3 7h2M3 12h2M3 17h2"/>',
 bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10M10 21h4"/>',
 shopping:'<path d="M3 3h2l2.2 12h11.5l2.5-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 link:'<path d="m10 13 4-4M8 15l-2 2a4 4 0 1 1-6-6l5-5a4 4 0 0 1 6 0M16 9l2-2a4 4 0 1 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.91)"/>',
 folder:'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 people:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 12 0v2M16 4a4 4 0 0 1 0 8M18 15a5 5 0 0 1 4 5"/>',
 trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="m10 2 4 0 .7 3 2 .9 2.6-1.5 2 2-1.5 2.6.9 2 3 .7v4l-3 .7-.9 2 1.5 2.6-2 2-2.6-1.5-2 .9-.7 3h-4l-.7-3-2-.9-2.6 1.5-2-2 1.5-2.6-.9-2-3-.7v-4l3-.7.9-2-1.5-2.6 2-2 2.6 1.5 2-.9z" transform="translate(1 1) scale(.86)"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 left:'<path d="m14 5-7 7 7 7M7 12h14"/>',
 right:'<path d="m9 6 6 6-6 6"/>',
 moon:'<path d="M20 15.5A8.6 8.6 0 0 1 8.5 4 9 9 0 1 0 20 15.5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 cloud:'<path d="M7 18a5 5 0 0 1-.7-10A6 6 0 0 1 18 9a4.5 4.5 0 1 1 0 9z"/>',
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
 storage:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 14h18M7 17h.01M10 17h.01"/>',
 shield:'<path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>',
 fingerprint:'<path d="M5 11a7 7 0 0 1 14 0c0 4-1 7-3 10M8 11a4 4 0 0 1 8 0c0 4-1 7-3 10M11 11a1 1 0 0 1 2 0c0 4-1 6-3 9M5 15c0 2-1 4-2 5M19 5a10 10 0 0 0-14 0"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M10 12h11m-4-4 4 4-4 4"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 external:'<path d="M13 5h6v6M19 5l-8 8M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>',
 linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7h.01M12 17v-7M12 12c0-3 5-3 5 0v5"/>',
 chat:'<path d="M21 4H3v13h4l-2 4 7-4h9z"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>'
};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.info}</svg>`;
window.DVUI={icon,segmented(options,current,handler){return '<div class="dv-segments" role="tablist">'+options.map((v,i)=>`<button type="button" role="tab" class="dv-segment" aria-selected="${v===current}" onclick="${handler}(${i})">${DV.e(v)}</button>`).join('')+'</div>';},
 setup(){
  const nav=document.getElementById('bottom-nav');if(nav)nav.innerHTML='<div class="dv-nav-indicator" aria-hidden="true"></div>'+[['dashboard','Home','home'],['notes','Notes','notes'],['tasks','Reminders','bell'],['shopping','Shopping','shopping'],['links','Links','link']].map(([id,label,ic])=>`<button class="nav-item" data-target="${id}" onclick="App.navigate('${id}')" aria-label="${label}">${icon(ic,22)}<span class="nav-label">${label}</span></button>`).join('');
  if(nav){this.bindNavDrag(nav);const update=()=>this.updateNav(AppState.get().currentView);window.addEventListener('resize',update);if(window.ResizeObserver)new ResizeObserver(update).observe(nav);}
  const sidebar=document.querySelector('.sidebar-nav');if(sidebar){const groups=[['Personal vault',['dashboard','memory','documents','circle']],['Lifestyle & finance',['hobbies','expenses']],['General',['trash','settings','about']]];const buttons=new Map([...sidebar.querySelectorAll('.nav-item')].map(b=>[b.dataset.target,b]));sidebar.replaceChildren();for(const [title,ids] of groups){const h=document.createElement('div');h.className='dv-nav-group';h.textContent=title;sidebar.append(h);for(const id of ids){let b=buttons.get(id);if(!b){b=document.createElement('button');b.className='nav-item';b.dataset.target=id;b.innerHTML='<span class="nav-icon"></span><span class="nav-label">'+(id==='hobbies'?'My Routine':'My Expenses')+'</span>';b.onclick=()=>App.navigate(id);}sidebar.append(b);}}{const h=document.createElement('div');h.className='dv-nav-group dv-desktop-nav';h.textContent='Quick access';sidebar.append(h);for(const id of ['notes','tasks','shopping','links']){const b=buttons.get(id);b.classList.add('dv-desktop-nav');sidebar.append(b);}}}
  const icons={hobbies:'routine',expenses:'wallet',dashboard:'home',memory:'lock',circle:'people',links:'link',shopping:'shopping',notes:'notes',tasks:'bell',documents:'folder',trash:'trash',settings:'gear',about:'info'};
  document.querySelectorAll('#sidebar .nav-item').forEach(b=>{const i=b.querySelector('.nav-icon');if(i)i.innerHTML=icon(icons[b.dataset.target]);});
  document.querySelectorAll('[data-auth-icon]').forEach(el=>el.innerHTML=icon(el.dataset.authIcon,19));
  this.themeIcon();
 },
 bindNavDrag(nav){
  let gesture=null,ignoreClick=0;const pill=nav.querySelector('.dv-nav-indicator'),items=[...nav.querySelectorAll('.nav-item')];
  const bounds=()=>nav.getBoundingClientRect();
  const nearest=x=>items.reduce((a,b)=>Math.abs(b.offsetLeft+b.offsetWidth/2-x)<Math.abs(a.offsetLeft+a.offsetWidth/2-x)?b:a,items[0]);
  const preview=x=>{const left=items[0].offsetLeft,right=items.at(-1).offsetLeft+items.at(-1).offsetWidth;const w=nearest(x).offsetWidth;const pos=Math.max(left,Math.min(right-w,x-w/2));pill.style.width=w+'px';pill.style.transform='translateX('+pos+'px)';pill.style.opacity='1';items.forEach(b=>b.classList.toggle('dv-nav-preview',b===nearest(x)));};
  nav.addEventListener('pointerdown',e=>{const item=e.target.closest('.nav-item');if(!item||e.button!==0||gesture)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};});
  nav.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.drag){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}if(Math.abs(dx)<6)return;gesture.drag=true;nav.setPointerCapture?.(e.pointerId);nav.classList.add('dv-nav-dragging');}e.preventDefault();preview(e.clientX-bounds().left);});
  const finish=(e,commit)=>{if(!gesture||gesture.id!==e.pointerId)return;const dragging=gesture.drag;gesture=null;nav.classList.remove('dv-nav-dragging');items.forEach(b=>b.classList.remove('dv-nav-preview'));if(dragging){ignoreClick=Date.now()+400;if(commit){const b=nearest(e.clientX-bounds().left);App.navigate(b.dataset.target);}this.updateNav(AppState.get().currentView);}if(nav.hasPointerCapture?.(e.pointerId))nav.releasePointerCapture(e.pointerId);};
  nav.addEventListener('pointerup',e=>finish(e,true));nav.addEventListener('pointercancel',e=>finish(e,false));nav.addEventListener('lostpointercapture',e=>finish(e,false));nav.addEventListener('click',e=>{if(Date.now()<ignoreClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();}},true);
 },
 updateNav(view){const nav=document.getElementById('bottom-nav'),pill=nav?.querySelector('.dv-nav-indicator'),active=nav?.querySelector('.nav-item[data-target="'+view+'"]');if(!pill||nav.classList.contains('dv-nav-dragging'))return;if(!active||!active.offsetWidth){pill.style.opacity='0';return;}pill.style.width=active.offsetWidth+'px';pill.style.transform='translateX('+active.offsetLeft+'px)';pill.style.opacity='1';},
 themeIcon(){try{DV.plugin()?.setWidgetTheme?.({dark:!document.documentElement.classList.contains('light-mode')}).catch(()=>{});}catch{}const b=document.getElementById('theme-toggle-btn');if(b){const light=document.documentElement.classList.contains('light-mode');b.innerHTML=icon(light?'moon':'sun',22);b.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');}}
};
const row=(label,ic,action,detail='')=>`<button class="dv-setting-row" onclick="${action}"><span class="dv-leading">${icon(ic)}</span><span>${label}</span>${detail?'<span class="dv-detail">'+DV.e(detail)+'</span>':''}<span class="dv-chevron">${icon('right',16)}</span></button>`;
window.DVSettings={
 render(c){
  const native=!!DV.plugin(),notif=native?(DVReminders.enabled?'Enabled':'Disabled'):(localStorage.getItem('app_notifs')==='true'&&window.Notification?.permission==='granted'?'Enabled':'Disabled');
  const group=(title,rows)=>`<section class="dv-settings-group"><h3>${title}</h3><div class="glass-card">${rows.join('')}</div></section>`;
  c.innerHTML=group('Notifications',[row('Reminder notifications','bell','DVSettings.notifications()',notif)])+(!native?'<p class="dv-subtle">Browser reminders work while DailyVault is open and notifications are allowed. Closed-tab or background delivery is not guaranteed.</p>':'')
  +group('Privacy &amp; security',[...(native?[row('App lock','fingerprint','DVAppLock.configure()',DVAppLock.enabled()?'Enabled':'Off')]:[]),row('Secure Memory auto-lock','shield','DVSettings.autoLock()',MemoryVault.timeout()+' min')])
  +group('Data &amp; backup',[row('Cloud sync','cloud','DVSettings.cloud()',Auth.getCurrentUser()?.local?'Offline mode':'View status'),row('Backup &amp; restore','database','DVBackup.open()')]);
 },
 async notifications(){await App.requestNotifPermission();if(AppState.get().currentView==='settings')App.renderCurrentView();},
 autoLock(){UI.showModal('<div class="modal-header"><h3>Secure Memory auto-lock</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Choose how long the vault remains unlocked while inactive.</p><div class="dv-settings-group">'+[2,3,4,5].map(n=>`<button class="dv-setting-row" onclick="DVSettings.setAutoLock(${n})">${n} minutes<span class="dv-detail">${MemoryVault.timeout()===n?'Selected':''}</span></button>`).join('')+'</div>');},
 setAutoLock(n){DV.writeJSON('memoryTimeout',n);MemoryVault.touch();UI.closeModal();App.renderCurrentView();UI.showToast('Auto-lock updated');},
 cloud(){const u=Auth.getCurrentUser();const s=window.FirestoreSync;let status=u?.local?'Local web mode — no account sync':!navigator.onLine?'Device is offline':s._hydrating?'Syncing in background. You can keep using DailyVault.':s._lastError?'Sync pending or unavailable. Local edits are retained.':s._lastSync?'Last successful sync: '+new Date(s._lastSync).toLocaleString():'Sign-in active; sync status not yet confirmed';UI.showModal(`<div class="modal-header"><h3>Cloud sync</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">${DV.e(status)}</p><div class="glass-card" style="padding:14px"><strong>Synced with Firebase</strong><p class="dv-subtle">Notes, reminders, links and shopping lists.</p><strong>Stored locally</strong><p class="dv-subtle">Documents, Secure Memory, routines, expenses and trash. Use encrypted backups to move these to another device.</p></div>`);},

};
window.DVProfile={
 avatar(u){return u.photoURL&&/^https:\/\//.test(u.photoURL)?'<img src="'+DV.e(u.photoURL)+'" referrerpolicy="no-referrer" alt="Profile">':'<span class="dv-avatar">'+DV.e((u.name||'Vault owner').charAt(0).toUpperCase())+'</span>';},
 render(c){const u=Auth.getCurrentUser();if(!u)return;c.innerHTML=`<div class="glass-card dv-account-card">${this.avatar(u)}<h2>${DV.e(u.name||'Vault owner')}</h2><p>Vault Owner</p>${u.local?'':'<button class="dv-text-action" onclick="DVProfile.edit()">Edit profile</button>'}</div><section class="dv-settings-group"><div class="glass-card">${row('Email address','mail','DVProfile.email()',u.local?'Local web mode':'View')}${row('Account security','shield','DVProfile.security()')}</div></section><button class="dv-setting-row glass-card" onclick="DVProfile.signout()" style="color:#df4b5e;justify-content:center">${icon('logout')} Sign out</button>`;},
 email(){const u=Auth.getCurrentUser();UI.showModal('<div class="modal-header"><h3>Email address</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">'+DV.e(u?.local?'No account linked':u.email)+'</p>');},
 security(){UI.showModal('<div class="modal-header"><h3>Account security</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Your account is managed through its sign-in provider. Use Forgot Password on the sign-in screen for email/password accounts. In the Android app you can separately turn on App lock in Settings.</p><button class="btn-primary dv-wide" onclick="UI.closeModal();App.navigate(\'settings\')">Open Settings</button>');},
 edit(){const u=Auth.getCurrentUser();if(!u||u.local)return;UI.showModal('<div class="modal-header"><h3>Edit profile</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><form id="dv-edit-profile"><label>Display name<input id="dv-profile-name" class="glass-input" maxlength="80" required value="'+DV.e(u.name)+'"></label><button class="btn-primary dv-wide">Save changes</button></form>');document.getElementById('dv-edit-profile').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button'),name=document.getElementById('dv-profile-name').value.trim();if(!name)return;btn.disabled=true;try{const account=firebase.auth().currentUser;if(!account||account.uid!==u.id)throw Error('No account');await account.updateProfile({displayName:name});u.name=name;Auth._currentUser=u;try{await firebase.firestore().collection('users').doc(u.id).set({name},{merge:true});}catch{UI.showToast('Name updated. Circle profile sync pending.');}UI.closeModal();App.renderUserProfile();App.renderCurrentView();UI.showToast('Profile updated');}catch{UI.showToast('Unable to update profile. Try again online.');btn.disabled=false;}};},
 signout(){UI.showModal('<div class="modal-header"><h3>Sign out?</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Your saved data stays associated with your vault. Local documents and secrets are not erased.</p><button class="btn-primary dv-wide" onclick="Auth.logout()">Sign out</button><button class="glass-btn dv-wide" onclick="UI.closeModal()">Cancel</button>');}
};
window.DVAppLock={
 locked:false,busy:false,started:false,
 enabled(){return !!DV.plugin()&&DV.readJSON('appLock',false)===true;},
 protect(){try{const p=DV.plugin();p?.setScreenProtected?.({enabled:this.locked||AppState.get().currentView==='memory'}).catch(()=>{});}catch{}},
 start(){if(this.started)return;this.started=true;if(this.enabled())this.lock();document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.enabled()&&!this.busy)this.lock();});this.protect();},
 lock(){if(!this.enabled())return;this.locked=true;MemoryVault.lock(true);App.closeSidebar();App.closeNotifications();if(!window.DV?.externalActive)UI.closeModal();const overlay=document.getElementById('dv-app-lock');overlay.classList.remove('hidden');document.querySelector('.app-layout')?.setAttribute('inert','');document.getElementById('sidebar')?.setAttribute('inert','');UI.modalContainer?.setAttribute('inert','');document.activeElement?.blur?.();this.protect();},
 async verify(){const plugin=DV.plugin();if(!plugin)return false;this.busy=true;try{return !!(await plugin.authenticateApp()).verified;}catch{UI.showToast('Device verification unavailable or cancelled. Set up a screen lock in Android settings.');return false;}finally{this.busy=false;}},
 async unlock(){if(this.busy||!this.locked)return;const b=document.getElementById('dv-app-unlock');b.disabled=true;try{if(!await this.verify())return;this.locked=false;document.getElementById('dv-app-lock').classList.add('hidden');document.querySelector('.app-layout')?.removeAttribute('inert');document.getElementById('sidebar')?.removeAttribute('inert');UI.modalContainer?.removeAttribute('inert');this.protect();DVQuick.consumeNative();if(AppState.get().currentView==='hobbies')HobbiesVault.refresh();}finally{b.disabled=false;}},
 configure(){if(!DV.plugin())return UI.showToast('App lock is available in the Android app.');UI.showModal('<div class="modal-header"><h3>App lock</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Use your Android fingerprint or screen lock when returning to DailyVault. You must verify your identity to change this setting.</p><button class="btn-primary dv-wide" onclick="DVAppLock.change()">'+(this.enabled()?'Turn off app lock':'Enable app lock')+'</button>');},
 async change(){if(this.busy)return;const enabled=this.enabled();if(await this.verify()){DV.writeJSON('appLock',!enabled);UI.closeModal();App.renderCurrentView();UI.showToast(enabled?'App lock disabled':'App lock enabled');}}
};
AboutVault.render=function(c){c.innerHTML=`<section class="dv-about-page"><div class="dv-about-hero"><img src="Assets/icon.png" alt="DailyVault"><h2>DailyVault</h2><p class="dv-subtle">Version 1.0 · Your personal digital vault</p></div><p class="dv-about-description">DailyVault is your personal digital organizer, designed to simplify everyday life. Manage reminders, notes, documents, shopping lists and private information in one convenient place.</p><div class="dv-about-links">${DV.plugin()?'':`<a class="dv-about-link" href="https://www.linkedin.com/in/chaitra-n0721/" target="_blank" rel="noopener noreferrer">${icon('linkedin')} LinkedIn — Chaitra Naik</a>`}<a class="dv-about-link" href="https://github.com/chaitranaik07/DailyVault" target="_blank" rel="noopener noreferrer">${icon('external')} DailyVault — GitHub Repository</a><div class="dv-about-pair"><button class="dv-about-link" onclick="AboutVault.openFeedbackModal(event)">${icon('chat')} Feedback</button><button class="dv-about-link" onclick="App.navigate('privacy')">${icon('lock')} Privacy Policy</button></div></div><div class="dv-about-footer"><strong>Designed &amp; developed by ${DV.plugin()?'Chaitra':'Chaitra Naik'}</strong><br>© 2026 DailyVault. All rights reserved.</div></section>`;};
const originalInit=App.init.bind(App);
App.init=async function(){DVUI.setup();await originalInit();if(Auth.getCurrentUser()&&this.navItems){document.body.classList.add('dv-signed-in');DVAppLock.start();}};
const originalRender=App.renderCurrentView.bind(App);
App.renderCurrentView=function(){originalRender();DVAppLock.protect();};
})();
