// Browser-only time picker. Keep the underlying input's canonical HH:mm value
// so reminder scheduling, routine validation, and existing data remain unchanged.
(function(){
 const valid=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'');
 const pad=v=>String(v).padStart(2,'0');
 const label=v=>valid(v)?(Number(v.slice(0,2))%12||12)+':'+v.slice(3)+(Number(v.slice(0,2))>=12?' PM':' AM'):'Choose time';
 const bindings=new WeakMap();
 let dialog,active,period,mode='hour',keyboard=false;
 const update=input=>{const b=bindings.get(input);if(b){if(b.text.textContent!==label(input.value))b.text.textContent=label(input.value);b.button.setAttribute('aria-label',b.name+': '+label(input.value));}};
 function create(){
  dialog=document.createElement('dialog');dialog.className='dv-clock-dialog';dialog.setAttribute('aria-labelledby','dv-clock-title');
  dialog.innerHTML='<form class="dv-clock-form"><div class="dv-clock-header"><h3 id="dv-clock-title">Select time</h3><button type="button" class="dv-icon-button dv-clock-close" aria-label="Cancel time selection">×</button></div><div class="dv-clock-display"><div class="dv-clock-display-digits"><button type="button" data-mode="hour" aria-label="Select hour"></button><span>:</span><button type="button" data-mode="minute" aria-label="Select minute"></button></div><div class="dv-clock-period" role="group" aria-label="Time of day"><button type="button" data-period="AM" aria-pressed="false">AM</button><button type="button" data-period="PM" aria-pressed="false">PM</button></div></div><div class="dv-clock-face" role="slider" tabindex="0" aria-label="Select hour" aria-valuemin="1" aria-valuemax="12"><div class="dv-clock-hand" aria-hidden="true"></div><div class="dv-clock-center" aria-hidden="true"></div><div class="dv-clock-ticks"></div></div><div class="dv-clock-digits" hidden><label>Hour<input name="hour" class="glass-input" type="number" inputmode="numeric" min="1" max="12" step="1" required></label><span aria-hidden="true">:</span><label>Minute<input name="minute" class="glass-input" type="number" inputmode="numeric" min="0" max="59" step="1" required></label></div><div class="dv-clock-actions"><button type="button" class="dv-icon-button dv-clock-keyboard" aria-label="Enter time with keyboard"></button><button type="button" class="glass-btn dv-clock-clear">Clear</button><button type="submit" class="btn-primary">Set time</button></div></form>';
  document.body.append(dialog);
  const form=dialog.querySelector('form'),face=dialog.querySelector('.dv-clock-face');
  dialog.querySelector('.dv-clock-close').onclick=()=>dialog.close();
  dialog.querySelector('.dv-clock-clear').onclick=()=>commit('');
  dialog.querySelector('.dv-clock-keyboard').onclick=()=>{keyboard=!keyboard;draw();if(keyboard)form.elements.hour.focus();else face.focus();};
  dialog.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>setPeriod(b.dataset.period));
  dialog.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;keyboard=false;draw();face.focus();});
  form.onsubmit=e=>{e.preventDefault();const h=Number(form.elements.hour.value),m=Number(form.elements.minute.value);if(!Number.isInteger(h)||h<1||h>12||!Number.isInteger(m)||m<0||m>59)return;commit(pad(h%12+(period==='PM'?12:0))+':'+pad(m));};
  form.elements.minute.onblur=()=>{const v=form.elements.minute.value;if(v!==''&&Number(v)>=0&&Number(v)<=59)form.elements.minute.value=pad(Number(v));};
  for(const input of [form.elements.hour,form.elements.minute])input.addEventListener('input',drawDisplay);
  face.addEventListener('click',e=>{
   const r=face.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   if(Math.hypot(x,y)<20)return;
   const angle=(Math.atan2(x,-y)*180/Math.PI+360)%360;
   choose(mode==='hour'?(Math.round(angle/30)%12||12):Math.round(angle/6)%60,true);
  });
  face.addEventListener('keydown',e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;e.preventDefault();if(e.key==='Enter'||e.key===' '){if(mode==='hour'){mode='minute';draw();}return;}const delta=['ArrowUp','ArrowRight'].includes(e.key)?1:-1;const v=Number(form.elements[mode].value);choose(mode==='hour'?((v-1+delta+12)%12)+1:(v+delta+60)%60,false);});
  dialog.addEventListener('close',()=>{if(dialog.open)return;const input=active;active=null;if(input?.isConnected)bindings.get(input)?.button.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 }
 function setPeriod(p){period=p;dialog.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===p)));}
 function drawDisplay(){const f=dialog.querySelector('form');for(const key of ['hour','minute']){const b=dialog.querySelector('[data-mode="'+key+'"]');b.textContent=key==='hour'?(f.elements[key].value||'–'):pad(f.elements[key].value||'0');b.setAttribute('aria-pressed',String(mode===key));}}
 function choose(value,advance){const f=dialog.querySelector('form');f.elements[mode].value=mode==='minute'?pad(value):value;if(mode==='hour'&&advance)mode='minute';draw();}
 function draw(){
  const f=dialog.querySelector('form'),face=dialog.querySelector('.dv-clock-face'),ticks=dialog.querySelector('.dv-clock-ticks');
  drawDisplay();face.hidden=keyboard;dialog.querySelector('.dv-clock-digits').hidden=!keyboard;const keyButton=dialog.querySelector('.dv-clock-keyboard');keyButton.setAttribute('aria-label',keyboard?'Show clock':'Enter time with keyboard');keyButton.innerHTML=DVUI.icon(keyboard?'clock':'keyboard',20);
  const v=Number(f.elements[mode].value),angle=mode==='hour'?(v%12)*30:v*6;
  face.setAttribute('aria-label',mode==='hour'?'Select hour':'Select minute');face.setAttribute('aria-valuemin',mode==='hour'?'1':'0');face.setAttribute('aria-valuemax',mode==='hour'?'12':'59');face.setAttribute('aria-valuenow',String(v));face.setAttribute('aria-valuetext',mode==='hour'?String(v)+' hours':String(v)+' minutes');
  dialog.querySelector('.dv-clock-hand').style.transform='rotate('+angle+'deg)';
  ticks.replaceChildren();
  for(let i=0;i<12;i++){const a=i*Math.PI/6,value=mode==='hour'?(i||12):i*5,t=document.createElement('button');t.type='button';t.className='dv-clock-tick'+(v===value?' selected':'');t.textContent=mode==='hour'?value:pad(value);t.setAttribute('aria-label',(mode==='hour'?'Hour ':'Minute ')+value);t.tabIndex=-1;t.style.left=(50+39*Math.sin(a))+'%';t.style.top=(50-39*Math.cos(a))+'%';t.onclick=e=>{e.stopPropagation();choose(value,true);face.focus({preventScroll:true});};ticks.append(t);}
 }
 function commit(value){const input=active;if(input?.isConnected){input.value=value;update(input);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}dialog.close();}
 function open(input){
  if(!input?.isConnected)return;
  if(!bindings.has(input))bind(input);
  if(!dialog)create();
  if(dialog.open)return;
  active=input;const now=new Date(),v=valid(input.value)?input.value:pad(now.getHours())+':'+pad(now.getMinutes());
  const h=Number(v.slice(0,2)),f=dialog.querySelector('form');
  f.elements.hour.value=h%12||12;f.elements.minute.value=v.slice(3);mode='hour';keyboard=false;setPeriod(h>=12?'PM':'AM');draw();
  dialog.querySelector('#dv-clock-title').textContent=bindings.get(input)?.name||'Select time';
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
