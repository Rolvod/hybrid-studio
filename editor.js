const $=id=>document.getElementById(id);
const G=python.pythonGenerator, O=python.Order;
if (Blockly.Msg && Blockly.Msg.LANG === undefined) { /* locale loaded by script */ }
// Native Electron dialogs keep Blockly and Chromium modal focus separate.
const ask = async (message, value='') => window.studio ? studio.prompt(message,value) : window.prompt(message,value);
const confirmAction = async message => window.studio ? studio.confirm(message) : window.confirm(message);
const notify = async message => window.studio ? studio.alert(message) : window.alert(message);
Blockly.dialog.setPrompt((message,value,callback)=>{ask(message,value).then(callback,()=>callback(null));});
Blockly.dialog.setConfirm((message,callback)=>{confirmAction(message).then(callback,()=>callback(false));});
Blockly.dialog.setAlert((message,callback)=>{notify(message).finally(()=>callback?.());});
const specs=[];
function add(cat,type,label,args,output,code,keywords=''){label=globalThis.HSLocale?.t(label)??label;
 const colour=({Переменные:35,Математика:135,Логика:65,Циклы:165,Строки:260,Списки:320,Функции:285,Ввод:210,Словари:300,Файлы:190,Библиотеки:220,Дополнительно:0,'Локальные переменные':35,'Множества и кортежи':175,'Встроенные функции':115,'Исключения':15})[cat]??210;
 const def={type,message0:label,args0:args,colour,tooltip:keywords||label,inputsInline:true};
 if(output)def.output=null;else{def.previousStatement=null;def.nextStatement=null;}
 Blockly.defineBlocksWithJsonArray([def]);specs.push({cat,type,label,keywords});
 G.forBlock[type]=(b,g)=>{const v=(n,d='None')=>g.valueToCode(b,n,O.NONE)||d;const f=n=>b.getFieldValue(n);const s=n=>g.statementToCode(b,n)||'    pass\n';const name=n=>g.getVariableName(f(n));const r=code(v,f,s,name);return output?[r,O.ATOMIC]:r+'\n';};
}
const receiver=s=>/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)?s:'('+s+')';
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
add('Списки','hs_listop','в списке %1 %2 %3',[V('X'),D('OP',[['добавить','append'],['удалить значение','remove'],['расширить','extend']]),V('Y')],false,(v,f)=>`${receiver(v('X','[]'))}.${f('OP')}(${v('Y')})`,'append remove extend');
add('Списки','hs_sort','%1 список %2',[D('OP',[['сортировать','sort'],['развернуть','reverse'],['очистить','clear']]),V('X')],false,(v,f)=>`${receiver(v('X','[]'))}.${f('OP')}()`,'sort reverse clear');
add('Списки','hs_pop','удалить и получить из %1 индекс %2',[V('X'),V('I')],true,v=>`(${v('X','[]')}).pop(${v('I','-1')})`,'pop');
add('Строки','hs_textop','%1 у текста %2',[D('OP',[['убрать пробелы','strip'],['верхний регистр','upper'],['нижний регистр','lower'],['разделить на слова','split'],['сделать заглавной','capitalize']]),V('X')],true,(v,f)=>`(${v('X','""')}).${f('OP')}()`,'strip split upper lower');
add('Строки','hs_replace','в %1 заменить %2 на %3',[V('X'),V('A'),V('B')],true,v=>`(${v('X','""')}).replace(${v('A','""')}, ${v('B','""')})`,'replace');
add('Строки','hs_textarg','%1 в тексте %2 аргумент %3',[D('OP',[['найти','find'],['посчитать','count'],['разделить по','split'],['начинается с','startswith'],['заканчивается на','endswith']]),V('X'),V('Y')],true,(v,f)=>`(${v('X','""')}).${f('OP')}(${v('Y','""')})`,'поиск строк');
add('Ввод','hs_cast','преобразовать %1 в %2',[V('X'),D('TYPE',[['целое','int'],['дробное','float'],['текст','str'],['логическое','bool'],['список','list'],['множество','set'],['кортеж','tuple']])],true,(v,f)=>`${f('TYPE')}(${v('X')})`,'тип данных int float str');
add('Функции','hs_return','вернуть %1',[V('X')],false,v=>`return ${v('X')}`,'return результат');
add('Словари','hs_dict','пустой словарь',[],true,()=>`{}`,'dict');
add('Словари','hs_dictget','из словаря %1 получить ключ %2',[V('X'),V('K')],true,v=>`(${v('X','{}')}).get(${v('K')})`,'get ключ');
add('Словари','hs_dictset','в словарь %1 ключ %2 значение %3',[V('X'),V('K'),V('Y')],false,v=>`(${v('X','{}')})[${v('K')}] = ${v('Y')}`,'dict добавить');

