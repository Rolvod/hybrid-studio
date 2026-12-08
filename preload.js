const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('studio',{projectRead:p=>ipcRenderer.invoke('project-read',p),projectCreate:(p,k,c)=>ipcRenderer.invoke('project-create',p,k,c),projectSave:(p,c,e)=>ipcRenderer.invoke('project-save',p,c,e),projectOpen:()=>ipcRenderer.invoke('project-open'),projectTree:()=>ipcRenderer.invoke('project-tree'),projectClose:()=>ipcRenderer.invoke('project-close'),discover:(lang,lib)=>ipcRenderer.invoke('hbp-discover',lang,lib),prompt:(message,value)=>ipcRenderer.invoke('studio-prompt',message,value),confirm:message=>ipcRenderer.invoke('studio-confirm',message),alert:message=>ipcRenderer.invoke('studio-alert',message),run:(c,l,p)=>ipcRenderer.invoke('run',c,l,p),input:s=>ipcRenderer.send('stdin',s),stop:()=>ipcRenderer.send('stop'),output:f=>ipcRenderer.on('output',(_,s)=>f(s)),done:f=>ipcRenderer.on('done',()=>f())});

window.addEventListener('DOMContentLoaded', () => {
  const label = document.getElementById('editionLabel');
  const argument = process.argv.find(value => value.startsWith('--hs-edition='));
  if (!label || !argument) return;
  const edition = argument.slice('--hs-edition='.length);
  label.textContent = edition + ' · ' + label.textContent;
  document.title = 'Hybrid Studio ' + edition;
});
