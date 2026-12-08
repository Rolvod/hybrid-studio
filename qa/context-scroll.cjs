// Measure the cost of reaching a known goal in the actual Electron menu.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {_electron} = require('playwright-core');

const root = path.join(__dirname, '..');
const out = path.join(root, 'out', 'context-scroll');
const scenarios = [];
for (const [language, prefix, file] of [
  ['Python', 'hs_', 'index.html'], ['JavaScript', 'js_', 'javascript.html'], ['Lua', 'lua_', 'lua.html']
]) {
  const lua = language === 'Lua';
  for (const crowded of [false, true]) {
    const params = crowded ? 'price, tax, discount, total' : 'total';
    scenarios.push({
      language, file, goal: 'Вернуть total (' + (crowded ? '4 аргумента' : '1 аргумент') + ')',
      blocks: [{type:prefix + (lua?'def':'scope_def'), fields:{NAME:'invoice',PARAMS:params},
        inputs:{BODY:{block:{type:prefix + (lua?'return':'scope_return'),id:'target'}}}}],
      socket:lua?'X':'VALUE', label:lua?'Получить total':'Получить аргумент total',
      query:'total', expectedType:prefix + (lua?'arg':'scope_get'), field:['NAME','total']
    });
  }
}
scenarios.push(
  {language:'Python',file:'index.html',goal:'Проверить, пуст ли текст',blocks:[{type:'controls_if',id:'target'}],
    socket:'IF0',label:'Пустой текст',query:'пустой текст',expectedType:'text_isEmpty'},
  {language:'Lua',file:'lua.html',goal:'Задать число повторений',blocks:[{type:'lua_repeat',id:'target'}],
    firstWithoutSearch:true,socket:'N',label:'число',query:'число',expectedType:'math_number'},
  {language:'Lua',file:'lua.html',goal:'Создать таблицу для вывода',blocks:[{type:'lua_print',id:'target'}],
    socket:'X',label:'таблица с произвольным количеством элементов',query:'таблица',expectedType:'lists_create_with'}
);

for(const [language,file,numberLabel,textLabel] of [
  ['Python','index.html','Число','Текст'],
  ['JavaScript','javascript.html','число','строка текст'],
  ['Lua','lua.html','число','строка текст']
]){
  for(const [type,label,query] of [['math_number',numberLabel,'число'],['text',textLabel,'текст']]){
    scenarios.push({language,file,goal:'Сравнить с константой: '+type,topFive:true,
      blocks:[{type:'logic_compare',id:'target',inputs:{A:{block:{type}}}}],
      socket:'B',label,query,expectedType:type});
  }
}
scenarios.push({language:'Lua',file:'lua.html',goal:'Добавить запись в недавно созданную таблицу',topFive:true,
  variables:[{name:'count',id:'q-count'},{name:'orders',id:'q-orders'}],
  blocks:[{type:'lua_local',fields:{VAR:{id:'q-count'}},inputs:{X:{block:{type:'math_number'}}},
    next:{block:{type:'lua_local',fields:{VAR:{id:'q-orders'}},inputs:{X:{block:{type:'lists_create_with'}}},
      next:{block:{type:'lua_append',id:'target'}}}}}],
  socket:'T',label:'Получить orders',query:'orders',expectedType:'variables_get',field:['VAR','q-orders']});

scenarios.push({language:'Lua',file:'lua.html',goal:'После объявления добавить элемент в orders',topFive:true,
  variables:[{name:'orders',id:'q-orders'}],
  blocks:[{type:'lua_local',id:'target',fields:{VAR:{id:'q-orders'}},inputs:{X:{block:{type:'lists_create_with'}}}}],
  socket:'NEXT',label:'Добавить в orders',query:'orders',expectedType:'lua_append',receiver:'q-orders'});

