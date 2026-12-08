const {app,BrowserWindow,ipcMain,dialog}=require('electron');const {spawn}=require('child_process');const {existsSync}=require('node:fs');function luaExecutable(){if(app.isPackaged)return path.join(process.resourcesPath,"runtime",process.platform==="win32"?"lua.exe":"lua");const candidates=process.platform==='win32'?[process.env.LOCALAPPDATA&&require('path').join(process.env.LOCALAPPDATA,'Programs','Lua','bin','lua.exe')]:['/usr/bin/lua5.4','/usr/local/bin/lua'];return candidates.find(p=>p&&existsSync(p))||'lua'}const path=require('path');const {pythonExecutable}=require('./python-runtime');
// Keep the profile used by source and ZIP installations.
if(app.isPackaged) app.setPath('userData',path.join(app.getPath('appData'),'hybrid-studio'));
let child;const roots=new Map();const {tree}=require('./project-root');const fs=require('node:fs/promises');const sessionPath=()=>path.join(app.getPath('userData'),'project-session.json');async function remember(root){await fs.writeFile(sessionPath(),JSON.stringify({root}),'utf8')}
ipcMain.handle('project-open',async e=>{const pick=await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender),{properties:['openDirectory']});if(pick.canceled)return null;const root=await require('node:fs/promises').realpath(pick.filePaths[0]);const data=await tree(root);await remember(root);roots.set(e.sender.id,root);const id=e.sender.id;e.sender.once('destroyed',()=>roots.delete(id));return data});
const pf=require('./project-files');function projectRoot(e){const root=roots.get(e.sender.id);if(!root)throw Error('Сначала откройте папку');return root}
ipcMain.handle('project-read',(e,rel)=>pf.read(projectRoot(e),rel));
ipcMain.handle('project-create',(e,rel,kind,content)=>pf.create(projectRoot(e),rel,kind,content));
ipcMain.handle('project-save',(e,rel,content,expected)=>pf.save(projectRoot(e),rel,content,expected));
ipcMain.handle('project-tree',async e=>{let root=roots.get(e.sender.id);if(!root){try{const saved=JSON.parse(await fs.readFile(sessionPath(),'utf8'));if(!saved.root)return null;root=await fs.realpath(saved.root);const data=await tree(root);roots.set(e.sender.id,root);const id=e.sender.id;e.sender.once('destroyed',()=>roots.delete(id));return data}catch{return null}}return tree(root)});
ipcMain.handle('project-close',async e=>{await remember(null);roots.delete(e.sender.id);return true});
app.whenReady().then(()=>{const w=new BrowserWindow({width:1440,height:900,webPreferences:{additionalArguments:['--hs-edition='+app.getVersion()+' · '+require('./package.json').releaseName],preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile('index.html');});
app.on('window-all-closed',()=>{child?.kill();app.quit()});
ipcMain.handle('run',async(e,code,language='python',entry=null)=>{if(child)return false;const sender=e.sender;const file=entry?await pf.resolve(projectRoot(e),entry):null;const python=language==='javascript'||language==='lua'?null:await pythonExecutable(BrowserWindow.fromWebContents(sender));
if(child||(!python&&language!=='javascript'&&language!=='lua'))return false;
child=language==='lua'?spawn(luaExecutable(),file?[file]:['-e',code],{cwd:roots.get(sender.id),windowsHide:true}):language==='javascript'?spawn(process.execPath,(file?[file]:['-e',code]),{cwd:roots.get(sender.id),windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}}):spawn(python,(file?['-u',file]:['-u','-c',code]),{cwd:roots.get(sender.id),windowsHide:true,env:{...process.env,PYTHONIOENCODING:'utf-8',PYTHONUTF8:'1'}});child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');child.stdout.on('data',d=>sender.send('output',d));child.stderr.on('data',d=>sender.send('output',d));child.on('error',err=>sender.send('output',(language==='lua'&&err.code==='ENOENT'?'Lua не найден. Установите Lua 5.4 и перезапустите Hybrid Studio.':err.message)+'\n'));child.on('close',c=>{child=null;sender.send('output',`\n[exit ${c}]\n`);sender.send('done')});return true});ipcMain.on('stdin',(_,s)=>child?.stdin.write(s+'\n','utf8'));ipcMain.on('stop',()=>child?.kill());

let activePrompt;
ipcMain.handle('studio-prompt', (event,message,value)=>{
 if(activePrompt)return null;
 const parent=BrowserWindow.fromWebContents(event.sender);if(!parent)return null;
 return new Promise(resolve=>{
 const w=new BrowserWindow({parent,modal:true,width:460,height:230,resizable:false,show:false,autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,preload:path.join(__dirname,'prompt-preload.js')}});
 activePrompt=w;let result=null;
 const ready=e=>{if(e.sender===w.webContents)e.sender.send('prompt-data',String(message),String(value??''));};
 const submit=(e,v)=>{if(e.sender===w.webContents){result=typeof v==='string'?v:null;w.close();}};
 ipcMain.on('prompt-ready',ready);ipcMain.on('prompt-submit',submit);
 w.once('closed',()=>{ipcMain.removeListener('prompt-ready',ready);ipcMain.removeListener('prompt-submit',submit);activePrompt=null;if(!parent.isDestroyed())parent.focus();resolve(result);});
 w.once('ready-to-show',()=>{w.show();w.focus();});
 w.loadFile(path.join(__dirname,'prompt.html')).catch(()=>{if(!w.isDestroyed())w.close();});
 });
});
ipcMain.handle('studio-confirm',async(e,message)=>{const w=BrowserWindow.fromWebContents(e.sender);const r=await dialog.showMessageBox(w,{type:'question',message:String(message),buttons:['Отмена','Да'],defaultId:1,cancelId:0});return r.response===1;});
ipcMain.handle('studio-alert',async(e,message)=>{await dialog.showMessageBox(BrowserWindow.fromWebContents(e.sender),{type:'info',message:String(message),buttons:['OK']});});

ipcMain.handle('hbp-discover',async(e,lang,lib)=>{
 if(typeof lib!=='string'||lib.length>150||!/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(lib))throw Error('Invalid library name');
 if(lang==='javascript'){const pick=await dialog.showOpenDialog(BrowserWindow.fromWebContents(e.sender),{properties:['openFile'],filters:[{name:'TypeScript declarations',extensions:['ts']}]});if(pick.canceled)return null;return require('./discover').discoverJS(lib,pick.filePaths[0]);}
 if(lang!=='python')throw Error('Unsupported language');
 const python=await pythonExecutable(BrowserWindow.fromWebContents(e.sender));if(!python)return null;
 return new Promise((resolve,reject)=>{const proc=spawn(python,['-I','-S',path.join(app.isPackaged?process.resourcesPath:__dirname,'discover.py'),lib],{windowsHide:true});let out='',err='';const timer=setTimeout(()=>{proc.kill();reject(Error('Discovery timed out'))},10000);proc.stdout.on('data',d=>{out+=d;if(out.length>3000000)proc.kill()});proc.stderr.on('data',d=>{err=(err+d).slice(-2000)});proc.on('error',e=>{clearTimeout(timer);reject(e)});proc.on('close',()=>{clearTimeout(timer);try{const data=JSON.parse(out);if(data.error)throw Error(data.error);resolve(data)}catch(e){reject(Error(err||e.message))}})});
});