Blockly.defineBlocksWithJsonArray([{type:'hs_project_entry',message0:'выполнить только при прямом запуске %1',args0:[{type:'input_statement',name:'BODY'}],previousStatement:null,nextStatement:null,colour:220}]);G.forBlock['hs_project_entry']=(b,g)=>'if __name__ == "__main__":\n'+(g.statementToCode(b,'BODY')||'    pass\n');specs.push({cat:'Библиотеки',type:'hs_project_entry',label:'выполнить только при прямом запуске',keywords:'main entry запуск импорт модуль'});
add('Библиотеки','hs_project_import','из модуля %1 подключить %2',[F('MODULE','player'),F('NAME','Player')],false,(v,f)=>{const m=f('MODULE'),n=f('NAME');if(!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(m)||!/^[A-Za-z_][A-Za-z0-9_]*$/.test(n))throw Error('Некорректный импорт');return 'from '+m+' import '+n},'локальный модуль файл импорт from import');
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
 let p=b.getParent();
 while(p && !['procedures_defreturn','procedures_defnoreturn','hs_scope_def','hs_oop_method','hs_oop_constructor'].includes(p.type))p=p.getParent();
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
add('Списки','hs_listquery','%1 элемента %2 в списке %3',[D('OP',[['количество','count'],['индекс','index']]),V('Y'),V('X')],true,(v,f)=>`${receiver(v('X','[]'))}.${f('OP')}(${v('Y')})`,'count index найти');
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
const builtin={Математика:['math_number','math_arithmetic','math_single','math_round','math_number_property'],Логика:['controls_if','logic_compare','logic_operation','logic_negate','logic_boolean','logic_null'],Циклы:['controls_repeat_ext','controls_whileUntil','controls_flow_statements'],Строки:['text','text_join','text_length','text_isEmpty'],Списки:['lists_create_with','lists_repeat','lists_length','lists_isEmpty','lists_getIndex','lists_setIndex']};
const group=(name,colour,contents)=>({kind:'category',name:globalThis.HSLocale?.t(name)??name,colour,contents});
HSOOP.install('python',Blockly,G,O,specs);
HSScope.install('python',Blockly,G,O,specs);
for(let i=specs.length-1;i>=0;i--)if(HSContextRules.legacy(specs[i].type))specs.splice(i,1);
const hbpGroups=HBP.boot('python',Blockly,G,O,specs);
const items=(c)=>[...(builtin[c]||[]),...specs.filter(x=>x.cat===c&&x.type!=='hs_foreach').map(x=>x.type)].map(type=>({kind:'block',type}));
const toolbox={kind:'categoryToolbox',contents:[
{kind:'category',name:globalThis.HSLocale?.t('Избранное')??'Избранное',custom:'HS_FAV',colour:'#e4b65b'}, {kind:'category',name:globalThis.HSLocale?.t('Недавние')??'Недавние',custom:'HS_RECENT',colour:'#8796ad'},
group('Переменные','#d59a52',[{kind:'category',name:globalThis.HSLocale?.t('Общие')??'Общие',custom:'VARIABLE'},group('Изменить значение','#d59a52',items('Переменные')),group('Внутри функции','#d59a52',items('Локальные переменные'))]),
group('Ввод и вывод','#579ddd',items('Ввод')),group('Управление','#d3b44e',[group('Условия и логика','#d3b44e',items('Логика')),group('Циклы','#4ca88d',items('Циклы'))]),group('Математика','#60b77e',items('Математика')),group('Текст','#ad83d5',items('Строки')),group('Коллекции','#d17eaa',['Списки','Словари','Множества и кортежи'].map(c=>group(c,'#d17eaa',items(c)))),group('Функции','#aa76cb',items('Функции')),group('Файлы','#6baeb9',items('Файлы')),group('Библиотеки','#7694b7',items('Библиотеки')),group('Расширенные','#a1aabb',['Встроенные функции','Исключения','Дополнительно'].map(c=>group(c,'#a1aabb',items(c))))]};
const theme=Blockly.Theme.defineTheme('hybrid',{base:Blockly.Themes.Classic,componentStyles:{workspaceBackgroundColour:'#171d28',toolboxBackgroundColour:'#242c3a',toolboxForegroundColour:'#e5eaf4',flyoutBackgroundColour:'#303a4a',flyoutForegroundColour:'#fff',scrollbarColour:'#67758a',insertionMarkerColour:'#fff',insertionMarkerOpacity:.35}});
toolbox.contents.push(group('ООП','#aa76cb',items('ООП')));
if(hbpGroups.length)toolbox.contents.push({kind:'category',name:globalThis.HSLocale?.t('Расширения')??'Расширения',colour:195,contents:hbpGroups});
const ws=Blockly.inject('canvas',{toolbox,theme,oneBasedIndex:false,trashcan:false,zoom:{controls:false,wheel:true,startScale:.9,maxScale:2,minScale:.3},move:{scrollbars:true,drag:true,wheel:false},grid:{spacing:24,length:2,colour:'#354155',snap:false}});
const hsHistory=HSHistory.install(Blockly,ws,'hs-recent','hs-fav',['HS_FAV','HS_RECENT']);
HSOOPContext.attach('python',Blockly,ws);
// A Python call is an expression even when the definition uses a statement return.
Blockly.Blocks.hs_call_result={
 init(){this.setColour(285);this.setOutput(true);this.appendDummyInput('HEAD').appendField('результат функции').appendField(new Blockly.FieldTextInput('test'),'NAME');this.argNames=[];this.setTooltip('Вызвать функцию и использовать возвращённое значение');},
 setArguments(names){for(let i=this.argNames.length-1;i>=0;i--)this.removeInput('ARG'+i,true);this.argNames=names.slice();names.forEach((n,i)=>this.appendValueInput('ARG'+i).appendField(n));},
 saveExtraState(){return {args:this.argNames};},
 loadExtraState(state){this.setArguments(state.args||[]);},
 mutationToDom(){const m=Blockly.utils.xml.createElement('mutation');for(const n of this.argNames){const a=Blockly.utils.xml.createElement('arg');a.setAttribute('name',n);m.appendChild(a);}return m;},
 domToMutation(m){this.setArguments(Array.from(m.children).map(a=>a.getAttribute('name')));}
};
G.forBlock.hs_call_result=(b,g)=>{const name=g.getProcedureName(b.getFieldValue('NAME'));const args=b.argNames.map((_,i)=>g.valueToCode(b,'ARG'+i,O.NONE)||'None');return [`${name}(${args.join(', ')})`,O.FUNCTION_CALL];};
function resultFlyout(workspace){const base=Blockly.Procedures.flyoutCategory(workspace);for(const b of workspace.getTopBlocks(false)){if(b.type!=='procedures_defnoreturn')continue;const name=b.getFieldValue('NAME');const args=b.getVars();const node=Blockly.utils.xml.createElement('block');node.setAttribute('type','hs_call_result');const mutation=Blockly.utils.xml.createElement('mutation');for(const n of args){const a=Blockly.utils.xml.createElement('arg');a.setAttribute('name',n);mutation.appendChild(a);}node.appendChild(mutation);const f=Blockly.utils.xml.createElement('field');f.setAttribute('name','NAME');f.textContent=name;node.appendChild(f);base.push(node);}return base;}
ws.registerToolboxCategoryCallback('PROCEDURE',resultFlyout);

