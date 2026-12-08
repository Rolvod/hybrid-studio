(function(root){
let workspace=null,host=null,cache=new Map(),observer=null;
function reset(){observer?.disconnect();observer=null;workspace?.dispose();workspace=null;host?.remove();host=null;cache.clear()}
function ensure(B,source){if(workspace)return;host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;width:1600px;height:600px;pointer-events:none';document.body.append(host);workspace=B.inject(host,{renderer:source.options.renderer||'zelos',theme:source.getTheme(),readOnly:true,scrollbars:false,trashcan:false,sounds:false,zoom:{controls:false,wheel:false,startScale:1},move:{scrollbars:false,drag:false,wheel:false}})}
function build(B,source,n){const b=workspace.newBlock(n.type);if(n.args&&b.setArguments)b.setArguments(n.args);for(const [k,v] of Object.entries(n.fields||{})){if(k==='VAR'){const m=source.getVariableMap().getVariableById(v);if(m&&!workspace.getVariableMap().getVariableById(v))workspace.getVariableMap().createVariable(m.name,m.type,v)}b.setFieldValue(v,k)}b.initSvg();for(const [k,v] of Object.entries(n.inputs||{})){const c=build(B,source,v);b.getInput(k).connection.connect(c.outputConnection||c.previousConnection)}b.render();return b}
function preview(B,source,n){const key=JSON.stringify(n);if(cache.has(key))return cache.get(key).cloneNode(true);ensure(B,source);B.Events.disable();try{workspace.clear();const b=build(B,source,n);const g=b.getSvgRoot(),bounds=g.getBBox();if(!bounds.width||!bounds.height)throw Error('empty preview');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',[bounds.x-4,bounds.y-4,bounds.width+8,bounds.height+8].join(' '));svg.setAttribute('width',String(bounds.width+8));svg.setAttribute('height',String(bounds.height+8));svg.style.cssText='display:block;max-width:100%;height:auto;pointer-events:none';const clone=g.cloneNode(true);clone.removeAttribute('transform');clone.removeAttribute('display');for(const t of clone.querySelectorAll('text,tspan')){t.style.setProperty('fill','#fff','important');}svg.append(clone);if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,svg);return svg.cloneNode(true)}finally{B.Events.enable()}}
function attach(B,source,button,n){const holder=document.createElement('div');holder.style.cssText='margin:4px 0;overflow:hidden;min-height:24px;pointer-events:none';button.insertBefore(holder,button.lastChild);const draw=()=>{try{holder.replaceChildren(preview(B,source,n))}catch(e){console.warn('Hybrid Studio preview:',n.type,e);holder.textContent=HSLocale.t('Превью недоступно: ')+e.message;holder.style.fontSize='11px'}};if(typeof IntersectionObserver==='undefined'){draw();return}if(!observer)observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);e.target._hsDraw?.()}},{rootMargin:'100px'});holder._hsDraw=draw;observer.observe(holder)}
function clearRows(){observer?.disconnect();observer=null}
function updateEmpty(list,input,targeted){
  let reset=list.nextElementSibling;
  if(!reset || !reset.classList.contains('workflowResetSearch')){
    reset=document.createElement('button');
    reset.className='workflowResetSearch';
    reset.textContent=HSLocale.t('Очистить поиск');
    reset.onclick=()=>{
      input.value='';
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus();
    };
    list.after(reset);
  }
  const empty=!list.firstElementChild;
  reset.hidden=!empty || !input.value.trim();
  if(!empty)return;
  const status=document.createElement('small');
  status.setAttribute('role','status');
  status.textContent=input.value.trim()
    ? (targeted?HSLocale.t('Для этого разъёма совпадений нет. Попробуйте другое слово.'):HSLocale.t('Совпадений нет. Попробуйте другое слово.'))
    : HSLocale.t('Для этого разъёма нет подходящих блоков.');
  list.append(status);
}
root.HSContextPreview={attach,reset,clearRows,updateEmpty};
})(globalThis);