// Browser-only time picker. Keep the underlying input's canonical HH:mm value
// so reminder scheduling, routine validation, and existing data remain unchanged.
(function(){
 const valid=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'');
 const pad=v=>String(v).padStart(2,'0');
 const label=v=>valid(v)?(Number(v.slice(0,2))%12||12)+':'+v.slice(3)+(Number(v.slice(0,2))>=12?' PM':' AM'):'Choose time';
 const bindings=new WeakMap();
 let dialog,active,period;
 const update=input=>{const b=bindings.get(input);if(b){if(b.text.textContent!==label(input.value))b.text.textContent=label(input.value);b.button.setAttribute('aria-label',b.name+': '+label(input.value));}};
 function create(){
  dialog=document.createElement('dialog');dialog.className='dv-clock-dialog';dialog.setAttribute('aria-labelledby','dv-clock-title');
  dialog.innerHTML='<form class="dv-clock-form"><div class="dv-clock-header"><h3 id="dv-clock-title">Choose time</h3><button type="button" class="dv-icon-button dv-clock-close" aria-label="Cancel time selection">×</button></div><div class="dv-clock-digits"><label>Hour<input name="hour" class="glass-input" type="number" inputmode="numeric" min="1" max="12" step="1" required></label><span aria-hidden="true">:</span><label>Minute<input name="minute" class="glass-input" type="number" inputmode="numeric" min="0" max="59" step="1" required></label></div><div class="dv-clock-period" role="group" aria-label="Time of day"><button type="button" data-period="AM" aria-pressed="false">AM</button><button type="button" data-period="PM" aria-pressed="false">PM</button></div><div class="dv-clock-actions"><button type="button" class="glass-btn dv-clock-clear">Clear</button><button type="submit" class="btn-primary">Set time</button></div></form>';
  document.body.append(dialog);
  const form=dialog.querySelector('form');
  dialog.querySelector('.dv-clock-close').onclick=()=>dialog.close();
  dialog.querySelector('.dv-clock-clear').onclick=()=>commit('');
  dialog.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>setPeriod(b.dataset.period));
  form.onsubmit=e=>{e.preventDefault();const h=Number(form.elements.hour.value),m=Number(form.elements.minute.value);if(!Number.isInteger(h)||h<1||h>12||!Number.isInteger(m)||m<0||m>59)return;commit(pad(h%12+(period==='PM'?12:0))+':'+pad(m));};
  form.elements.minute.onblur=()=>{const v=form.elements.minute.value;if(v!==''&&Number(v)>=0&&Number(v)<=59)form.elements.minute.value=pad(Number(v));};
  dialog.addEventListener('close',()=>{if(dialog.open)return;const input=active;active=null;if(input?.isConnected)bindings.get(input)?.button.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 }
 function setPeriod(p){period=p;dialog.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===p)));}
 function commit(value){const input=active;if(input?.isConnected){input.value=value;update(input);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}dialog.close();}
 function open(input){
  if(!input?.isConnected)return;
  if(!bindings.has(input))bind(input);
  if(!dialog)create();
  if(dialog.open)return;
  active=input;const now=new Date(),v=valid(input.value)?input.value:pad(now.getHours())+':'+pad(now.getMinutes());
  const h=Number(v.slice(0,2)),f=dialog.querySelector('form');
  f.elements.hour.value=h%12||12;f.elements.minute.value=v.slice(3);setPeriod(h>=12?'PM':'AM');
  dialog.querySelector('#dv-clock-title').textContent=bindings.get(input)?.name||'Choose time';
  dialog.querySelector('.dv-clock-clear').hidden=input.required;
  dialog.showModal();
  dialog.querySelector('.dv-clock-close').focus({preventScroll:true});
 }
 function bind(input){
  if(bindings.has(input))return;
  const name=input.labels?.[0]?.textContent.trim()||input.getAttribute('aria-label')||'Time';
  const button=document.createElement('button');button.type='button';button.className='glass-input dv-clock-trigger';button.setAttribute('aria-haspopup','dialog');
  const text=document.createElement('span');button.append(text);
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','19');icon.setAttribute('height','19');icon.setAttribute('aria-hidden','true');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.8');icon.setAttribute('stroke-linecap','round');
  const circle=document.createElementNS(icon.namespaceURI,'circle');circle.setAttribute('cx','12');circle.setAttribute('cy','12');circle.setAttribute('r','9');
  const hands=document.createElementNS(icon.namespaceURI,'path');hands.setAttribute('d','M12 7v5l3 2');icon.append(circle,hands);button.append(icon);
  bindings.set(input,{button,text,name});input.hidden=true;input.tabIndex=-1;input.after(button);
  button.addEventListener('pointerdown',e=>e.preventDefault());button.onclick=e=>{e.preventDefault();e.stopPropagation();open(input);};input.addEventListener('input',()=>update(input));input.addEventListener('change',()=>update(input));
  input.addEventListener('invalid',e=>{e.preventDefault();open(input);});
  update(input);
 }
 function scan(){document.querySelectorAll('#modal-body input[type="time"]').forEach(i=>{bind(i);update(i);});if(dialog?.open&&!active?.isConnected)dialog.close();}
 window.DVTimePicker={open,scan};
 const host=document.getElementById('modal-body');
 if(host)new MutationObserver(scan).observe(host,{childList:true,subtree:true});
})();
