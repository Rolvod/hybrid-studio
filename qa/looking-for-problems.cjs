// Run from the repo root with QA_PYTHON pointing at the QA virtual environment.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');

const root = path.join(__dirname, '..');
const report = path.join(root, 'out', 'looking-for-problems');
const results = [];
let page, app;
async function check(name, category, task) {
  const start = Date.now();
  try {
    const evidence = await task();
    results.push({ name, category, status: 'PASS', evidence, ms: Date.now()-start });
  } catch (error) {
    const status = category === 'UX' ? 'REVIEW' : 'FAIL';
    const screenshot = 'case-' + (results.length+1) + '.png';
    const saved = await page?.screenshot({path:path.join(report,screenshot),timeout:3000}).then(()=>true,()=>false);
    results.push({name, category, status, error:error.stack, screenshot:saved?screenshot:undefined, ms:Date.now()-start});
  }
  console.log(results.at(-1).status, name, results.at(-1).error || '');
}
async function editor(file) {
  await page.goto(pathToFileURL(path.join(root,file)).href);
  await page.waitForFunction(()=>!!window.Blockly?.getMainWorkspace() && typeof studio?.run==='function');
}
async function executePython(source) {
  return page.evaluate(source => new Promise((resolve,reject)=>{
    let text='';
    const timer=setTimeout(()=>reject(Error('No exit event in 15 s')),15000);
    studio.output(chunk=>text+=chunk);
    studio.done(()=>{clearTimeout(timer);resolve(text.trim())});
    studio.run(source,'python').then(ok=>{if(!ok)reject(Error('Run rejected'))},reject);
  }),source);
}
async function main(){
  await fs.mkdir(report,{recursive:true});
  const python=process.env.QA_PYTHON;
  if(!python || !path.isAbsolute(python))throw Error('Set QA_PYTHON to the absolute venv interpreter path');
  const versions=execFileSync(python,['-c',
    'import sys,importlib.metadata as m; print(sys.version, m.version("boltons"), m.version("python-slugify"))'
  ],{encoding:'utf8'}).trim();
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),'hs-looking-'));
  try {
    await fs.writeFile(path.join(profile,'python-path.txt'),python);
    app=await _electron.launch({executablePath:require('electron'),args:[
      ...(process.platform==='linux'?['--no-sandbox']:[]),'--user-data-dir='+profile,root
    ]});
    assert.equal(await app.evaluate(({app})=>app.getPath('userData')),profile);
    page=await app.firstWindow();
    page.setDefaultTimeout(5000);
    await editor('index.html');
    for(const [module,name,call,want] of [
      ['boltons.strutils','slugify',"from boltons.strutils import slugify; print(slugify('Hybrid Studio'))",'hybrid_studio'],
      ['python-slugify','slugify',"from slugify import slugify; print(slugify('Hybrid Studio'))",'hybrid-studio']
    ]){
      await check('Run '+module+' with selected Python','runtime',async()=>{
        const actual=await executePython(call); assert.equal(actual.replace(/\s+\[exit 0\]$/,''),want);return actual;
      });
      await check('Discover '+module+' in the same environment','discovery',async()=>{
        const found=await page.evaluate(module=>studio.discover('python',module),module);
        assert(found.blocks.some(b=>b.id===name),JSON.stringify({module:found.module,source:found.source,count:found.blocks.length}));
        const relative=path.relative(path.dirname(path.dirname(python)),found.source);
        assert(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative),'Resolved outside selected venv: '+found.source);
        return {module:found.module,blocks:found.blocks.length};
      });
    }
    await check('Installed HBP block → generated Python → real third-party output','HBP',async()=>{
      await page.evaluate(()=>{
        const pack={format:'hybrid-block-pack',version:2,id:'qa.slug',language:'python',library:'slugify',
          blocks:[{id:'convert',function:'slugify.slugify',parameters:[{name:'text',type:'string'}],returns:'string'}]};
        HBP.validate(pack);
        localStorage.setItem('hbp:python',JSON.stringify([{pack}]));
      });
      await page.reload();
      await page.waitForFunction(()=>!!window.Blockly?.Blocks.hbp_qa_d_slug_convert);
      const source=await page.evaluate(()=>{
        load({blocks:{languageVersion:0,blocks:[{type:'hs_print',inputs:{X:{block:{type:'hbp_qa_d_slug_convert',
          inputs:{ARG0:{block:{type:'text',fields:{TEXT:'KoE Library Test'}}}}}}}}]}});
        return code();
      });
      const output=await executePython(source);
      assert.equal(output.replace(/\s+\[exit 0\]$/,''),'koe-library-test');return {source,output};
    });
    for (const [file,prefix,language] of [['index.html','hs_','Python'],['javascript.html','js_','JavaScript']]) {
      await editor(file);
      await check(language+' CONTEXT[KOE] suggests the enclosing parameter','context',async()=>{
        await page.evaluate(prefix=>{
          load({blocks:{languageVersion:0,blocks:[{type:prefix+'scope_def',fields:{NAME:'calculate',PARAMS:'koeParam'},inputs:{BODY:{block:{type:prefix+'scope_return',id:'qa-return'}}}}]}});
          const b=ws.getBlockById('qa-return');window.koeOpen(b.getInput('VALUE').connection,b);
        },prefix);
        const input=page.locator('.workflowPanel input');
        await input.fill('koeParam');
        const choices=await page.locator('.workflowChoice').allTextContents();
        assert(choices.some(s=>s.includes('koeParam')),JSON.stringify(choices));
        return choices.slice(0,3);
      });
    }
    await editor('lua.html');
    await page.evaluate(()=>{
      const ws=Blockly.getMainWorkspace();ws.clear();
      const t=ws.newBlock('lists_create_with','qa-table');t.loadExtraState({itemCount:10});
      t.initSvg();t.render();t.moveBy(30,30);t.select();
    });
    await check('Ctrl+Space offers sockets of a clicked Lua table','context',async()=>{
      const block=page.locator('g[data-id="qa-table"] > path.blocklyPath').first();
      await block.click({position:{x:52,y:45}});
      await page.keyboard.press('Control+Space');
      const labels=await page.locator('.luaPicker select option').allTextContents();
      assert(labels.includes('Элемент 10'),JSON.stringify(labels));
      return labels;
    });
    for(const row of [9,0,5]){
      await check('CONTEXT[KOE] keyboard insertion at table row '+(row+1),'context',async()=>{
        await page.keyboard.press('Escape');
        await page.evaluate(row=>{
          const t=ws.getBlockById('qa-table');
          window.koeOpen(t.getInput('ADD'+row).connection,t);
        },row);
        const panel=page.locator('.luaPicker');
        await panel.locator('select').selectOption({label:'Элемент '+(row+1)});
        const input=panel.locator('input');
        await input.fill('число');await input.focus();
        const previous=await page.evaluate(()=>ws.getAllBlocks(false).length);
        await input.press('Enter');
        const socket='ADD'+row;
        await page.waitForFunction(socket=>!!ws.getBlockById('qa-table').getInputTargetBlock(socket),socket,{timeout:2500});
        assert.equal(await page.evaluate(()=>ws.getAllBlocks(false).length),previous+1);
        const childId=await page.evaluate(socket=>ws.getBlockById('qa-table').getInputTargetBlock(socket).id,socket);
        await page.waitForFunction(id=>ws.getUndoStack().some(e=>e.type==='move'&&e.blockId===id&&e.newParentId==='qa-table'),childId);
        await page.evaluate(()=>ws.undo(false));
        await page.waitForFunction(socket=>!ws.getBlockById('qa-table').getInputTargetBlock(socket),socket,{timeout:2500});
        assert.equal(await page.evaluate(()=>ws.getAllBlocks(false).length),previous);
        await page.evaluate(()=>ws.undo(true));
        await page.waitForFunction(socket=>!!ws.getBlockById('qa-table').getInputTargetBlock(socket),socket,{timeout:2500});
        return {socket,undo:true,redo:true};
      });
    }
    await check('Lua reload preserves occupied socket indices','persistence',async()=>{
      // Observe a real write after startup so the assertion includes project UI restoration.
      await page.addInitScript(()=>{
        const write=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
          const result=write.call(this,key,value);
          if(key==='hs-project-draft:lua')window.qaDraftWritten=true;
          return result;
        };
      });
      const slots=['ADD0','ADD5','ADD9'];
      await page.evaluate(slots=>{
        const inputs=Object.fromEntries(slots.map(key=>[key,{block:{
          type:'math_number',id:'qa-'+key,fields:{NUM:0}
        }}]));
        load({workspace:{blocks:{languageVersion:0,blocks:[{type:'lists_create_with',
          id:'qa-table',extraState:{itemCount:10},inputs}]}}});
      },slots);
      await page.waitForFunction(()=>{
        const saved=JSON.parse(localStorage.getItem('hs-project-draft:lua'));
        return saved?.blocks?.blocks?.[0]?.inputs?.ADD9?.block?.id==='qa-ADD9';
      });
      for(const round of [1,2,3]){
        // Edit and reload in one turn, before the periodic project backup can run.
        const navigation=page.waitForNavigation({waitUntil:'load'});
        await page.evaluate(({slots,round})=>{
          slots.forEach((key,i)=>ws.getBlockById('qa-'+key).setFieldValue(String(10*round+i),'NUM'));
          refresh();
          location.reload();
        },{slots,round});
        await navigation;
        await page.waitForFunction(()=>window.qaDraftWritten);
        const restored=await page.evaluate(()=>{
          const table=ws.getBlockById('qa-table');
          return {count:table?.itemCount_,entries:table?.inputList.flatMap(input=>{
            const block=input.connection?.targetBlock();
            return block?[[input.name,block.id,Number(block.getFieldValue('NUM'))]]:[];
          })};
        });
        assert.deepEqual(restored,{count:10,entries:slots.map((key,i)=>[key,'qa-'+key,10*round+i])});
      }
      return 'Three immediate reloads preserved socket positions, block IDs and values';
    });
    await check('An empty context search explains the empty list','UX',async()=>{
      await page.evaluate(()=>ws.getBlockById('qa-table').select());
      await page.keyboard.press('Control+Space');
      await page.locator('.luaPicker input').fill('xyzqaunmatchedword');
      const list=page.locator('.luaPicker .workflowList');
      assert.equal(await list.locator('button').count(),0);
      assert((await list.innerText()).trim() || await page.locator('.luaPicker [role=status]').innerText({timeout:300}).catch(()=>''),'No feedback when zero choices match');
    });
    await page.keyboard.press('Escape');
    await check('Invalid block import preserves Lua draft','persistence',async()=>{
      const output=await page.evaluate(()=>{
        const before=JSON.stringify(snapshot());
        try{load({language:'lua',workspace:{blocks:{languageVersion:0,blocks:[{type:'qa_missing_block'}]}}})}
        catch{return {rejected:true,preserved:before===JSON.stringify(snapshot())}}
        return {rejected:false};
      });assert.deepEqual(output,{rejected:true,preserved:true});
    });
    const project=path.join(profile,'qa-project');await fs.mkdir(project);
    await fs.writeFile(path.join(profile,'project-session.json'),JSON.stringify({root:project}));
    await page.evaluate(()=>studio.projectTree());
    await check('Two overlapping project saves detect stale content','project',async()=>{
      const failures=[];
      for(let i=0;i<12;i++){
        const outcome=await page.evaluate(async i=>{
          const file='race-'+i+'.txt';await studio.projectCreate(file,'file','original');
          const values=['left','right'];
          const writes=await Promise.allSettled(values.map(s=>studio.projectSave(file,s,'original')));
          const winner=writes.findIndex(w=>w.status==='fulfilled');
          const rejected=writes.filter(w=>w.status==='rejected');
          const current=await studio.projectRead(file);
          if(winner<0 || rejected.length!==1 || current!==values[winner] ||
              !String(rejected[0].reason).includes('Файл изменён')) {
            return {winner,current,errors:rejected.map(w=>String(w.reason))};
          }
          await studio.projectSave(file,'after reread',current);
          return await studio.projectRead(file)==='after reread' ? null : {retryFailed:true};
        },i);
        if(outcome)failures.push(outcome);
      }
      assert.equal(failures.length,0,JSON.stringify({trials:12,failures}));
    });
    console.log('Python and package versions:',versions);
  } finally {
    await app?.close();
    await fs.rm(profile,{recursive:true,force:true});
  }
}
main().catch(error=>{console.error(error);results.push({name:'Test environment',status:'BLOCKED',error:error.stack});})
  .finally(async()=>{
    await fs.mkdir(report,{recursive:true});
    await fs.writeFile(path.join(report,'results.json'),JSON.stringify(results,null,2));
    if(results.some(r=>['FAIL','BLOCKED'].includes(r.status)))process.exitCode=1;
  });
