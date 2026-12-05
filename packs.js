/* Declarative Hybrid Block Packs v1. No executable extension scripts. */
(function(root){
const ident=/^[A-Za-z_][A-Za-z0-9_]*$/, dotted=/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;
const types={number:'Number',integer:'Number',string:'String',boolean:'Boolean',array:'Array',any:null,void:null};
function validate(p){
 if(!p||p.format!=='hybrid-block-pack'||p.version!==1||!dotted.test(p.id||'')||!['python','javascript'].includes(p.language)||!Array.isArray(p.blocks)||!p.blocks.length||p.blocks.length>500)throw Error('Invalid HBP v1');
 if(p.library&&!dotted.test(p.library))throw Error('Invalid library');
 const seen=new Set();
 for(const b of p.blocks){if(!ident.test(b.id||'')||seen.has(b.id)||!dotted.test(b.function||'')||!Array.isArray(b.parameters)||b.parameters.length>20||!Object.hasOwn(types,b.returns))throw Error('Invalid block: '+b.id);seen.add(b.id);
 const names=new Set();for(const a of b.parameters){if(!ident.test(a.name||'')||names.has(a.name)||!Object.hasOwn(types,a.type)||a.type==='void')throw Error('Invalid parameter');names.add(a.name);}
 if(p.library&&!b.function.startsWith(p.library+'.'))throw Error('Function must belong to library');
 }return p;
}
const key=p=>'hbp_'+p.id.replace(/\./g,'_d_')+'_';
function register(p,B,G,O,specs,locale={}){
 validate(p);for(const b of p.blocks){const type=key(p)+b.id;if(B.Blocks[type])throw Error('Duplicate block '+type);}
 for(const b of p.blocks){const type=key(p)+b.id,t=Object.hasOwn(locale,b.id)?locale[b.id]:{},label=String(t.name||b.function).replace(/%/g,'%%'),params=b.parameters;
 const message=label+params.map((a,i)=>' '+String(t.parameters?.[a.name]||a.name).replace(/%/g,'%%')+' %'+(i+1)).join('');
 B.defineBlocksWithJsonArray([{type,message0:message,args0:params.map((a,i)=>({type:'input_value',name:'ARG'+i,check:types[a.type]})),colour:195,inputsInline:false,tooltip:String(t.description||b.function),...(b.returns==='void'?{previousStatement:null,nextStatement:null}:{output:types[b.returns]})}]);
 G.forBlock[type]=(block,g)=>{if(p.library){const lib=p.library;if(p.language==='python')g.definitions_['hbp_import_'+lib]='import '+lib;else g.definitions_['hbp_import_'+lib]='const '+lib+' = require('+JSON.stringify(lib)+');';}
 const args=params.map((a,i)=>g.valueToCode(block,'ARG'+i,O.NONE)||(p.language==='python'?'None':'undefined'));const call=b.function+'('+args.join(', ')+')';return b.returns==='void'?call+'\n':[call,O.ATOMIC];};
 specs.push({type,cat:'Расширения',label:message,keywords:[b.function,t.description,...(Array.isArray(t.keywords)?t.keywords:[])].join(' '),example:b.function});
 }return p.blocks.map(b=>({kind:'block',type:key(p)+b.id}));
}
function read(lang){try{return JSON.parse(localStorage.getItem('hbp:'+lang)||'[]')}catch{return []}}
function boot(lang,B,G,O,specs){const groups=[];for(const entry of read(lang)){try{if(entry.pack.language!==lang)continue;groups.push({kind:'category',name:entry.pack.id,colour:195,contents:register(entry.pack,B,G,O,specs,entry.locale||{})})}catch(e){console.error('HBP',e)}}return groups;}
function manager(lang){const button=document.createElement('button');button.textContent='Расширения';document.querySelector('header').append(button);button.onclick=()=>{const panel=document.createElement('section');panel.className='smartPanel';const title=document.createElement('h3');title.textContent='Hybrid Block Packs';const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>panel.remove();const list=document.createElement('pre');list.textContent=read(lang).map(e=>e.pack.id).join('\n')||'Нет расширений';const input=document.createElement('textarea');input.rows=12;input.style.width='100%';input.placeholder='JSON HBP v1';const loc=document.createElement('textarea');loc.rows=4;loc.style.width='100%';loc.placeholder='Необязательный JSON перевода';const install=document.createElement('button');install.textContent='Установить и перезапустить';const status=document.createElement('p');install.onclick=()=>{try{const pack=validate(JSON.parse(input.value));if(pack.language!==lang)throw Error('Неверный язык');if(lang==='javascript'&&pack.library&&!ident.test(pack.library))throw Error('JS library must be a simple identifier');const locale=loc.value.trim()?JSON.parse(loc.value):{};if(!locale||typeof locale!=='object'||Array.isArray(locale))throw Error('Invalid locale');const entries=read(lang);if(entries.some(e=>e.pack.id===pack.id||key(e.pack)===key(pack)))throw Error('Пакет уже установлен');localStorage.setItem('hbp:'+lang,JSON.stringify([...entries,{pack,locale}]));location.reload()}catch(e){status.textContent=e.message}};const file=document.createElement('input');file.type='file';file.accept='.json';file.onchange=async()=>{if(file.files[0])input.value=await file.files[0].text()};panel.append(title,close,list,file,input,loc,install,status);document.body.append(panel)};}
const api={validate,register,boot,manager};if(typeof module!=='undefined')module.exports=api;else root.HBP=api;
})(globalThis);
