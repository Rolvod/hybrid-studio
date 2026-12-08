Blockly.dialog.setPrompt((m,v,cb)=>studio.prompt(m,v).then(cb,()=>cb(null)));
Blockly.dialog.setConfirm((m,cb)=>studio.confirm(m).then(cb,()=>cb(false)));
Blockly.dialog.setAlert((m,cb)=>studio.alert(m).finally(()=>cb?.()));
const B=Blockly,G=new B.Generator('Lua');G.INDENT='  ';const val=(b,n,d='nil')=>G.valueToCode(b,n,99)||d;const body=(b,n)=>G.statementToCode(b,n);const names=new Map();const id=b=>names.get(b.getFieldValue('VAR'))||'v_missing';const reserved=new Set('and break do else elseif end false for function goto if in local nil not or repeat return then true until while print io math string table require pairs ipairs tonumber tostring type _ENV _G'.split(' '));function safeName(n){n=String(n).trim().replace(/[^a-zA-Z0-9_]/g,'_');if(!/^[a-zA-Z_]/.test(n))n='v_'+n;if(reserved.has(n))n+='_';return n||'value'}G.init=w=>{names.clear();const used=new Set(reserved);for(const v of w.getVariableMap().getAllVariables()){const base=safeName(v.name);let n=base,i=2;while(used.has(n))n=base+'_'+i++;used.add(n);names.set(v.getId(),n)}};G.scrub_=(b,c,only)=>c+(!only&&b.getNextBlock()?G.blockToCode(b.getNextBlock()):'');G.finish=c=>c;
// Detached value blocks stay on the canvas until connected to a statement.
G.scrubNakedValue = () => '';
B.Msg.LISTS_CREATE_WITH_INPUT_WITH = 'Таблица';
B.Msg.LISTS_CREATE_EMPTY_TITLE = 'Пустая таблица';
const defs=[
['lua_print','вывести %1',[{type:'input_value',name:'X'}],null,210],
['lua_input','прочитать строку',[], 'String',210],
['lua_number','число из %1',[{type:'input_value',name:'X'}],'Number',230],
['lua_repeat','повторить %1 раз %2',[{type:'input_value',name:'N'},{type:'input_statement',name:'BODY'}],null,120],
['lua_while','пока %1 выполнять %2',[{type:'input_value',name:'COND'},{type:'input_statement',name:'BODY'}],null,120],
['lua_if','если %1 то %2 иначе %3',[{type:'input_value',name:'COND'},{type:'input_statement',name:'YES'},{type:'input_statement',name:'NO'}],null,120],
['lua_table','таблица %1 %2 %3',[{type:'input_value',name:'A'},{type:'input_value',name:'B'},{type:'input_value',name:'C'}],'Array',260],
['lua_get','из таблицы %1 элемент %2',[{type:'input_value',name:'T'},{type:'input_value',name:'I'}],'Any',260],
['lua_length','длина %1',[{type:'input_value',name:'X'}],'Number',260],
['lua_concat','соединить %1 и %2',[{type:'input_value',name:'A'},{type:'input_value',name:'B'}],'String',160]];

