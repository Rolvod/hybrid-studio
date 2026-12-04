const $=id=>document.getElementById(id);
const G=python.pythonGenerator, O=python.Order;
if (Blockly.Msg && Blockly.Msg.LANG === undefined) { /* locale loaded by script */ }
// Electron does not implement window.prompt. Use Blockly's dialog adapter.
Blockly.dialog.setPrompt((message, defaultValue, callback) => {
 // Wait until Blockly finishes handling the toolbox click and restores focus.
 setTimeout(() => {
 const dialog = document.createElement('dialog');
 dialog.style.cssText = 'background:#202735;color:#e5eaf4;border:1px solid #46536a;border-radius:12px;padding:22px;min-width:320px';
 const form = document.createElement('form'); form.style.cssText='display:flex;flex-direction:column;gap:12px';
 const label = document.createElement('label'); label.textContent=message;
 const input = document.createElement('input'); input.type='text'; input.autofocus=true; input.value=defaultValue ?? ''; input.style.width='100%'; label.append(document.createElement('br'),input);
 const actions=document.createElement('div'); actions.style.cssText='display:flex;justify-content:flex-end;gap:8px';
 const cancel=document.createElement('button'); cancel.type='button'; cancel.textContent='Отмена';
 const ok=document.createElement('button'); ok.type='submit'; ok.textContent='OK';
 actions.append(cancel,ok); form.append(label,actions); dialog.append(form); document.body.append(dialog);
 // Keep Blockly's document-level shortcuts and pointer handlers out of the dialog.
 for(const type of ['keydown','keyup','keypress','pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','touchend','contextmenu','wheel']) {
   dialog.addEventListener(type,e=>e.stopPropagation());
 }
 let finished=false;
 function finish(value){if(finished)return;finished=true;dialog.close();dialog.remove();setTimeout(()=>callback(value),0);}
 form.addEventListener('submit',e=>{e.preventDefault();finish(input.value);});
 cancel.onclick=()=>finish(null); dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null);});
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish(null);}});
 dialog.showModal();
 requestAnimationFrame(()=>{if(!finished){input.focus({preventScroll:true});input.select();}});
 },0);
});
const specs=[];
function add(cat,type,label,args,output,code,keywords=''){
 const colour=({Переменные:35,Математика:135,Логика:65,Циклы:165,Строки:260,Списки:320,Функции:285,Ввод:210,Словари:300,Файлы:190,Библиотеки:220,Дополнительно:0,'Локальные переменные':35,'Множества и кортежи':175,'Встроенные функции':115,'Исключения':15})[cat]??210;
 const def={type,message0:label,args0:args,colour,tooltip:keywords||label,inputsInline:true};
 if(output)def.output=null;else{def.previousStatement=null;def.nextStatement=null;}
 Blockly.defineBlocksWithJsonArray([def]);specs.push({cat,type,label,keywords});
 G.forBlock[type]=(b,g)=>{const v=(n,d='None')=>g.valueToCode(b,n,O.NONE)||d;const f=n=>b.getFieldValue(n);const s=n=>g.statementToCode(b,n)||'    pass\n';const name=n=>g.getVariableName(f(n));const r=code(v,f,s,name);return output?[r,O.ATOMIC]:r+'\n';};
}
const V=name=>({type:'input_value',name}), S=name=>({type:'input_statement',name}), F=(name,text)=>({type:'field_input',name,text}), D=(name,options)=>({type:'field_dropdown',name,options}), N=(name,variable='x')=>({type:'field_variable',name,variable});
add('Переменные','hs_change','изменить %1 %2 на %3',[N('VAR'),D('OP',[['прибавить','+='],['отнять','-='],['умножить','*='],['разделить','/=']]),V('X')],false,(v,f,s,n)=>`${n('VAR')} ${f('OP')} ${v('X','0')}`,'увеличить уменьшить плюс минус +=');
add('Ввод','hs_print','вывести %1',[V('X')],false,v=>`print(${v('X')})`,'print печать показать');
add('Ввод','hs_input','ввести %1 с подсказкой %2',[D('TYPE',[['текст','str'],['целое число','int'],['дробное число','float']]),V('X')],true,(v,f)=>f('TYPE')==='str'?`input(${v('X','""')})`:`${f('TYPE')}(input(${v('X','""')}))`,'input ввод число');
add('Математика','hs_math','%1 %2 %3',[V('A'),D('OP',[['+','+'],['−','-'],['×','*'],['÷','/'],['остаток','%'],['целое деление','//'],['степень','**']]),V('B')],true,(v,f)=>`(${v('A','0')} ${f('OP')} ${v('B','1')})`,'арифметика сложить вычесть остаток');
add('Математика','hs_unary','%1 от %2',[D('OP',[['модуль','abs'],['округлить','round'],['сумма','sum'],['максимум','max'],['минимум','min']]),V('X')],true,(v,f)=>`${f('OP')}(${v('X','0')})`,'максимальное минимальное число');
add('Логика','hs_even','%1 является чётным',[V('X')],true,v=>`(${v('X','0')} % 2 == 0)`,'четное остаток');
add('Логика','hs_in','%1 содержится в %2',[V('A'),V('B')],true,v=>`(${v('A')} in ${v('B','[]')})`,'in поиск');
add('Циклы','hs_foreach','для каждого %1 в %2 выполнить %3',[N('VAR','item'),V('X'),S('BODY')],false,(v,f,s,n)=>`for ${n('VAR')} in ${v('X','[]')}:\n${s('BODY').trimEnd()}`,'for перебор списка');
add('Циклы','hs_range','диапазон от %1 до %2 шаг %3',[V('A'),V('B'),V('C')],true,v=>`range(${v('A','0')}, ${v('B','10')}, ${v('C','1')})`,'range');
add('Списки','hs_len','количество элементов в %1',[V('X')],true,v=>`len(${v('X','[]')})`,'длина len размер');
add('Списки','hs_index','элемент %1 с индексом %2',[V('X'),V('I')],true,v=>`(${v('X','[]')})[${v('I','0')}]`,'индекс получить элемент');
add('Списки','hs_setindex','в %1 по индексу %2 записать %3',[V('X'),V('I'),V('Y')],false,v=>`(${v('X','[]')})[${v('I','0')}] = ${v('Y')}`,'изменить элемент');
add('Списки','hs_listop','в списке %1 %2 %3',[V('X'),D('OP',[['добавить','append'],['удалить значение','remove'],['расширить','extend']]),V('Y')],false,(v,f)=>`(${v('X','[]')}).${f('OP')}(${v('Y')})`,'append remove extend');
add('Списки','hs_sort','%1 список %2',[D('OP',[['сортировать','sort'],['развернуть','reverse'],['очистить','clear']]),V('X')],false,(v,f)=>`(${v('X','[]')}).${f('OP')}()`,'sort reverse clear');
add('Списки','hs_pop','удалить и получить из %1 индекс %2',[V('X'),V('I')],true,v=>`(${v('X','[]')}).pop(${v('I','-1')})`,'pop');
add('Строки','hs_textop','%1 у текста %2',[D('OP',[['убрать пробелы','strip'],['верхний регистр','upper'],['нижний регистр','lower'],['разделить на слова','split'],['сделать заглавной','capitalize']]),V('X')],true,(v,f)=>`(${v('X','""')}).${f('OP')}()`,'strip split upper lower');
add('Строки','hs_replace','в %1 заменить %2 на %3',[V('X'),V('A'),V('B')],true,v=>`(${v('X','""')}).replace(${v('A','""')}, ${v('B','""')})`,'replace');
add('Строки','hs_textarg','%1 в тексте %2 аргумент %3',[D('OP',[['найти','find'],['посчитать','count'],['разделить по','split'],['начинается с','startswith'],['заканчивается на','endswith']]),V('X'),V('Y')],true,(v,f)=>`(${v('X','""')}).${f('OP')}(${v('Y','""')})`,'поиск строк');
add('Ввод','hs_cast','преобразовать %1 в %2',[V('X'),D('TYPE',[['целое','int'],['дробное','float'],['текст','str'],['логическое','bool'],['список','list'],['множество','set'],['кортеж','tuple']])],true,(v,f)=>`${f('TYPE')}(${v('X')})`,'тип данных int float str');
add('Функции','hs_return','вернуть %1',[V('X')],false,v=>`return ${v('X')}`,'return результат');
add('Словари','hs_dict','пустой словарь',[],true,()=>`{}`,'dict');
add('Словари','hs_dictget','из словаря %1 получить ключ %2',[V('X'),V('K')],true,v=>`(${v('X','{}')}).get(${v('K')})`,'get ключ');
add('Словари','hs_dictset','в словарь %1 ключ %2 значение %3',[V('X'),V('K'),V('Y')],false,v=>`(${v('X','{}')})[${v('K')}] = ${v('Y')}`,'dict добавить');
add('Библиотеки','hs_import','импортировать модуль %1',[F('NAME','math')],false,(v,f)=>`import ${f('NAME')}`,'import');
add('Библиотеки','hs_mathlib','%1 числа %2',[D('OP',[['корень','sqrt'],['синус','sin'],['косинус','cos'],['вниз','floor'],['вверх','ceil']]),V('X')],true,(v,f)=>{G.definitions_['import_math']='import math';return `math.${f('OP')}(${v('X','0')})`},'math sqrt sin');
add('Библиотеки','hs_random','случайное целое от %1 до %2',[V('A'),V('B')],true,v=>{G.definitions_['import_random']='import random';return `random.randint(${v('A','0')}, ${v('B','10')})`},'random randint');
add('Файлы','hs_read','прочитать текст файла %1',[V('X')],true,v=>{G.definitions_['pathlib']='from pathlib import Path';return `Path(${v('X','"file.txt"')}).read_text(encoding="utf-8")`},'read файл');
add('Файлы','hs_write','записать текст %1 в файл %2',[V('X'),V('Y')],false,v=>{G.definitions_['pathlib']='from pathlib import Path';return `Path(${v('Y','"file.txt"')}).write_text(str(${v('X')}), encoding="utf-8")`},'write файл');
add('Дополнительно','hs_raw','Python команда %1',[F('CODE','pass')],false,(v,f)=>f('CODE'),'ручной код');
add('Дополнительно','hs_expr','Python выражение %1',[F('CODE','None')],true,(v,f)=>`(${f('CODE')})`,'ручной код');
// Local variables are deliberately not registered in Blockly's global variable map.
const localTypes=['hs_local_set','hs_local_get','hs_local_change'];
function localName(b){
 let p=b.getSurroundParent();
 while(p && !['procedures_defreturn','procedures_defnoreturn'].includes(p.type))p=p.getSurroundParent();
 if(!p)throw Error('Локальные переменные можно использовать только внутри функции.');
 const n=b.getFieldValue('NAME').trim();
 if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(n)||'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' ').includes(n))throw Error('Недопустимое имя локальной переменной: '+n);
 // Parameters already have names allocated by the Python generator.
 const args=p.getVars?.()||[];
 const idx=args.indexOf(n);
 if(idx>=0){const model=p.getVarModels?.()[idx];if(model)return G.getVariableName(model.getId());}
 return n;
}
add('Локальные переменные','hs_local_set','локальная %1 = %2',[F('NAME','s'),V('X')],false,()=>'', 'создать внутреннюю переменную local');
add('Локальные переменные','hs_local_get','локальная %1',[F('NAME','s')],true,()=>'', 'получить внутреннюю переменную local');
add('Локальные переменные','hs_local_change','локальная %1 %2 %3',[F('NAME','s'),D('OP',[['прибавить','+='],['отнять','-='],['умножить','*='],['разделить','/=']]),V('X')],false,()=>'', 'изменить внутреннюю переменную local');
G.forBlock.hs_local_set=(b,g)=>`${localName(b)} = ${g.valueToCode(b,'X',O.NONE)||'None'}\n`;
G.forBlock.hs_local_get=(b,g)=>[localName(b),O.ATOMIC];
G.forBlock.hs_local_change=(b,g)=>`${localName(b)} ${b.getFieldValue('OP')} ${g.valueToCode(b,'X',O.NONE)||'0'}\n`;

