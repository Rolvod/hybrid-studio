const {app,BrowserWindow,ipcMain,dialog}=require('electron');const {spawn}=require('child_process');const path=require('path');let child;
app.whenReady().then(()=>{const w=new BrowserWindow({width:1440,height:900,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile('index.html');});
app.on('window-all-closed',()=>{child?.kill();app.quit()});
ipcMain.handle('run',(e,code,language='python')=>{if(child)return false;const sender=e.sender;child=language==='javascript'?spawn(process.execPath,['-e',code],{windowsHide:true,env:{...process.env,ELECTRON_RUN_AS_NODE:'1'}}):spawn(process.platform==='win32'?'python':'python3',['-u','-c',code],{windowsHide:true});child.stdout.on('data',d=>sender.send('output',d.toString()));child.stderr.on('data',d=>sender.send('output',d.toString()));child.on('error',err=>sender.send('output',err.message+'\n'));child.on('close',c=>{child=null;sender.send('output',`\n[exit ${c}]\n`);sender.send('done')});return true});ipcMain.on('stdin',(_,s)=>child?.stdin.write(s+'\n'));ipcMain.on('stop',()=>child?.kill());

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