const V=name=>({type:'input_value',name}), S=name=>({type:'input_statement',name}), F=(name,text)=>({type:'field_input',name,text}), VAR={type:'field_variable',name:'VAR',variable:'value'};
defs.push(
['lua_local','локальная переменная %1 = %2',[VAR,V('X')],null,330],
['lua_def','функция %1 аргументы %2 выполнить %3',[F('NAME','calculate'),F('PARAMS','x'),S('BODY')],null,290],
['lua_arg','значение имени %1',[F('NAME','x')],'Any',290],
['lua_return','вернуть %1',[V('X')],null,290],
['lua_call0','вызвать %1',[F('NAME','calculate')],'Any',290],
['lua_call1','вызвать %1 аргумент %2',[F('NAME','calculate'),V('A')],'Any',290],
['lua_call2','вызвать %1 аргументы %2 %3',[F('NAME','calculate'),V('A'),V('B')],'Any',290],
['lua_call_stmt','выполнить вызов %1',[V('X')],null,290],
['lua_empty','пустая таблица {}',[],'Array',260],
['lua_set','в таблице %1 ключ %2 = %3',[V('T'),V('I'),V('X')],null,260],
['lua_append','добавить в таблицу %1 значение %2',[V('T'),V('X')],null,260],
['lua_remove','удалить из таблицы %1 индекс %2',[V('T'),V('I')],null,260],
['lua_each','для индекса %1 и значения %2 в %3 выполнить %4',[F('K','i'),F('NAME','item'),V('T'),S('BODY')],null,120],
['lua_pairs','для ключа %1 и значения %2 в %3 выполнить %4',[F('K','key'),F('NAME','value'),V('T'),S('BODY')],null,120],
['lua_require','подключить модуль %1',[V('X')],'Any',200],
['lua_math','математика %1 от %2',[{type:'field_dropdown',name:'OP',options:[['корень','sqrt'],['модуль','abs'],['округлить вниз','floor'],['округлить вверх','ceil'],['синус','sin'],['косинус','cos']]},V('X')],'Number',230],
['lua_random','случайное целое от %1 до %2',[V('A'),V('B')],'Number',230],
['lua_string','текст %1 значение %2',[{type:'field_dropdown',name:'OP',options:[['верхний регистр','upper'],['нижний регистр','lower'],['длина в байтах','len'],['обратить','reverse']]},V('X')],'Any',160],
['lua_sort','сортировать таблицу %1',[V('T')],null,260],
['lua_join','соединить элементы %1 разделителем %2',[V('T'),V('X')],'String',260],
['lua_member','поле %1 объекта %2',[F('NAME','value'),V('T')],'Any',260]
);

B.defineBlocksWithJsonArray(defs.map(([type,message0,args0,output,colour])=>({type,message0:HSLocale.t(message0),args0,colour,...(output?{output:output==='Any'?null:output}:{previousStatement:null,nextStatement:null})})));
// Preserve legacy three-slot tables; use Blockly's native list mutator for new tables.
defs.push(['lists_create_with','таблица с произвольным количеством элементов',[],'Array',260]);
const g=G.forBlock;g.lists_create_with=b=>['{'+Array.from({length:b.itemCount_},(_,i)=>val(b,'ADD'+i)).join(', ')+'}',0];g.math_number=b=>[String(b.getFieldValue('NUM')),0];g.text=b=>['"'+String(b.getFieldValue('TEXT')).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/\r/g,'\\r').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,c=>'\\'+String(c.charCodeAt(0)).padStart(3,'0'))+'"',0];g.logic_boolean=b=>[b.getFieldValue('BOOL')==='TRUE'?'true':'false',0];g.variables_get=b=>[id(b),0];g.variables_set=b=>id(b)+' = '+val(b,'VALUE')+'\n';g.math_arithmetic=b=>['('+val(b,'A','0')+' '+({ADD:'+',MINUS:'-',MULTIPLY:'*',DIVIDE:'/',POWER:'^'}[b.getFieldValue('OP')])+' '+val(b,'B','0')+')',0];g.logic_compare=b=>['('+val(b,'A')+' '+({EQ:'==',NEQ:'~=',LT:'<',LTE:'<=',GT:'>',GTE:'>='}[b.getFieldValue('OP')])+' '+val(b,'B')+')',0];g.lua_print=b=>'print('+val(b,'X')+')\n';g.lua_input=()=>['io.read()',0];g.lua_number=b=>['tonumber('+val(b,'X')+')',0];g.lua_repeat=b=>'for _i = 1, '+val(b,'N','0')+' do\n'+body(b,'BODY')+'end\n';g.lua_while=b=>'while '+val(b,'COND','false')+' do\n'+body(b,'BODY')+'end\n';g.lua_if=b=>'if '+val(b,'COND','false')+' then\n'+body(b,'YES')+'else\n'+body(b,'NO')+'end\n';g.lua_table=b=>['{'+['A','B','C'].map(n=>val(b,n)).join(', ')+'}',0];g.lua_get=b=>['('+val(b,'T','{}')+')['+val(b,'I','1')+']',0];g.lua_length=b=>['#('+val(b,'X','{}')+')',0];g.lua_concat=b=>['(tostring('+val(b,'A')+') .. tostring('+val(b,'B')+'))',0];

