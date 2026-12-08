(function(root){
function attach(lang,B,ws){
 const p=lang==='python'?'hs_oop_':'js_oop_';
 const f=(b,n)=>b?.getFieldValue(n)||'', input=(b,n)=>b?.getInputTargetBlock(n), params=b=>f(b,'PARAMS').split(',').map(x=>x.trim()).filter(Boolean);
 function scan(){
 const classes=new Map(Array.from(root.HSProjectContext?.(ws,lang)?.classes||[],([n,c])=>[n,{...c,methods:Array.from(c.methods,([name,args])=>({name,args}))}]));
 for(const b of ws.getAllBlocks(false)){if(b.type!==p+'class')continue;const c={name:f(b,'NAME'),base:f(b,'BASE'),args:[],methods:[],props:new Set(),block:b};classes.set(c.name,c);
 for(let m=input(b,'BODY');m;m=m.getNextBlock()){if(m.type===p+'constructor')c.args=params(m);if(m.type===p+'method')c.methods.push({name:f(m,'NAME'),args:params(m)});for(const d of input(m,'BODY')?.getDescendants(false)||[]){if(d.type===p+'self_set'||d.type===p+'set'&&input(d,'OBJ')?.type===p+'self')c.props.add(f(d,'NAME'));}}
 }return classes;
 }
 function context(b,classes){let method=null,cls=null;for(let x=b;x;x=x.getSurroundParent?.()){if(x.type===p+'constructor'||x.type===p+'method')method=x;if(x.type===p+'class'){cls=classes.get(f(x,'NAME'));break}}return {method,cls}}
 function variableClass(b,classes){if(b?.type!=='variables_get'&&b?.type!=='variables_set')return null;const id=f(b,'VAR'),assign=ws.getAllBlocks(false).filter(x=>x.type==='variables_set'&&f(x,'VAR')===id);if(!assign.length)return null;const names=assign.map(x=>{const v=input(x,'VALUE');return v?.type.startsWith(p+'new')?f(v,'NAME'):null});return names.every(x=>x&&x===names[0])?classes.get(names[0]):null}
 const button=document.createElement('button');button.textContent=HSLocale.t('＋ ООП: действия');document.getElementById('smartbar').append(button);
 button.onclick=()=>{
 document.getElementById('oopContext')?.remove();const selected=B.getSelected?.(),b=selected?.workspace===ws?selected:null,classes=scan(),ctx=context(b,classes),vc=variableClass(b,classes);
 const panel=document.createElement('section');panel.id='oopContext';panel.className='smartPanel';panel.style.maxHeight='75vh';panel.style.overflow='auto';const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;panel.append(n);return n};
 el('h3',HSLocale.t('ООП — действия по контексту'));const close=el('button','Закрыть');close.onclick=()=>panel.remove();
 function offer(label,type,fields={},variable=null){
 const btn=el('button',label);btn.style.display='block';btn.style.margin='5px 0';btn.onclick=()=>{let block;B.Events.setGroup(true);try{block=ws.newBlock(p+type);for(const [k,v] of Object.entries(fields))block.setFieldValue(v,k);block.initSvg();block.render();if(variable){const get=ws.newBlock('variables_get');get.setFieldValue(variable,'VAR');get.initSvg();get.render();block.getInput('OBJ').connection.connect(get.outputConnection);}
 const conn=block.outputConnection||block.previousConnection;const targets=b?[...b.inputList.map(i=>i.connection),b.nextConnection].filter(x=>x&&!x.isConnected()):[];const target=conn&&targets.find(x=>ws.connectionChecker.canConnect(x,conn,false));if(target)target.connect(conn);else{const pos=b?.getRelativeToSurfaceXY()||{x:30,y:30};block.moveBy(pos.x+40,pos.y+80)}block.select();panel.remove()}catch(e){if(block&&!block.isDisposed())block.dispose(false);el('p',e.message)}finally{B.Events.setGroup(false)}};
 }
 if(ctx.method){el('h4',HSLocale.t('Переданные аргументы'));for(const name of params(ctx.method))offer(HSLocale.t('Получить ')+name,'param',{NAME:name});if(ctx.cls){el('h4',HSLocale.t('Данные этого объекта'));for(const name of ctx.cls.props){offer(HSLocale.t('Получить ')+name,'self_get',{NAME:name});offer(HSLocale.t('Изменить ')+name,'self_set',{NAME:name})}}}
 if(vc){el('h4',HSLocale.t('Объект класса ')+vc.name);const variable=f(b,'VAR');for(const name of vc.props){offer(HSLocale.t('Получить ')+name,'get',{NAME:name},variable);offer(HSLocale.t('Изменить ')+name,'set',{NAME:name},variable)}for(const m of vc.methods)if(m.args.length<=4){offer(HSLocale.t('Выполнить ')+m.name+'('+m.args.join(', ')+')','call'+m.args.length+'_stmt',{NAME:m.name},variable);offer(HSLocale.t('Получить результат ')+m.name,'call'+m.args.length,{NAME:m.name},variable)}}
 el('h4',HSLocale.t('Создать объект'));for(const c of classes.values())if(c.args.length<=4)offer(HSLocale.t('Создать ')+c.name+'('+c.args.join(', ')+')','new'+c.args.length,{NAME:c.name});
 if(!classes.size)el('p',HSLocale.t('Сначала создайте класс — шаблон объекта.'));offer(HSLocale.t('Создать класс — шаблон объекта'),'class');if(ctx.cls&&!ctx.method){offer(HSLocale.t('При создании объекта'),'constructor');offer(HSLocale.t('Добавить действие объекта'),'method')}
 document.body.append(panel);
 };
}
root.HSOOPContext={attach};
})(globalThis);