// v0.3: Python catalog. Expressions use conservative parentheses for precedence.
add('Ввод','hs_intinput','ввести целое число с подсказкой %1',[V('X')],true,v=>`int(input(${v('X','""')}))`,'input int число целое ввод');
add('Ввод','hs_floatinput','ввести дробное число с подсказкой %1',[V('X')],true,v=>`float(input(${v('X','""')}))`,'input float вещественное');
add('Математика','hs_rounddigits','округлить %1 до %2 знаков',[V('X'),V('N')],true,v=>`round(${v('X','0')}, ${v('N','2')})`,'round точность');
add('Математика','hs_divmod','частное и остаток %1 на %2',[V('A'),V('B')],true,v=>`divmod(${v('A','0')}, ${v('B','1')})`,'divmod');
add('Списки','hs_insert','в список %1 вставить %2 по индексу %3',[V('X'),V('Y'),V('I')],false,v=>`(${v('X','[]')}).insert(${v('I','0')}, ${v('Y')})`,'insert вставить');
add('Списки','hs_slice','срез %1 от %2 до %3 шаг %4',[V('X'),V('A'),V('B'),V('C')],true,v=>`(${v('X','[]')})[${v('A','')}:${v('B','')}:${v('C','1')}]`,'slice часть подсписок подстрока');
add('Списки','hs_sorted','отсортированная копия %1 порядок %2',[V('X'),D('REV',[['возрастание','False'],['убывание','True']])],true,(v,f)=>`sorted(${v('X','[]')}, reverse=${f('REV')})`,'sorted сортировка наоборот');
add('Списки','hs_listquery','%1 элемента %2 в списке %3',[D('OP',[['количество','count'],['индекс','index']]),V('Y'),V('X')],true,(v,f)=>`(${v('X','[]')}).${f('OP')}(${v('Y')})`,'count index найти');
add('Списки','hs_listcopy','копия списка %1',[V('X')],true,v=>`list(${v('X','[]')})`,'copy копировать');
add('Строки','hs_join','соединить строки %1 разделителем %2',[V('X'),V('Y')],true,v=>`(${v('Y','""')}).join(${v('X','[]')})`,'join объединить');
add('Строки','hs_textcheck','проверить текст %1 : %2',[V('X'),D('OP',[['только цифры','isdigit'],['только буквы','isalpha'],['буквы или цифры','isalnum'],['только пробелы','isspace']])],true,(v,f)=>`(${v('X','""')}).${f('OP')}()`,'isdigit isalpha проверка');
add('Словари','hs_dictpair','словарь с ключом %1 и значением %2',[V('K'),V('X')],true,v=>`{${v('K')}: ${v('X')}}`,'dict создать');
add('Словари','hs_dictview','получить %1 словаря %2',[D('OP',[['ключи','keys'],['значения','values'],['пары','items']]),V('X')],true,(v,f)=>`list((${v('X','{}')}).${f('OP')}())`,'keys values items');
add('Словари','hs_dictdel','удалить ключ %1 из словаря %2',[V('K'),V('X')],false,v=>`del (${v('X','{}')})[${v('K')}]`,'del удалить');
add('Словари','hs_dictdefault','из %1 ключ %2 иначе %3',[V('X'),V('K'),V('D')],true,v=>`(${v('X','{}')}).get(${v('K')}, ${v('D')})`,'get default');
add('Множества и кортежи','hs_collection','создать %1 из %2',[D('TYPE',[['множество','set'],['кортеж','tuple'],['список','list']]),V('X')],true,(v,f)=>`${f('TYPE')}(${v('X','[]')})`,'set tuple уникальные дубликаты');
add('Множества и кортежи','hs_setop','%1 %2 %3',[V('A'),D('OP',[['объединение','union'],['пересечение','intersection'],['разность','difference'],['симметрическая разность','symmetric_difference']]),V('B')],true,(v,f)=>`(${v('A','set()')}).${f('OP')}(${v('B','set()')})`,'union intersection difference');
add('Множества и кортежи','hs_setchange','в множестве %1 %2 %3',[V('X'),D('OP',[['добавить','add'],['удалить если есть','discard']]),V('Y')],false,(v,f)=>`(${v('X','set()')}).${f('OP')}(${v('Y')})`,'add discard');
add('Встроенные функции','hs_builtin','%1 коллекции %2',[D('OP',[['все истинны','all'],['хотя бы один истинен','any'],['обратный порядок','reversed'],['нумерация элементов','enumerate']]),V('X')],true,(v,f)=>`${f('OP')}(${v('X','[]')})`,'all any reversed enumerate');
add('Встроенные функции','hs_zip','объединить попарно %1 и %2',[V('A'),V('B')],true,v=>`list(zip(${v('A','[]')}, ${v('B','[]')}))`,'zip пары');
add('Встроенные функции','hs_type','имя типа значения %1',[V('X')],true,v=>`type(${v('X')}).__name__`,'type тип');
add('Исключения','hs_try','попробовать %1 при ошибке %2 выполнить %3',[S('BODY'),D('ERR',[['любая обычная ошибка','Exception'],['неверное значение','ValueError'],['неверный тип','TypeError'],['деление на ноль','ZeroDivisionError'],['нет файла','FileNotFoundError'],['нет индекса','IndexError'],['нет ключа','KeyError']]),S('HANDLER')],false,(v,f,s)=>`try:\n${s('BODY')}except ${f('ERR')}:\n${s('HANDLER').trimEnd()}`,'try except обработка ошибки');
add('Исключения','hs_raise','вызвать ошибку значения %1',[V('X')],false,v=>`raise ValueError(${v('X','"Ошибка"')})`,'raise');
add('Библиотеки','hs_choice','случайный элемент из %1',[V('X')],true,v=>{G.definitions_['import_random']='import random';return `random.choice(${v('X','[]')})`},'random choice');
add('Библиотеки','hs_shuffle','перемешать список %1',[V('X')],false,v=>{G.definitions_['import_random']='import random';return `random.shuffle(${v('X','[]')})`},'random shuffle');
add('Библиотеки','hs_mathconst','математическая константа %1',[D('X',[['π','pi'],['e','e']])],true,(v,f)=>{G.definitions_['import_math']='import math';return `math.${f('X')}`},'math pi');
// Local loop targets must not be registered as global Blockly variables.
add('Локальные переменные','hs_local_foreach','для каждого локального %1 в %2 выполнить %3',[F('NAME','item'),V('X'),S('BODY')],false,()=>'', 'локальный цикл перебор for');
G.forBlock.hs_local_foreach=(b,g)=>`for ${localName(b)} in ${g.valueToCode(b,'X',O.NONE)||'[]'}:\n${g.statementToCode(b,'BODY')||'    pass\n'}`;
const builtin={Математика:['math_number','math_arithmetic','math_single','math_round','math_number_property'],Логика:['controls_if','logic_compare','logic_operation','logic_negate','logic_boolean','logic_null'],Циклы:['controls_repeat_ext','controls_whileUntil','controls_for','controls_flow_statements'],Строки:['text','text_join','text_length','text_isEmpty'],Списки:['lists_create_with','lists_repeat','lists_length','lists_isEmpty','lists_getIndex','lists_setIndex']};
const cats=['Переменные','Локальные переменные','Ввод','Математика','Логика','Циклы','Строки','Списки','Словари','Множества и кортежи','Встроенные функции','Исключения','Функции','Файлы','Библиотеки','Дополнительно'];
const toolbox={kind:'categoryToolbox',contents:cats.map(c=>({kind:'category',name:c,...(c==='Переменные'?{custom:'VARIABLE'}:c==='Функции'?{custom:'PROCEDURE'}:{contents:[...(builtin[c]||[]),...specs.filter(x=>x.cat===c).map(x=>x.type)].map(type=>({kind:'block',type}))})})),};
// Custom dynamic categories retain Blockly's variable/function discovery.
toolbox.contents.splice(1,0,{kind:'category',name:'Изменение переменных',contents:[{kind:'block',type:'hs_change'}]});
toolbox.contents.splice(toolbox.contents.length-3,0,{kind:'category',name:'Возврат из функции',contents:[{kind:'block',type:'hs_return'}]});
const theme=Blockly.Theme.defineTheme('hybrid',{base:Blockly.Themes.Classic,componentStyles:{workspaceBackgroundColour:'#171d28',toolboxBackgroundColour:'#242c3a',toolboxForegroundColour:'#e5eaf4',flyoutBackgroundColour:'#303a4a',flyoutForegroundColour:'#fff',scrollbarColour:'#67758a',insertionMarkerColour:'#fff',insertionMarkerOpacity:.35}});
const ws=Blockly.inject('canvas',{toolbox,theme,oneBasedIndex:false,trashcan:true,zoom:{controls:true,wheel:true,startScale:.9,maxScale:2,minScale:.3},move:{scrollbars:true,drag:true,wheel:false},grid:{spacing:24,length:2,colour:'#354155',snap:false}});
const code=()=>G.workspaceToCode(ws);
// Scope suggestions use the selected block's enclosing procedure, without changing saved fields.
function scopeInfo(){const b=Blockly.getSelected?.();let p=b;while(p&&!['procedures_defreturn','procedures_defnoreturn'].includes(p.type))p=p.getSurroundParent();const el=$('scope');el.replaceChildren();if(!p){el.textContent='Выберите блок внутри функции, чтобы увидеть её переменные.';return;}const names=new Set(p.getVars?.()||[]);for(const x of p.getDescendants(false))if(['hs_local_set','hs_local_foreach'].includes(x.type))names.add(x.getFieldValue('NAME'));el.append(document.createTextNode('В функции: '));for(const name of names){const btn=document.createElement('button');btn.textContent=name;btn.title='Добавить блок получения локального значения';btn.onclick=()=>{const x=ws.newBlock('hs_local_get');x.setFieldValue(name,'NAME');x.initSvg();x.render();const xy=p.getRelativeToSurfaceXY();x.moveBy(xy.x+30,xy.y+60);x.select();};el.append(btn);}}
let loading=false;
function update(){if(!loading)localStorage.setItem('hybrid-v2',JSON.stringify(Blockly.serialization.workspaces.save(ws)));try{$('code').textContent=code();$('status').textContent='';if(!loading)localStorage.setItem('hybrid-v2',JSON.stringify(Blockly.serialization.workspaces.save(ws)))}catch(e){$('status').textContent=e.message;$('code').textContent='';}}
ws.addChangeListener(e=>{if(!e.isUiEvent)update();scopeInfo()});new ResizeObserver(()=>Blockly.svgResize(ws)).observe($('canvas'));
function load(data){if(data.root)throw Error('Проект 0.1: откройте старую версию и экспортируйте Python. Автоматический перенос пока не поддерживается.');loading=true;try{Blockly.serialization.workspaces.load(data.workspace||data,ws)}finally{loading=false;update()}}
function dl(name,data){const u=URL.createObjectURL(new Blob([data]));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('save').onclick=()=>dl('project.hybrid.json',JSON.stringify({version:2,workspace:Blockly.serialization.workspaces.save(ws)},null,2));$('export').onclick=()=>dl('main.py',code());$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{try{if(e.target.files[0])load(JSON.parse(await e.target.files[0].text()))}catch(err){alert(err.message)}e.target.value=''};$('new').onclick=()=>{if(confirm('Очистить проект?'))ws.clear()};$('undo').onclick=()=>ws.undo(false);$('redo').onclick=()=>ws.undo(true);$('copy').onclick=()=>navigator.clipboard.writeText(code());
const searchBuiltin=[['controls_if','если иначе elif условие'],['logic_compare','сравнить равно больше меньше'],['logic_operation','и или and or'],['variables_get','получить переменную'],['variables_set','присвоить переменной'],['math_number','число'],['text','текст строка'],['lists_create_with','создать список'],['procedures_defreturn','создать функцию результат'],['procedures_defnoreturn','создать функцию'],['controls_repeat_ext','повторить цикл'],['controls_whileUntil','пока while'],['controls_for','цикл счетчик'],['controls_flow_statements','прервать продолжить break continue']].map(([type,label])=>({type,label,keywords:''}));
$('search').oninput=()=>{const q=$('search').value.trim().toLowerCase();$('results').replaceChildren();if(!q)return;for(const d of [...specs,...searchBuiltin].filter(d=>q.split(/\s+/).every(word=>(d.label+' '+d.keywords+' '+d.type).toLowerCase().replace(/ё/g,'е').includes(word.replace(/ё/g,'е'))))){const b=document.createElement('button');b.textContent=d.label.replace(/%\d+/g,'□');b.title=d.keywords||d.label;b.onclick=()=>{const block=ws.newBlock(d.type);block.initSvg();block.render();const m=ws.getMetrics();block.moveBy((m.viewLeft||0)/ws.scale+35,(m.viewTop||0)/ws.scale+35);block.select();update()};$('results').append(b)}};$('clearSearch').onclick=()=>{$('search').value='';$('search').oninput()};
const out=s=>{$('terminal').textContent+=s;$('terminal').scrollTop=$('terminal').scrollHeight};$('run').onclick=async()=>{if(!window.studio)return out('\nЗапустите Electron.\n');$('terminal').textContent='';$('run').disabled=true;try{if(!await studio.run(code()))$('run').disabled=false}catch(e){out(e.message);$('run').disabled=false}};$('stop').onclick=()=>window.studio?.stop();$('stdin').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');window.studio?.input(i.value);out(i.value+'\n');i.value=''};window.studio?.output(out);window.studio?.done(()=>$('run').disabled=false);
$('demo').onclick=()=>{if(!confirm('Заменить текущий проект примером?'))return;load({blocks:{languageVersion:0,blocks:[{type:'hs_print',x:40,y:40,inputs:{X:{block:{type:'hs_math',fields:{OP:'+'},inputs:{A:{block:{type:'math_number',fields:{NUM:14}}},B:{block:{type:'math_number',fields:{NUM:68}}}}}}}}]}})};
try{const old=localStorage.getItem('hybrid-v2');if(old)load(JSON.parse(old));}catch(e){out('\n'+e.message)}update();scopeInfo();