const field=(b,n)=>safeName(b.getFieldValue(n));const params=b=>{const a=String(b.getFieldValue('PARAMS')).split(',').map(x=>x.trim()).filter(Boolean).map(safeName);if(new Set(a).size!==a.length)throw Error('Повторяющиеся аргументы функции');return a.join(', ')};
g.lua_local=b=>'local '+id(b)+' = '+val(b,'X')+'\n';
g.lua_def=b=>'function '+field(b,'NAME')+'('+params(b)+')\n'+body(b,'BODY')+'end\n';
g.lua_arg=b=>[field(b,'NAME'),0];
g.lua_return=b=>['lua_return'].includes(b.getNextBlock()?.type)?'do return '+val(b,'X')+' end\n':'do return '+val(b,'X')+' end\n';
for(let i=0;i<=2;i++)g['lua_call'+i]=b=>[field(b,'NAME')+'('+['A','B'].slice(0,i).map(n=>val(b,n)).join(', ')+')',0];
g.lua_call_stmt=b=>{const x=b.getInputTargetBlock('X');if(!x||!/^lua_call[012]$/.test(x.type))throw Error('Вставьте блок вызова функции');return val(b,'X')+'\n'};
g.lua_empty=()=>['{}',0];g.lua_set=b=>'('+val(b,'T','{}')+')['+val(b,'I','1')+'] = '+val(b,'X')+';\n';
g.lua_append=b=>'table.insert('+val(b,'T','{}')+', '+val(b,'X')+')\n';
g.lua_remove=b=>'table.remove('+val(b,'T','{}')+', '+val(b,'I','1')+')\n';
for(const [t,fn] of [['lua_each','ipairs'],['lua_pairs','pairs']])g[t]=b=>'for '+field(b,'K')+', '+field(b,'NAME')+' in '+fn+'('+val(b,'T','{}')+') do\n'+body(b,'BODY')+'end\n';
g.lua_require=b=>['require('+val(b,'X','""')+')',0];
g.lua_math=b=>['math.'+b.getFieldValue('OP')+'('+val(b,'X','0')+')',0];
g.lua_random=b=>['math.random('+val(b,'A','1')+', '+val(b,'B','10')+')',0];
g.lua_string=b=>['string.'+b.getFieldValue('OP')+'('+val(b,'X','""')+')',0];
g.lua_sort=b=>'table.sort('+val(b,'T','{}')+')\n';
g.lua_join=b=>['table.concat('+val(b,'T','{}')+', '+val(b,'X','""')+')',0];
g.lua_member=b=>['('+val(b,'T','{}')+').'+field(b,'NAME'),0];

