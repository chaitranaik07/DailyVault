// Local-first cloud sync. Preserve edits made before/while initial cloud hydration runs.
window.FirestoreSync={
 _db:null,_uid:null,_session:0,_pending:{},_baseline:{},_hydrating:false,_ready:false,_flushing:false,
 COLLECTIONS:['notes','tasks','shopping','links'],
 _getPrefix(){const u=window.Auth?.getCurrentUser();return u?'dv_'+u.email+'_':'dv_guest_';},
 _read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}},
 _savePending(){try{localStorage.setItem(this._prefix+'syncPending',JSON.stringify(this._pending));}catch{this._lastError=true;}},
 init(uid){this._db=firebase.firestore();this._uid=uid;this._prefix=this._getPrefix();this._session++;this._ready=false;this._hydrating=false;this._flushing=false;this._lastSync=null;this._lastError=false;this._pending=this._read(this._prefix+'syncPending',{});this._baseline=Object.fromEntries(this.COLLECTIONS.map(n=>[n,this._read(this._prefix+n,[])]));},
 active(session){return session===this._session&&this._uid&&this._prefix===this._getPrefix()&&Auth.getCurrentUser()?.id===this._uid;},
 deactivate(){this._session++;this._uid=null;this._db=null;this._ready=false;this._hydrating=false;this._flushing=false;},
 merge(base,local,remote){
  const b=new Map(base.map(x=>[x.id,x])),l=new Map(local.map(x=>[x.id,x])),r=new Map(remote.map(x=>[x.id,x]));
  for(const [id,x] of b)if(!l.has(id))r.delete(id);
  for(const [id,x] of l)if(!b.has(id)||JSON.stringify(b.get(id))!==JSON.stringify(x))r.set(id,x);
  return [...local.filter(x=>r.has(x.id)).map(x=>r.get(x.id)),...remote.filter(x=>r.has(x.id)&&!l.has(x.id)).map(x=>r.get(x.id))];
 },
 async syncFromCloud(){
  if(!this._db||!this._uid||this._hydrating)return false;
  if(this._ready){await this.flush();return true;}
  const session=this._session,ref=this._db.collection('users').doc(this._uid).collection('vaults');this._hydrating=true;
  try{let timer;const snapshot=await Promise.race([ref.get(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Cloud sync timed out')),7000);})]).finally(()=>clearTimeout(timer));
   if(!this.active(session))return false;
   const remote={};snapshot.forEach(doc=>{if(this.COLLECTIONS.includes(doc.id)&&Array.isArray(doc.data()?.items))remote[doc.id]=doc.data().items;});
   for(const n of this.COLLECTIONS){const pending=this._pending[n];if(!pending&&!Object.hasOwn(remote,n))continue;const cloud=Object.hasOwn(remote,n)?remote[n]:(pending?.base||[]);const data=pending?this.merge(pending.base,pending.latest,cloud):cloud;localStorage.setItem(this._prefix+n,JSON.stringify(data));this._baseline[n]=cloud;if(pending)this._pending[n]={base:cloud,latest:data};}
   this._savePending();this._ready=true;this._lastSync=Date.now();this._lastError=false;this._hydrating=false;window.DVReminders?.changed();window.App?.refreshCloudView?.();void this.flush();return true;
  }catch{if(this.active(session))this._lastError=true;return false;}finally{if(this.active(session))this._hydrating=false;}
 },
 async syncToCloud(n,data){
  if(!this._uid||!this.COLLECTIONS.includes(n)||!this.active(this._session))return;
  // Capture the previous server/cache baseline and persist unsent edits before any awaits.
  this._pending[n]={base:this._pending[n]?.base||this._baseline[n]||[],latest:JSON.parse(JSON.stringify(data))};this._savePending();
  if(this._ready)await this.flush();else if(!this._hydrating)void this.syncFromCloud();
 },
 async flush(){
  if(!this._ready||this._flushing||!this._uid)return;
  this._flushing=true;const session=this._session,ref=this._db.collection('users').doc(this._uid).collection('vaults');
  try{while(this.active(session)&&Object.keys(this._pending).length){const n=Object.keys(this._pending)[0],entry=this._pending[n];if(!this.COLLECTIONS.includes(n)){delete this._pending[n];continue;}
    await ref.doc(n).set({items:entry.latest,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
    if(!this.active(session))return;this._baseline[n]=entry.latest;
    if(this._pending[n]===entry)delete this._pending[n];else this._pending[n].base=entry.latest;
    this._savePending();this._lastSync=Date.now();this._lastError=false;
   }
  }catch{if(this.active(session))this._lastError=true;}finally{if(this.active(session))this._flushing=false;}
 },
 async syncPinToCloud(){}
};
