(function(){
const options=[
 {id:'tasks',title:'Reminder',icon:'✓',form:true},
 {id:'notes',title:'Note',icon:'✎',form:true},
 {id:'links',title:'Link',icon:'↗',form:true},
 {id:'shopping',title:'Shopping item',icon:'🛒',form:true},
 {id:'documents',title:'Document',icon:'📄',form:true},
 {id:'dashboard',title:'Dashboard',icon:'⌂'},
 {id:'memory',title:'Secure Memory',icon:'🔒'},
 {id:'circle',title:'My Circle',icon:'◎'},
 {id:'hobbies',title:'My Routine',icon:'◉'},
 {id:'expenses',title:'My Expenses',icon:'₹'}

];
window.DVQuick={
 options,
 get(){const ids=DV.readJSON('dashboardWidgets',['tasks','notes','shopping','links']);return Array.isArray(ids)?ids.filter(id=>options.some(o=>o.id===id)&&!(id==='circle'&&window.Auth?.getCurrentUser()?.local)):['tasks','notes','shopping','links'];},
 open(id){const item=options.find(x=>x.id===id);if(id==='backup')return DVBackup.open();if(!item)return;if(id==='circle'&&window.Auth?.getCurrentUser()?.local)return UI.showToast('Sign in to use My Circle');if(item.form){if(id==='documents')DocumentsVault.currentFolderId=null;if(id==='tasks')TasksVault.currentCategory=null;UI.openForm(id);}else App.navigate(id);},
 capture(){UI.showActionMenu('Quick capture',options.filter(o=>o.form).map(o=>({label:o.title,icon:o.icon,action:()=>this.open(o.id)})));},
 settings(){UI.showModal('<div class="modal-header"><h3>Dashboard shortcuts</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Choose what appears on your dashboard.</p><div id="dv-widget-options"></div><button class="btn-primary dv-wide" id="dv-widget-save">Save shortcuts</button>');const wrap=document.getElementById('dv-widget-options');options.filter(o=>o.id!=='dashboard'&&!(o.id==='circle'&&window.Auth?.getCurrentUser()?.local)).forEach(o=>{const row=document.createElement('label');row.className='dv-check';row.innerHTML='<input type="checkbox" '+(this.get().includes(o.id)?'checked':'')+' value="'+o.id+'"> '+o.icon+' '+o.title;wrap.append(row);});document.getElementById('dv-widget-save').onclick=()=>{DV.writeJSON('dashboardWidgets',[...wrap.querySelectorAll('input:checked')].map(x=>x.value));UI.closeModal();App.renderCurrentView();};},
 async nativeWidget(style){if(!style&&DV.plugin())return UI.showActionMenu('Choose a widget',[{label:'Quick Shortcuts',action:()=>this.nativeWidget('grid')},{label:'Quick Actions',action:()=>this.nativeWidget('actions')}]);try{const plugin=DV.plugin();if(!plugin)return UI.showToast('Android: long-press your home screen and select DailyVault Widgets.');const r=await plugin.requestWidget({style});if(!r.supported)UI.showToast('Long-press home screen > Widgets > DailyVault.');}catch{UI.showToast('Add DailyVault from your Android widget picker.');}},
 render(container){
  const panel=document.createElement('section');panel.className='dv-home-panel';
  panel.innerHTML='<div class="dv-title"><h3>My shortcuts</h3><button class="dv-text-action" id="dv-widget-config">Customize</button></div><div class="dv-widgets"></div>';
  panel.querySelector('#dv-widget-config').onclick=()=>this.settings();
  const grid=panel.querySelector('.dv-widgets');this.get().forEach(id=>{const o=options.find(x=>x.id===id);const b=document.createElement('button');b.className='glass-card dv-widget';b.innerHTML='<span>'+(window.DVUI?.icon(({tasks:'bell',notes:'notes',shopping:'shopping',links:'link',documents:'folder',memory:'lock',circle:'people',dashboard:'home',hobbies:'routine',expenses:'wallet'})[id])||o.icon)+'</span><strong>'+DV.e(o.title)+'</strong>';b.onclick=()=>this.open(id);grid.append(b);});
  if(!grid.children.length)grid.innerHTML='<p class="dv-subtle">Choose shortcuts using Customize.</p>';
  const pins=[];for(const n of ['notes','links','documents'])VaultStorage.get(n).filter(x=>x.pinned).forEach(x=>pins.push({vault:n,item:x}));
  if(pins.length){const group=document.createElement('div');group.innerHTML='<h3>Pinned items</h3>';group.className='dv-pins';pins.slice(0,12).forEach(({vault,item})=>{const b=document.createElement('button');b.className='glass-btn dv-pin';b.textContent='★ '+(item.title||'Untitled')+' · '+vault;b.onclick=()=>{App.navigate(vault);if(vault==='notes')NotesVault.editItem(item.id);else if(vault==='links')LinksVault.editItem(item.id);else if(item.type==='folder')DocumentsVault.openFolder(item.id);else DocumentsVault.viewDocument(item.id);};group.append(b);});panel.append(group);}

  container.append(panel);

 },
 async consumeNative(){try{const p=DV.plugin();if(!p||window.DVAppLock?.locked||!Auth.getCurrentUser()||!App.container||!App.navItems)return;const r=await p.getLaunchAction();if(r?.action&&(r.action==='backup'||options.some(o=>o.id===r.action))){App.navigate('dashboard');if(r.action==='hobbies'){App.navigate('hobbies');HobbiesVault.form();}else if(r.action==='expenses'){App.navigate('expenses');ExpensesVault.form();}else this.open(r.action);}}catch{}}
};
// Keep dashboard design, add configurable shortcuts, favorites and a persistent capture button.
const origDash=DashboardVault.render.bind(DashboardVault);DashboardVault.render=function(c){origDash(c);DVQuick.render(c);};
const origInit=App.init.bind(App);App.init=function(){const startup=origInit();document.addEventListener('visibilitychange',()=>{if(!document.hidden)DVQuick.consumeNative();});if(DV.plugin()){DV.plugin().addListener?.('shortcut',()=>DVQuick.consumeNative());}return startup;};
const origRender=App.renderCurrentView.bind(App);App.renderCurrentView=function(){origRender();DVQuick.consumeNative();};
// Pinning already sorted notes; add actual menu action. Links and documents pin ordering.
const origNoteMenu=NotesVault.showNoteMenu.bind(NotesVault);NotesVault.showNoteMenu=function(id,title){const old=UI.showActionMenu;UI.showActionMenu=function(t,actions){old.call(UI,t,[{label:VaultStorage.get('notes').find(x=>x.id===id)?.pinned?'Unpin note':'Pin to dashboard',icon:'★',action:()=>DV.pin('notes',id)},...actions]);};try{origNoteMenu(id,title);}finally{UI.showActionMenu=old;}};
const origLinkMenu=LinksVault.showLinkMenu.bind(LinksVault);LinksVault.showLinkMenu=function(id,title,url){const old=UI.showActionMenu;UI.showActionMenu=function(t,actions){old.call(UI,t,[{label:VaultStorage.get('links').find(x=>x.id===id)?.pinned?'Unpin link':'Pin to dashboard',icon:'★',action:()=>DV.pin('links',id)},...actions]);};try{origLinkMenu(id,title,url);}finally{UI.showActionMenu=old;}};
// Totals are grouped by currency, not incorrectly added across currencies.
const origShop=ShoppingVault.render.bind(ShoppingVault);ShoppingVault.render=function(c){origShop(c);const friend=AppState.get().viewParam;const items=friend?CircleSync.getFriendShoppingItems(friend)||[]:VaultStorage.get('shopping').filter(x=>!x._circleFriend);const totals=DV.totals(items);const panel=document.createElement('section');panel.className='glass-card dv-totals';panel.innerHTML='<h3>Shopping totals</h3><p class="dv-subtle">Wishlist estimate and recorded purchased cost</p>';for(const [curr,v] of Object.entries(totals)){const row=document.createElement('div');row.className='dv-total-row';row.innerHTML='<div><small>Wishlist</small><strong>'+DV.e(curr)+' '+(v.wishlist/100).toLocaleString(undefined,{maximumFractionDigits:2})+'</strong></div><div><small>Bought</small><strong>'+DV.e(curr)+' '+(v.bought/100).toLocaleString(undefined,{maximumFractionDigits:2})+'</strong></div>';panel.append(row);}if(!Object.keys(totals).length)panel.innerHTML+='<p class="dv-subtle">Add a price to see your totals.</p>';c.prepend(panel);};
// Keep file bytes until permanent deletion, restore folder trees as a group.
const oldRestore=VaultStorage.restore.bind(VaultStorage);
VaultStorage.restore=function(id){const trash=this.get('trash'),entry=trash.find(x=>x.id===id);if(!entry||entry.sourceVault==='memory')return;if(entry.sourceVault!=='documents')return oldRestore(id);const group=trash.filter(x=>x.sourceVault==='documents'&&(x.id===id||entry.documentGroup&&x.documentGroup===entry.documentGroup));const existing=this.get('documents');const ids=new Set([...existing.map(x=>x.id),...group.map(x=>x.id)]);const next=[...existing,...group.filter(x=>!existing.some(y=>y.id===x.id)).map(x=>({...x.itemData,folderId:ids.has(x.itemData.folderId)?x.itemData.folderId:null}))];this.set('documents',next);this.set('trash',trash.filter(x=>!group.some(y=>x.id===y.id)));};
const oldDelete=VaultStorage.permanentlyDelete.bind(VaultStorage);
VaultStorage.permanentlyDelete=function(id){const entry=this.get('trash').find(x=>x.id===id);if(entry?.sourceVault==='memory')return;oldDelete(id);if(entry?.sourceVault==='documents'&&entry.itemData.type!=='folder')DocumentsVault.deleteBytes(id).catch(()=>{});};
VaultStorage.emptyTrash=function(){const entries=this.get('trash');this.set('trash',entries.filter(x=>x.sourceVault==='memory'));entries.filter(x=>x.sourceVault==='documents'&&x.itemData.type!=='folder').forEach(x=>DocumentsVault.deleteBytes(x.id).catch(()=>{}));};
})();