const cat=(name,types)=>({kind:'category',...HSLocale.categoryInfo(name),colour:({'Ввод и вывод':'#579ddd','Математика':'#60b77e','Управление':'#d3b44e','Текст':'#ad83d5','Коллекции':'#d17eaa','Локальные переменные':'#c78b52','Функции':'#aa76cb','Библиотеки':'#7694b7'})[name],contents:types.map(type=>({kind:'block',type}))});const theme=Blockly.Theme.defineTheme('hybridLua',{base:Blockly.Themes.Classic,componentStyles:{workspaceBackgroundColour:'#171d28',toolboxBackgroundColour:'#242c3a',toolboxForegroundColour:'#e5eaf4',flyoutBackgroundColour:'#303a4a',flyoutForegroundColour:'#fff',scrollbarColour:'#67758a',insertionMarkerColour:'#fff',insertionMarkerOpacity:.35}});const ws=B.inject('canvas',{theme,renderer:'geras',media:'node_modules/blockly/media/',toolbox:{kind:'categoryToolbox',contents:[{kind:'category',...HSLocale.categoryInfo('Переменные'),custom:'VARIABLE'},cat('Локальные переменные',['lua_local','lua_arg']),cat('Ввод и вывод',['lua_print','lua_input','lua_number']),cat('Математика',['math_number','math_arithmetic','lua_math','lua_random']),cat('Управление',['logic_boolean','logic_compare','lua_if','lua_repeat','lua_while','lua_each','lua_pairs']),cat('Текст',['text','lua_concat','lua_string']),cat('Коллекции',['lists_create_with','lua_table','lua_empty','lua_get','lua_set','lua_length','lua_append','lua_remove','lua_sort','lua_join','lua_member']),cat('Функции',['lua_def','lua_arg','lua_return','lua_call0','lua_call1','lua_call2','lua_call_stmt']),cat('Библиотеки',['lua_require'])]},zoom:{controls:false,wheel:true,startScale:.9,minScale:.3,maxScale:2},trashcan:false,move:{scrollbars:true,drag:true,wheel:false},grid:{spacing:24,length:2,colour:'#354155',snap:false}});const $=id=>document.getElementById(id),key='hs-lua-draft';const code=()=>G.workspaceToCode(ws);const snapshot=()=>({version:1,language:'lua',workspace:B.serialization.workspaces.save(ws)});function load(d){if(d.language&&d.language!=='lua')throw Error('Это не проект Lua');if(!d.workspace){if(d.version)throw Error('Это не проект Lua');d={workspace:d}}const probe=new B.Workspace();try{B.serialization.workspaces.load(d.workspace,probe)}finally{probe.dispose()}const backup=snapshot();try{B.serialization.workspaces.load(d.workspace,ws)}catch(e){B.serialization.workspaces.load(backup.workspace,ws);throw e}}function refresh(){try{$('code').textContent=G.workspaceToCode(ws);$('status').textContent='';$('autosave').textContent=HSLocale.t('Автосохранено');localStorage.setItem(key,JSON.stringify(snapshot()))}catch(e){$('status').textContent=e.message}}try{const s=localStorage.getItem(key);if(s)load(JSON.parse(s))}catch(e){$('status').textContent=e.message}ws.addChangeListener(e=>{if(!e.isUiEvent)refresh()});refresh();new ResizeObserver(()=>B.svgResize(ws)).observe($('canvas'));function download(name,text){const u=URL.createObjectURL(new Blob([text],{type:'text/plain'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}$('new').onclick=async()=>{if(await studio.confirm('Очистить текущий черновик Lua?')){ws.clear();refresh()}};$('save').onclick=()=>download('project.lua.hybrid.json',JSON.stringify(snapshot(),null,2));$('export').onclick=()=>download('main.lua',G.workspaceToCode(ws));$('open').onclick=()=>$('file').click();$('file').onchange=async()=>{try{load(JSON.parse(await $('file').files[0].text()));refresh()}catch(e){await studio.alert(e.message)}finally{$('file').value=''}};$('run').onclick=async()=>{try{$('terminal').textContent='';$('run').disabled=true;if(!await studio.run(G.workspaceToCode(ws),'lua'))$('run').disabled=false}catch(e){$('terminal').textContent=e.message;$('run').disabled=false}};studio.output(s=>{$('terminal').textContent+=s;$('terminal').scrollTop=$('terminal').scrollHeight});studio.done(()=>{$('run').disabled=false});$('stop').onclick=()=>studio.stop();$('stdin').onsubmit=e=>{e.preventDefault();studio.input(e.target.querySelector('input').value);e.target.querySelector('input').value=''};
$('undo').onclick=()=>ws.undo(false);$('redo').onclick=()=>ws.undo(true);$('copy').onclick=()=>navigator.clipboard.writeText(code());$('demo').onclick=async()=>{if(await studio.confirm('Заменить черновик примером?')){load({blocks:{languageVersion:0,blocks:[{type:'lua_print',x:40,y:40,inputs:{X:{block:{type:'text',fields:{TEXT:'Привет, Lua!'}}}}}]}});refresh()}};function outline(){$('outline').replaceChildren();for(const b of ws.getTopBlocks(true)){const x=document.createElement('button');x.textContent=b.toString(60);x.onclick=()=>{ws.centerOnBlock(b.id);b.select()};$('outline').append(x)}}$('outlineToggle').onclick=()=>{$('outline').hidden=!$('outline').hidden;outline()};ws.addChangeListener(e=>{if(!e.isUiEvent)outline()});const catalog=[...defs.map(([type,label])=>({type,label:label.replace(/%\d+/g,'□'),keywords:label})),...Object.entries({math_number:'число',math_arithmetic:'арифметика сложить умножить',text:'строка текст',logic_boolean:'истина ложь',logic_compare:'сравнить',variables_get:'получить переменную',variables_set:'присвоить переменной'}).map(([type,label])=>({type,label,keywords:label}))];
const aliases={lists_create_with:'создать таблицу массив список элементы произвольное количество list array',lua_append:'добавить в массив список таблицу append insert push',lua_remove:'удалить элемент массива списка таблицы remove',lua_sort:'сортировать массив список таблицу sort',lua_length:'длина размер количество элементов length len',lua_each:'перебрать массив список таблицу цикл foreach ipairs',lua_pairs:'перебрать ключи словарь pairs',lua_get:'получить элемент индекс массива таблицы',lua_set:'изменить элемент таблицы ключ',lua_def:'создать функцию function',lua_return:'вернуть результат return',lua_require:'импорт подключить библиотеку модуль require',lua_print:'вывести напечатать print',lua_number:'преобразовать в число tonumber',lua_input:'ввод прочитать input',lua_random:'рандом случайное число random',lua_local:'локальная переменная local'};
for(const d of catalog)d.keywords+=' '+(aliases[d.type]||'');
function luaRows(owner,target){
 const rows=[],locals=new Map(),visible=new Map(),functions=new Map();
 const add=(type,label,fields={},inputs={},keywords='')=>rows.push({type,label,fields,inputs,keywords:label+' '+keywords});
 const variable=b=>ws.getVariableMap().getVariableById(b.getFieldValue('VAR'));
 const infer=b=>{if(!b)return '';if(['lists_create_with','lua_table','lua_empty'].includes(b.type))return 'Array';if(['text','lua_concat','lua_input','lua_join'].includes(b.type))return 'String';if(['math_number','math_arithmetic','lua_number','lua_math','lua_random','lua_length'].includes(b.type))return 'Number';return ''};
 // Walk preceding statements in each enclosing lexical chain, not sibling branches.
 let cursor=owner;
 if(target===owner?.nextConnection&&owner?.type==='lua_local'){const v=variable(owner);if(v)locals.set(v.name,{v,type:infer(owner.getInputTargetBlock('X'))})}
 while(cursor){
  for(let prev=cursor.getPreviousBlock();prev;prev=prev.getPreviousBlock()){
   if(prev.type==='lua_local'||prev.type==='variables_set'){const v=variable(prev);if(v&&!locals.has(v.name))locals.set(v.name,{v,type:infer(prev.getInputTargetBlock(prev.type==='lua_local'?'X':'VALUE'))})}
  }
  const outer=cursor.getSurroundParent();
  if(outer?.type==='lua_def')for(const n of String(outer.getFieldValue('PARAMS')).split(',').map(x=>x.trim()).filter(Boolean))if(!locals.has(n))locals.set(n,{name:n});
  if(['lua_each','lua_pairs'].includes(outer?.type))for(const k of ['K','NAME']){const n=outer.getFieldValue(k);if(!locals.has(n))locals.set(n,{name:n})}
  cursor=outer;
 }
 if(owner?.type==='lua_def' && target===owner.getInput('BODY').connection){
  for(const name of owner.getFieldValue('PARAMS').split(',').map(s=>s.trim()).filter(Boolean)){
   add('lua_return','Вернуть '+name,{}, {X:{type:'lua_arg',fields:{NAME:name}}},'возврат результата return');
  }
 }
 const all=ws.getAllBlocks(false);
 for(const b of all)if(b.type==='variables_set'&&!b.getSurroundParent()){const v=variable(b);if(v&&!all.some(x=>x.type==='lua_local'&&x.getFieldValue('VAR')===v.getId()))visible.set(v.name,{v,type:infer(b.getInputTargetBlock('VALUE'))})}
 for(const [n,v] of locals)visible.set(n,v);
 for(const [n,v] of visible){
  const node=v.v?{type:'variables_get',fields:{VAR:v.v.getId()}}:{type:'lua_arg',fields:{NAME:n}};
  add(node.type,'Получить '+n,node.fields,{},'переменная аргумент значение');
  add('lua_print','Вывести '+n,{}, {X:node},'print');
  if(v.type==='Array'){
   for(const [t,label,slot] of [['lua_append','Добавить в '+n,'T'],['lua_remove','Удалить из '+n,'T'],['lua_sort','Сортировать '+n,'T'],['lua_get','Элемент '+n,'T'],['lua_length','Длина '+n,'X'],['lua_each','Перебрать '+n,'T']])add(t,label,{}, {[slot]:node},aliases[t]);
  }
 }
 for(const b of all)if(b.type==='lua_def'&&!b.getSurroundParent()){
  const n=b.getFieldValue('NAME'),arity=String(b.getFieldValue('PARAMS')).split(',').filter(x=>x.trim()).length;
  if(arity<=2&&!functions.has(n)){functions.set(n,true);add('lua_call'+arity,'Вызвать '+n+' ('+b.getFieldValue('PARAMS')+')',{NAME:n},{},'функция вызов результат');add('lua_call_stmt','Выполнить '+n,{}, {X:{type:'lua_call'+arity,fields:{NAME:n}}},'функция вызов')}
 }
 return rows;
}
function choices(q,host,target,owner){
 if(host.classList.contains('workflowList'))HSContextPreview.clearRows();host.replaceChildren();
 const contextual=luaRows(owner,target),pool=[...contextual,...catalog];
 const query=q.trim();
 const ranked=query?HSSearch.rank(q,pool):HSContextIntent.rank(pool,owner,target);
 const probe=new B.Workspace(),checker=ws.connectionChecker;
 try{
 for(const d of ranked){
  const sample=probe.newBlock(d.type);
  const actual=target||freeSockets(owner).find(t=>{const c=t.type===B.ConnectionType.INPUT_VALUE?sample.outputConnection:sample.previousConnection;return c&&ws.connectionChecker.doTypeChecks(t,c)});const c=actual?.type===B.ConnectionType.INPUT_VALUE?sample.outputConnection:sample.previousConnection;
  let ok=!target||!!c;
  if(ok&&target){const a=target.getCheck(),b=c.getCheck();ok=!a||!b||a.some(x=>b.includes(x))}
  sample.dispose();if(!ok)continue;
  const x=document.createElement('button');x.textContent=d.label;
  if(host.classList.contains('workflowList')){x.className='workflowChoice';const title=document.createElement('strong'),detail=document.createElement('small');title.textContent=d.label;detail.textContent=contextual.includes(d)?HSLocale.t('По контексту программы'):HSLocale.t('Блок Lua');x.replaceChildren(title,detail);HSContextPreview.attach(B,ws,x,d)}
  x.onclick=()=>{
   const target=actual;if(target&&(target.isConnected()||target.getSourceBlock().isDisposed()))return;
   const made=[];const group=B.Events.getGroup();B.Events.setGroup(true);
   try{
    function build(node){const b=ws.newBlock(node.type);made.push(b);for(const [k,v] of Object.entries(node.fields||{}))b.setFieldValue(v,k);b.initSvg();for(const [k,v] of Object.entries(node.inputs||{})){const child=build(v);b.getInput(k).connection.connect(child.outputConnection)}b.render();return b}
    const b=build(d);
    if(target){const c=target.type===B.ConnectionType.INPUT_VALUE?b.outputConnection:b.previousConnection;if(!checker.canConnect(target,c,false))throw Error('Блок не подходит к разъёму');target.connect(c)}
    else{const m=ws.getMetrics();b.moveBy(m.viewLeft/ws.scale+40,m.viewTop/ws.scale+40)}
    b.select();host.closest('.workflowPanel')?.remove();refresh();scheduleMarkers();
   }catch(e){for(const b of made.reverse())if(!b.isDisposed())b.dispose(false);$('status').textContent=e.message}
   finally{B.Events.setGroup(group||false)}
  };host.append(host.classList.contains("workflowList")?HSBlockHelp.row(x,B,d,d.label,"lua"):x)
 }
 }finally{probe.dispose()}
}
$('search').oninput=()=>{if($('search').value.trim())choices($('search').value,$('results'),null,B.getSelected?.());else $('results').replaceChildren()};$('clearSearch').onclick=()=>{$('search').value='';$('search').oninput()};function freeSockets(b){return b?.workspace===ws?[...b.inputList.map(i=>i.connection),b.nextConnection].filter(c=>c&&!c.isConnected()):[]}
let markers=[],frame;
function closePicker(){HSContextPreview.clearRows();document.querySelector('.workflowPanel')?.remove();scheduleMarkers()}
function socketLabel(b,c){if(c===b.nextConnection)return 'Следующее действие';const n=b.inputList.find(x=>x.connection===c)?.name||'';if(/^ADD\d+$/.test(n))return 'Элемент '+(Number(n.slice(3))+1);return ({X:'Значение',VALUE:'Значение',A:'Первый аргумент',B:'Второй аргумент',T:'Таблица',I:'Индекс или ключ',BODY:'Тело',IF0:'Условие',DO0:'Действия'})[n]||'Свободный разъём'}
function picker(target=null,b=B.getSelected?.()){closePicker();const p=document.createElement('section');p.className='workflowPanel luaPicker';const targets=freeSockets(b),select=document.createElement('select');for(const [i,c] of targets.entries())select.add(new Option(socketLabel(b,c),i));select.add(new Option(HSLocale.t('Отдельный блок'),-1));select.value=String(target?targets.indexOf(target):targets.length?0:-1);const q=document.createElement('input'),list=document.createElement('div'),close=document.createElement('button'),h=document.createElement('header'),title=document.createElement('strong');title.textContent='CONTEXT[KOE] · Lua';close.textContent='×';close.title='Закрыть';close.onclick=closePicker;h.append(title,close);q.placeholder='Что хочешь сделать?';list.className='workflowList';p.append(h,select,q,list);document.body.append(p);let index=0;function render(){choices(q.value,list,targets[Number(select.value)],Number(select.value)===-1?null:b);HSContextPreview.updateEmpty(list,q,select.value!=='-1');index=0;highlight()}function highlight(){Array.from(list.children).forEach((el,i)=>(el.querySelector('.workflowChoice')||el).classList.toggle('current',i===index))}q.oninput=select.onchange=render;p.onkeydown=e=>{if(e.target===select||!list.querySelector('.workflowChoice'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();index=Math.max(0,Math.min(list.children.length-1,index+(e.key==='ArrowDown'?1:-1)));highlight();list.children[index]?.scrollIntoView({block:'nearest'})}if(e.key==='Enter'&&e.target===q){e.preventDefault();(list.children[index]?.querySelector('.workflowChoice')||list.children[index])?.click()}};render();q.focus();scheduleMarkers()}
function drawMarkers(){markers.forEach(m=>m.remove());markers=[];if(document.querySelector('.workflowPanel'))return;const b=B.getSelected?.(),wrap=$('canvasWrap'),bounds=wrap.getBoundingClientRect(),matrix=ws.getCanvas().getScreenCTM();if(!matrix)return;for(const c of freeSockets(b)){const xy=c.getPosition?.()||{x:c.x,y:c.y};if(!Number.isFinite(xy.x)||!Number.isFinite(xy.y))continue;const p=ws.getParentSvg().createSVGPoint();p.x=xy.x;p.y=xy.y;const pos=p.matrixTransform(matrix);if(pos.x<bounds.left+10||pos.x>bounds.right-15||pos.y<bounds.top+10||pos.y>bounds.bottom-15)continue;const m=document.createElement('button');m.className='workflowMarker';m.textContent='+';m.title='Подобрать блок';m.style.left=pos.x-bounds.left+'px';m.style.top=pos.y-bounds.top+'px';m.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();picker(c,b)};m.onclick=e=>{if(e.detail===0)picker(c,b)};wrap.append(m);markers.push(m)}}
function scheduleMarkers(){cancelAnimationFrame(frame);frame=requestAnimationFrame(drawMarkers)}
ws.addChangeListener(scheduleMarkers);new ResizeObserver(scheduleMarkers).observe($('canvasWrap'));$('canvasWrap').addEventListener('wheel',scheduleMarkers);$('smart').onclick=()=>picker();document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.code==='Space'){e.preventDefault();picker()}if(e.key==='Escape')closePicker()});window.koeOpen=picker;scheduleMarkers();