// PIN recovery deliberately cannot unlock a passphrase-only legacy vault or recover lost device keys.
// Email OTP is verified by the configured Firebase callable backend, then Android screen-lock verification remains required.
window.DVRecovery={
 session:null,
 async call(name,data){
  const user=window.firebase?.auth?.().currentUser;
  if(!user?.emailVerified)throw Error('Verify your registered email address before using email recovery.');
  const project=firebase.app().options.projectId;
  if(!/^[a-z0-9-]+$/.test(project))throw Error('Email recovery unavailable.');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);let res;try{res=await fetch('https://us-central1-'+project+'.cloudfunctions.net/'+name,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+await user.getIdToken()},body:JSON.stringify({data}),signal:controller.signal});}catch{throw Error('Email verification service unavailable. Use device verification to reset your PIN.');}finally{clearTimeout(timer);}
  const body=await res.json().catch(()=>({}));
  if(!res.ok||body.error||!body.result)throw Error(body.error?.message||'Email OTP service is not available. Use device verification.');
  return body.result;
 },
 valid(s){return this.session===s&&s.scope===DV.scope()&&AppState.get().currentView==='memory'&&!!MemoryVault.deviceBox();},
 open(secretId=null){
  if(!DV.plugin())return UI.showModal('<div class="modal-header"><h3>Forgot PIN?</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">PIN recovery is not available in the web app yet. Your saved data will remain protected. Do not clear this browser’s site data. If you have an encrypted backup, keep it safely stored until you can restore it using its original passphrase and PIN.</p><button class="btn-primary dv-wide" onclick="UI.closeModal()">Close</button>');
  if(!MemoryVault.deviceBox())return UI.showToast('Unlock the original passphrase vault first.');
  const s={scope:DV.scope(),secretId,nonce:DV.id(),verified:false,expires:0};this.session=s;
  UI.showModal('<div class="modal-header"><h3>Recover Secure Memory</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Reset your forgotten PIN without deleting saved secrets. Verify on this device.</p><button class="dv-setting-row glass-card" id="dv-recover-device">'+DVUI.icon('fingerprint')+'<span>Fingerprint or device screen lock</span></button><button class="dv-setting-row glass-card" id="dv-recover-email">'+DVUI.icon('mail')+'<span>Email OTP verification</span></button><p id="dv-recovery-status" class="dv-subtle" role="status"></p>');
  document.getElementById('dv-recover-device').onclick=()=>this.verifyDevice(s);
  document.getElementById('dv-recover-email').onclick=()=>this.email(s);
 },
 async email(s){
  if(!this.valid(s))return;
  const u=window.firebase?.auth?.().currentUser, status=document.getElementById('dv-recovery-status');
  if(!u?.email||!u.emailVerified){if(status)status.textContent='A verified account email is required. Use device verification instead.';return;}
  UI.showModal('<div class="modal-header"><h3>Email verification</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">We send a code to your registered email. Device verification is also required.</p><p id="dv-recovery-email"></p><button class="btn-primary dv-wide" id="dv-send-code">Send OTP</button><form id="dv-otp-form" class="hidden"><label>Six-digit code<input id="dv-otp" class="glass-input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button type="submit" class="btn-primary dv-wide">Verify code</button></form><button class="dv-text-action dv-wide" id="dv-email-device">Use device verification instead</button><p id="dv-recovery-status" class="dv-subtle" role="status"></p>');
  document.getElementById('dv-email-device').onclick=()=>this.verifyDevice(s);
  document.getElementById('dv-recovery-email').textContent=u.email;
  const btn=document.getElementById('dv-send-code'),msg=document.getElementById('dv-recovery-status'),form=document.getElementById('dv-otp-form');
  btn.onclick=async()=>{if(!this.valid(s))return;btn.disabled=true;msg.textContent='Sending code…';try{const r=await this.call('secureMemoryOtpSend',{nonce:s.nonce});if(!this.valid(s)||!r.sent||!form.isConnected)return;form.classList.remove('hidden');msg.textContent='Code sent. It expires in 5 minutes.';setTimeout(()=>{if(btn.isConnected)btn.disabled=false;},60000);}catch(e){msg.textContent=e.message||'Email OTP could not be sent.';btn.disabled=false;}};
  form.onsubmit=async e=>{e.preventDefault();if(!this.valid(s))return;const submit=form.querySelector('button');submit.disabled=true;try{const r=await this.call('secureMemoryOtpVerify',{nonce:s.nonce,code:document.getElementById('dv-otp').value});if(!this.valid(s)||!r.verified||!form.isConnected)throw Error('Code could not be verified');await this.verifyDevice(s);}catch(e){msg.textContent=e.message||'Verification failed';submit.disabled=false;}};
 },
 async verifyDevice(s){
  if(!this.valid(s)||DVAppLock.busy)return;
  if(!await DVAppLock.verify()||!this.valid(s))return UI.showToast('Device verification cancelled or unavailable.');
  s.verified=true;s.expires=Date.now()+60000;
  UI.showModal('<div class="modal-header"><h3>Create new PIN</h3><button class="modal-close" onclick="UI.closeModal()">×</button></div><p class="dv-subtle">Choose a new four-digit PIN. Your secrets will remain encrypted on this device.</p><form id="dv-reset-pin"><label>New PIN<input id="dv-new-pin" type="password" class="glass-input" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required></label><label>Confirm PIN<input id="dv-confirm-pin" type="password" class="glass-input" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required></label><button type="submit" class="btn-primary dv-wide">Save PIN</button></form>');
  document.getElementById('dv-reset-pin').onsubmit=async e=>{e.preventDefault();const pin=document.getElementById('dv-new-pin').value;if(!/^\d{4}$/.test(pin)||pin!==document.getElementById('dv-confirm-pin').value)return UI.showToast('Enter matching four-digit PINs');const btn=e.target.querySelector('button');btn.disabled=true;try{await this.reset(s,pin);UI.closeModal();App.renderCurrentView();UI.showToast('PIN updated. Your secrets are unchanged.');}catch(e){UI.showToast(e.message||'PIN recovery failed');btn.disabled=false;}};
 },
 async reset(s,pin){
  if(!this.valid(s)||!s.verified||Date.now()>=s.expires||!/^\d{4}$/.test(pin)||DVAppLock.locked)throw Error('Verify your device again.');
  s.verified=false;const account=s.scope,key=await MemoryVault.deviceKey(false,account),box=MemoryVault.deviceBox(),data=await DV.open(key,box);
  if(!this.valid(s))throw Error('Vault changed.');
  if(s.secretId){const item=data.items.find(x=>x.id===s.secretId);if(!item)throw Error('Secret not found');item.pin=pin;}else data.master=pin;
  await MemoryVault.sealDevice(key,data,account);
  MemoryVault.lock();MemoryVault._requireTap=true;this.session=null;
 }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!DVAppLock.busy&&DVRecovery.session){DVRecovery.session.verified=false;DVRecovery.session.expires=0;}});
