// Native alarms are persistent across Activity/WebView closure. Never send private vault content.
window.DVReminders={
 enabled:false,exact:false,_queue:Promise.resolve(),_timer:null,
 async refresh(){
  const p=DV.plugin();if(!p||!Auth.getCurrentUser())return;
  try{const s=await p.notificationStatus();this.exact=!!s.exact;this.enabled=!!s.granted&&localStorage.getItem('app_notifs')==='true';App._updateBellState();if(App._notifOpen)App._renderNotifList();await this.sync();}catch(e){console.warn('Native reminder status unavailable',e);}
 },
 async toggle(){
  const p=DV.plugin();if(!p)return;
  try{if(this.enabled){localStorage.setItem('app_notifs','false');this.enabled=false;await this.clear();}
  else{const s=await p.requestNotifications();if(!s.granted){UI.showToast('Allow DailyVault notifications in Android Settings.');await p.openNotificationSettings();return;}localStorage.setItem('app_notifs','true');this.enabled=true;this.exact=!!s.exact;if(!s.exact)UI.showToast('Allow Alarms & reminders for precise delivery.');await this.sync();}App._updateBellState();App._renderNotifList();}catch{UI.showToast('Unable to update notification permission.');}
 },
 items(tasks,now=Date.now()){
  return tasks.filter(t=>!t.completed&&/^\d{4}-\d{2}-\d{2}$/.test(t.dueDate||'')).map(t=>{
   const date=new Date(t.dueDate+'T'+(/^([01]\d|2[0-3]):[0-5]\d$/.test(t.dueTime||'')?t.dueTime:'09:00')+':00');const originalDay=date.getDate(),originalMonth=date.getMonth();
   if(t.recurring==='Monthly'||t.recurring==='Yearly'){
    for(let i=0;i<2400&&date.getTime()<=now;i++){date.setDate(1);if(t.recurring==='Monthly')date.setMonth(date.getMonth()+1);else{date.setFullYear(date.getFullYear()+1);date.setMonth(originalMonth);}const last=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();date.setDate(Math.min(originalDay,last));}
   }
   return {id:String(t.id),when:date.getTime(),title:String(t.title||'Reminder').slice(0,150),recurring:t.recurring||'',day:originalDay,month:originalMonth};
  }).filter(t=>Number.isFinite(t.when)&&t.when>now);
 },
 scheduleDashboardRefresh(upcoming){
  clearTimeout(this._dashboardTimer);const next=upcoming.reduce((a,x)=>Math.min(a,x.when),Infinity);
  if(!Number.isFinite(next))return;
  this._dashboardTimer=setTimeout(()=>{if(AppState.get().currentView!=='dashboard'||document.hidden)return;const y=App.container?.scrollTop||0;App.renderCurrentView();if(App.container)App.container.scrollTop=y;if(App._notifOpen)App._renderNotifList();},Math.min(2147483647,Math.max(25,next-Date.now()+50)));
 },
 changed(){if(!DV.plugin())return;clearTimeout(this._timer);this._timer=setTimeout(()=>this.sync(),100);},
 sync(){this._queue=this._queue.catch(()=>{}).then(async()=>{const p=DV.plugin();if(!p)return;const items=this.enabled&&Auth.getCurrentUser()?[...this.items(VaultStorage.get('tasks')),...(window.HobbiesVault?.reminderItems?.()||[])]:[];await p.replaceReminders({items});}).catch(e=>console.warn('Reminder scheduling failed',e));return this._queue;},
 async clear(){clearTimeout(this._timer);this.enabled=false;return this.sync();},
 async send(id){if(!this.enabled)return UI.showToast('Enable notifications first.');const task=VaultStorage.get('tasks').find(t=>t.id===id);if(!task)return;try{await DV.plugin().notifyNow({title:String(task.title||'Reminder')});UI.showToast('Reminder sent');}catch{UI.showToast('Unable to send reminder');}}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Auth.getCurrentUser()){if(window.DV?.plugin())DVReminders.refresh();if(AppState.get().currentView==='dashboard'&&!window.DVAppLock?.locked&&App.navItems){const y=App.container.scrollTop;App.renderCurrentView();App.container.scrollTop=y;}}});