for(const [language,file,p] of [['Python','index.html','hs_oop_'],['JavaScript','javascript.html','js_oop_']]){
  const blocks=[{type:p+'class',fields:{NAME:'Player'},inputs:{BODY:{block:{
    type:p+'constructor',id:'target',fields:{PARAMS:'name'}
  }}}}];
  scenarios.push({language,file,blocks,goal:'Сохранить параметр конструктора',socket:'BODY',
    label:'Сохранить name в свойстве name',query:'name',expectedType:p+'self_set',
    field:['NAME','name'],nested:['VALUE',p+'param','name'],firstWithoutSearch:true});
  scenarios.push({language,file,blocks,goal:'Добавить метод после конструктора',socket:'NEXT',
    label:'Создать метод',query:'метод',expectedType:p+'method',firstWithoutSearch:true});
}

for(const [language,file,p] of [['Python','index.html','hs_'],['JavaScript','javascript.html','js_'],['Lua','lua.html','lua_']]){
  const lua=language==='Lua';
  scenarios.push({language,file,goal:'Вернуть аргумент из тела функции',socket:'BODY',
    blocks:[{type:p+(lua?'def':'scope_def'),id:'target',fields:{NAME:'invoice',PARAMS:'total'}}],
    label:'Вернуть total',query:'total',expectedType:p+(lua?'return':'scope_return'),topFive:true,
    nested:[lua?'X':'VALUE',p+(lua?'arg':'scope_get'),'total']});
  if(lua)continue;
  scenarios.push({language,file,goal:'Вернуть сохранённое свойство из метода',socket:'BODY',
    blocks:[{type:p+'oop_class',fields:{NAME:'Player'},inputs:{BODY:{block:{
      type:p+'oop_constructor',inputs:{BODY:{block:{type:p+'oop_self_set',fields:{NAME:'health'}}}},
      next:{block:{type:p+'oop_method',id:'target',fields:{NAME:'getHealth'}}}
    }}}}],label:'Вернуть свойство health',query:'health',expectedType:p+'scope_return',topFive:true,
    nested:['VALUE',p+'oop_self_get','health']});
}
scenarios.push({language:'JavaScript',file:'javascript.html',goal:'Инициализировать базовый класс',socket:'BODY',
  blocks:[{type:'js_oop_class',fields:{NAME:'Player',BASE:'Character'},inputs:{BODY:{block:{
    type:'js_oop_constructor',id:'target',fields:{PARAMS:'name'}
  }}}}],label:'Вызвать конструктор Character',query:'Character',expectedType:'js_oop_super0',firstWithoutSearch:true});