// Remove only redundant initializers for a guaranteed first top-level assignment.
const code=()=>{let result=G.workspaceToCode(ws);G.init(ws);const names=new Map(ws.getVariableMap().getAllVariables().map(v=>[v.getId(),G.getVariableName(v.getId())]));G.finish('');const defs=ws.getTopBlocks(true).filter(b=>b.type.startsWith('procedures_def'));const used=new Set();for(const b of ws.getAllBlocks(false))if(!b.type.startsWith('procedures_def')&&b.getField('VAR'))used.add(b.getFieldValue('VAR'));const raw=ws.getAllBlocks(false).some(b=>['hs_expr','hs_raw'].includes(b.type));if(!raw){for(const [id,n] of names)if(!used.has(id))result=result.replace(new RegExp('^'+n+' = None\\n','m'),'');for(const d of defs){const writes=new Set(d.getDescendants(false).filter(b=>b.getField('VAR')&&!['variables_get'].includes(b.type)).map(b=>names.get(b.getFieldValue('VAR'))));const name=d.getFieldValue('NAME');const lines=result.split('\n');let inside=false;for(let i=0;i<lines.length;i++){if(lines[i].startsWith('def '))inside=lines[i].startsWith('def '+name+'(');else if(lines[i]&&!/^\s/.test(lines[i]))inside=false;if(inside&&/^  +global /.test(lines[i])){const keep=lines[i].trim().slice(7).split(', ').filter(n=>writes.has(n));lines[i]=keep.length?'  global '+keep.join(', '):'';}}result=lines.join('\n');}const pureClasses=new Set(ws.getAllBlocks(false).filter(b=>b.type==='hs_oop_class'&&b.isEnabled()&&!b.getFieldValue('BASE')&&b.getDescendants(false).every(x=>['hs_oop_class','hs_oop_constructor','hs_oop_method','hs_oop_self_set','hs_oop_self_get','hs_oop_param','hs_scope_return','hs_scope_get','math_number','text','logic_boolean','logic_null'].includes(x.type))).map(b=>b.getFieldValue('NAME')));const safe=new Set(['math_number','text','logic_boolean','logic_null','lists_create_with','hs_dict','hs_intinput','hs_floatinput','hs_input']);for(const root of ws.getTopBlocks(true).filter(b=>!b.type.startsWith('procedures_def')&&!b.outputConnection&&b.isEnabled())){let start=root;while(start?.type==='hs_oop_class'&&start.isEnabled()&&!start.getFieldValue('BASE')&&start.getDescendants(false).every(x=>!x.getField('VAR')&&!['hs_expr','hs_raw'].includes(x.type)))start=start.getNextBlock();for(let b=start;b&&b.type==='variables_set'&&b.isEnabled();b=b.getNextBlock()){const rhs=b.getInputTargetBlock('VALUE');if(!rhs||!rhs.getDescendants(false).every(x=>safe.has(x.type)||(/^hs_oop_new[0-4]$/.test(x.type)&&pureClasses.has(x.getFieldValue('NAME')))))break;const n=names.get(b.getFieldValue('VAR'));if(n)result=result.replace(new RegExp('^'+n+' = None\\n','m'),'');}break;}}return result.replace(/\n{3,}/g,'\n\n')};
// Scope suggestions use the selected block's enclosing procedure, without changing saved fields.
function scopeInfo(){const b=Blockly.getSelected?.(),el=$('scope');el.replaceChildren();const names=HSContextRules.bindings(b);if(!names.size){el.textContent='Выберите блок внутри функции или цикла.';return;}el.append(document.createTextNode('Доступные значения: '));for(const [name,kind] of names){const btn=document.createElement('button');btn.textContent=name;btn.title=kind;btn.onclick=()=>{const x=ws.newBlock('hs_scope_get');x.setFieldValue(name,'NAME');x.initSvg();x.render();const xy=b.getRelativeToSurfaceXY();x.moveBy(xy.x+30,xy.y+60);x.select();};el.append(btn);}}
let loading=false;
function update(){try{$('code').textContent=code();$('status').textContent='';if(!loading){localStorage.setItem('hybrid-v2',JSON.stringify(Blockly.serialization.workspaces.save(ws)));localStorage.setItem('hs-autosave-time',String(Date.now()))}}catch(e){$('status').textContent=e.message;$('code').textContent='';}}
ws.addChangeListener(e=>{if(!e.isUiEvent)update();scopeInfo()});new ResizeObserver(()=>Blockly.svgResize(ws)).observe($('canvas'));
function load(data){if(data.language==='javascript')throw Error('Откройте проект в режиме JavaScript.');if(data.root)throw Error('Проект 0.1: откройте старую версию и экспортируйте Python. Автоматический перенос пока не поддерживается.');const state=data.workspace||data;if(!state||typeof state!=='object'||Array.isArray(state)||(!('blocks' in state)&&!('variables' in state)&&Object.keys(state).length!==0))throw Error('Некорректный файл проекта');const backup=Blockly.serialization.workspaces.save(ws);const probe=new Blockly.Workspace();try{Blockly.serialization.workspaces.load(state,probe)}finally{probe.dispose()}loading=true;try{Blockly.serialization.workspaces.load(state,ws)}catch(e){Blockly.serialization.workspaces.load(backup,ws);throw e}finally{loading=false;update()}}
function dl(name,data){const u=URL.createObjectURL(new Blob([data]));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('save').onclick=()=>dl('project.hybrid.json',JSON.stringify({version:2,workspace:Blockly.serialization.workspaces.save(ws)},null,2));$('export').onclick=()=>dl('main.py',code());$('open').onclick=()=>$('file').click();$('file').onchange=async e=>{try{if(e.target.files[0])load(JSON.parse(await e.target.files[0].text()))}catch(err){await notify(err.message)}e.target.value=''};$('new').onclick=async()=>{if(await confirmAction('Очистить проект?')){load({blocks:{languageVersion:0,blocks:[]}});ws.clearUndo();}};$('undo').onclick=()=>ws.undo(false);$('redo').onclick=()=>ws.undo(true);$('copy').onclick=()=>navigator.clipboard.writeText(code());
const searchBuiltin=[['controls_if','если иначе elif условие'],['logic_compare','сравнить равно больше меньше'],['logic_operation','и или and or'],['variables_get','получить переменную'],['variables_set','присвоить переменной'],['math_number','число'],['text','текст строка'],['lists_create_with','создать список'],['procedures_defreturn','создать функцию результат'],['procedures_defnoreturn','создать функцию'],['controls_repeat_ext','повторить цикл'],['controls_whileUntil','пока while'],['controls_flow_statements','прервать продолжить break continue']].map(([type,label])=>({type,label,keywords:''}));
const pythonBuiltinLabels={logic_negate:'Отрицание условия',logic_boolean:'Истина или ложь',logic_null:'Пустое значение',math_arithmetic:'Арифметика',math_single:'Математическая функция',math_round:'Округлить',math_number_property:'Свойство числа',text_join:'Объединить текст',text_length:'Длина текста',text_isEmpty:'Пустой текст',lists_repeat:'Повторить элемент',lists_length:'Длина списка',lists_isEmpty:'Пустой список',lists_getIndex:'Получить элемент списка',lists_setIndex:'Изменить элемент списка'};
const pythonBuiltinCatalog=new Map(searchBuiltin.map(row=>[row.type,row]));
for(const type of Object.values(builtin).flat()){
  if(!pythonBuiltinCatalog.has(type)){
    pythonBuiltinCatalog.set(type,{type,label:pythonBuiltinLabels[type]||type,keywords:''});
  }
}

$('search').oninput=()=>{const q=$('search').value.trim().toLowerCase();$('results').replaceChildren();if(!q)return;for(const d of [...specs,...searchBuiltin].filter(d=>q.split(/\s+/).every(word=>(d.label+' '+d.keywords+' '+d.type).toLowerCase().replace(/ё/g,'е').includes(word.replace(/ё/g,'е'))))){const b=document.createElement('button');b.textContent=d.label.replace(/%\d+/g,'□');b.title=d.keywords||d.label;b.onclick=()=>{const block=ws.newBlock(d.type);block.initSvg();block.render();const m=ws.getMetrics();block.moveBy((m.viewLeft||0)/ws.scale+35,(m.viewTop||0)/ws.scale+35);block.select();update()};$('results').append(b)}};$('clearSearch').onclick=()=>{$('search').value='';$('search').oninput()};
const out=s=>{$('terminal').textContent+=s;$('terminal').scrollTop=$('terminal').scrollHeight};$('run').onclick=async()=>{if(!window.studio)return out('\nЗапустите Electron.\n');$('terminal').textContent='';$('run').disabled=true;try{if(!await studio.run(code()))$('run').disabled=false}catch(e){out(e.message);$('run').disabled=false}};$('stop').onclick=()=>window.studio?.stop();$('stdin').onsubmit=e=>{e.preventDefault();const i=e.target.querySelector('input');window.studio?.input(i.value);out(i.value+'\n');i.value=''};window.studio?.output(out);window.studio?.done(()=>$('run').disabled=false);
$('demo').onclick=async()=>{if(!await confirmAction('Заменить текущий проект примером?'))return;load({blocks:{languageVersion:0,blocks:[{type:'hs_print',x:40,y:40,inputs:{X:{block:{type:'hs_math',fields:{OP:'+'},inputs:{A:{block:{type:'math_number',fields:{NUM:14}}},B:{block:{type:'math_number',fields:{NUM:68}}}}}}}}]}})};
try{const old=localStorage.getItem('hybrid-v2');if(old)load(JSON.parse(old));}catch(e){out('\n'+e.message)}update();scopeInfo();

HBP.manager('python');
