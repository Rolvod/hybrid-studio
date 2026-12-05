const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=__dirname,profile=fs.mkdtempSync(path.join(os.tmpdir(),'hs-sigma-'));
app.setPath('userData',profile);
let passed=0,failed=0;
async function test(name,fn){try{await fn();passed++;console.log('PASS '+name)}catch(e){failed++;console.error('FAIL '+name+': '+e.message)}}
const watchdog=setTimeout(()=>{console.error('FAIL timeout');app.exit(1)},180000);
app.whenReady().then(async()=>{
const w=new BrowserWindow({show:false,width:1440,height:900,webPreferences:{preload:path.join(root,'preload.js'),contextIsolation:true,nodeIntegration:false}});
const errors=[];w.webContents.on('console-message',(_e,...args)=>{const d=args[0];if(typeof d==='object'?d.level==='error':d===3)errors.push(typeof d==='object'?d.message+' @ '+d.sourceId+':'+d.lineNumber:args[1]+' @ '+args[3]+':'+args[2])});
const run=s=>w.webContents.executeJavaScript(s);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn){for(let i=0;i<40;i++){if(await fn())return true;await delay(100)}return false}
for(const lang of ['python','javascript']){
const file=lang==='python'?'index.html':'javascript.html',rk=lang==='python'?'hs-recent':'hs-js-recent',fk=lang==='python'?'hs-fav':'hs-js-favorites';
await test(lang+' boot',async()=>{await w.loadFile(path.join(root,file));await delay(400);assert.equal(await run('typeof ws !== "undefined" && typeof code === "function"'),true)});
await test(lang+' empty categories and navigation',async()=>{await run('localStorage.removeItem('+JSON.stringify(rk)+');localStorage.removeItem('+JSON.stringify(fk)+')');for(let i=0;i<3;i++)for(const name of ['Недавние','Математика','Избранное','Текст']){const ok=await run('(()=>{const t=ws.getToolbox();const item=t.getToolboxItems().find(x=>x.getName?.()==='+JSON.stringify(name)+');if(!item)throw Error("Missing category");t.setSelectedItem(item);return t.getSelectedItem()===item && !!t.getFlyout()?.isVisible()})()');assert.equal(ok,true,name)}});
await test(lang+' actual Blockly generation',async()=>{const src=await run(`(()=>{ws.clear();const b=ws.newBlock('math_number');b.setFieldValue(42,'NUM');b.initSvg();b.render();return code()})()`);assert.match(src,/42/)});
await delay(300);
await test(lang+' history creation',async()=>{assert.equal(await until(()=>run('JSON.parse(localStorage.getItem('+JSON.stringify(rk)+')||"[]").includes("math_number")')),true)});
await test(lang+' serialization roundtrip',async()=>{assert.equal(await run(`(()=>{const s=Blockly.serialization.workspaces.save(ws);const before=code();load({language:${JSON.stringify(lang)},workspace:s});return code()===before&&ws.getAllBlocks(false).length===1})()`),true)});
await test(lang+' invalid load preserves workspace',async()=>{assert.equal(await run(`(()=>{const before=code();try{load({language:${JSON.stringify(lang)},workspace:{blocks:{languageVersion:0,blocks:[{type:'sigma_missing_block'}]}}});return false}catch{return code()===before}})()`),true)});
await test(lang+' block construction and serialization stress',async()=>{const result=await run(`(()=>{const failures=[];let count=0;for(const type of Object.keys(Blockly.Blocks)){const probe=new Blockly.Workspace();try{const b=probe.newBlock(type);const s=Blockly.serialization.blocks.save(b);if(!s)throw Error('no serialization');count++}catch(e){failures.push(type+': '+e.message)}finally{probe.dispose()}}return {count,failures}})()`);console.log('  blocks: '+result.count);assert.deepEqual(result.failures,[])});
await test(lang+' runtime output',async()=>{const src=await run('code()');const py=process.platform==='win32'?'python':'python3';const result=lang==='python'?spawnSync(py,['-c','print(('+src.trim()+'))'],{encoding:'utf8',timeout:10000}):spawnSync(process.execPath,['-e','console.log(('+src.trim().replace(/;$/,'')+'))'],{env:{...process.env,ELECTRON_RUN_AS_NODE:'1'},encoding:'utf8',timeout:10000});assert.equal(result.status,0,result.stderr);assert.equal(result.stdout.trim(),'42')});
await test(lang+' history survives reload',async()=>{await w.reload();await delay(700);assert.equal(await run('JSON.parse(localStorage.getItem('+JSON.stringify(rk)+')||"[]").includes("math_number")'),true)});
}
await test('renderer console errors',()=>assert.deepEqual(errors,[]));
console.log('TOTAL '+passed+' passed, '+failed+' failed');if(!failed)console.log('X3');clearTimeout(watchdog);w.destroy();app.exit(failed?1:0);
}).catch(e=>{console.error(e);app.exit(1)});