async function measure(page, s, query) {
  await page.evaluate(({blocks,socket,variables})=>{
    load({workspace:{variables,blocks:{languageVersion:0,blocks}}});
    const owner=ws.getBlockById('target');
    window.koeOpen(socket==='NEXT'?owner.nextConnection:owner.getInput(socket).connection,owner);
  },s);
  const panel=page.locator('.workflowPanel');
  if(query) await panel.locator('input').fill(query);
  else {
    const input=panel.locator('input');
    await input.fill('qzxunmatched');
    assert.match(await panel.getByRole('status').innerText(),/совпадений нет/i);
    await panel.getByRole('button',{name:'Очистить поиск'}).click();
    assert.equal(await input.inputValue(),'');
    assert(await input.evaluate(el=>document.activeElement===el));
  }
  if(!query && s.expectedType==='math_number' && s.firstWithoutSearch){
    await panel.locator('.hsHelpButton').first().click();
    const guide=page.locator('.hsBlockHelp');
    assert((await guide.innerText()).includes('Что возвращает'));
    assert(await guide.locator('.hsHelpCanvas .blocklyBlockCanvas [data-id]').count()>=2);
    const code=await guide.locator('.hsHelpPair pre').first().textContent();
    assert.match(code,/print\(|console\.log\(/);
    await guide.getByRole('button',{name:'Закрыть'}).click();
    assert(await panel.isVisible());
  }
  const metric=await panel.locator('.workflowList').evaluate(async(list,label)=>{
    // Read geometry after preview layout. Advance by 75% of the visible list each time.
    const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    await document.fonts.ready; await paint();
    const rows=[...list.querySelectorAll('.workflowChoice')];
    const names=rows.map(row=>row.querySelector('strong').textContent.trim());
    const index=names.findIndex(name=>name.toLowerCase()===label.toLowerCase());
    const result={rank:index<0?null:index+1,total:rows.length,firstFive:names.slice(0,5)};
    if(index<0)return result;
    const title=rows[index].querySelector('strong');
    const visible=()=>{
      const box=title.getBoundingClientRect(),viewport=list.getBoundingClientRect();
      return box.top>=Math.max(viewport.top,0)-1 && box.bottom<=Math.min(viewport.bottom,innerHeight)+1;
    };
    list.scrollTop=0; await paint();
    result.initiallyVisible=visible();result.scrolls=0;
    const start=performance.now();
    while(!visible()){
      const before=list.scrollTop;
      list.scrollBy({top:Math.max(1,Math.floor(list.clientHeight*0.75)),behavior:'instant'});
      await paint();
      if(list.scrollTop===before)throw Error('Цель есть в списке, но её заголовок не виден после прокрутки');
      result.scrolls++;
    }
    // Illustrative pacing only: one scrolling gesture per 0.4 s, excluding reading.
    result.modeledGestureMs=result.scrolls*400;
    result.scrollPx=Math.round(list.scrollTop);
    result.botScrollMs=Math.round(performance.now()-start);
    return result;
  },s.label);
  if(metric.rank!==null){
    await panel.locator('.workflowChoice strong').nth(metric.rank-1).click();
    const actual=await page.evaluate(({socket,field,receiver,nested})=>{
      const target=ws.getBlockById('target');
      const child=socket==='NEXT'?target.getNextBlock():target.getInputTargetBlock(socket);
      return [child?.type,field?child?.getFieldValue(field[0]):null,receiver?child?.getInputTargetBlock('T')?.getFieldValue('VAR'):null,nested?child?.getInputTargetBlock(nested[0])?.type:null,nested?child?.getInputTargetBlock(nested[0])?.getFieldValue('NAME'):null];
    },s);
    assert.deepEqual(actual,[s.expectedType,s.field?.[1]??null,s.receiver??null,s.nested?.[1]??null,s.nested?.[2]??null]);
  } else await page.keyboard.press('Escape');
  return metric;
}
async function main(){
  await fs.mkdir(out,{recursive:true});
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),'hs-context-scroll-'));
  const rows=[];
  let app;
  try{
    app=await _electron.launch({executablePath:require('electron'),args:[
      ...(process.platform==='linux'?['--no-sandbox']:[]),'--user-data-dir='+profile,root
    ]});
    const page=await app.firstWindow();page.setDefaultTimeout(5000);
    for(const [width,height] of [[1280,720],[1024,600]]){
      await page.setViewportSize({width,height});
      let file;
      for(const s of scenarios){
        if(file!==s.file){
          await page.goto(pathToFileURL(path.join(root,s.file)).href);
          await page.waitForFunction(()=>typeof window.koeOpen==='function');file=s.file;
        }
        for(const query of ['',s.query]){
          const row={language:s.language,goal:s.goal,viewport:width+'x'+height,query};
          try{
            Object.assign(row,await measure(page,s,query));
            if(!query && s.topFive)assert(row.rank!==null && row.rank<=5,'Цель должна быть в первой пятёрке');
            if(s.firstWithoutSearch && !query){
              assert.equal(row.rank,1,'Целевой блок должен быть первым');
              assert.equal(row.initiallyVisible,true);
              assert.equal(row.scrolls,0);
            }
          }
          catch(e){row.error=e.message;await page.screenshot({path:path.join(out,'error-'+rows.length+'.png')}).catch(()=>{});await page.keyboard.press('Escape')}
          rows.push(row); console.log('KOE_METRIC '+JSON.stringify(row));
        }
      }
    }
  } finally {
    await fs.writeFile(path.join(out,'metrics.json'),JSON.stringify(rows,null,2));
    await app?.close();await fs.rm(profile,{recursive:true,force:true});
  }
  assert(rows.every(r=>!r.error && r.rank!==null),'Есть ошибки вставки или отсутствующие цели. См. metrics.json');
}
main().catch(e=>{console.error(e);process.exitCode=1});
