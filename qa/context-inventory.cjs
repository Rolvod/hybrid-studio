const fs=require('node:fs');
const path=require('node:path');
const {JSDOM}=require('jsdom');
const root=path.join(__dirname,'..');
function inventory(file){
  const html=fs.readFileSync(path.join(root,file),'utf8');
  const dom=new JSDOM(html,{url:'https://studio.local/',runScripts:'outside-only'});
  const w=dom.window;
  try{
    for(const script of w.document.querySelectorAll('script[src]')){
      const src=script.getAttribute('src');
      let code=fs.readFileSync(path.join(root,src),'utf8');
      if(['editor.js','javascript.js','lua.js'].includes(src)){
        // Capture the production toolbox before rendering it in a browser.
        code=code.replace(/const ws=(?:Blockly|B)\.inject\(/,'const ws=window.captureToolbox(');
      }
      w.captureToolbox=(_,options)=>{w.toolboxDefinition=options.toolbox;throw Error('toolbox ready')};
      try{w.eval(code)}catch(e){if(e.message==='toolbox ready')break;throw e}
    }
    const types=new Set();
    function visit(item){
      if(item.kind==='block')types.add(item.type);
      if(item.custom==='VARIABLE'){types.add('variables_set');types.add('variables_get')}
      for(const nested of item.contents||[])visit(nested);
    }
    visit(w.toolboxDefinition);
    const workspace=new w.Blockly.Workspace();
    try{
      return [...types].sort().map(type=>{
        const b=workspace.newBlock(type);
        const slots=b.inputList.filter(i=>i.connection).map(i=>i.name);
        if(b.nextConnection)slots.push('NEXT');
        b.dispose();
        return [type,slots];
      });
    }finally{workspace.dispose()}
  }finally{w.close()}
}
module.exports={inventory};
if(require.main===module){
  const assert=require('node:assert/strict');
  const roles=require('../block-roles.js');
  for(const file of ['index.html','javascript.html','lua.html']){
    const blocks=inventory(file);
    assert(blocks.length>0);
    for(const [type,slots] of blocks){
      assert(roles.profile(type),file+' '+type);
      for(const slot of slots)assert(roles.role(type,slot),file+' '+type+'.'+slot);
    }
    console.log(file,blocks.length,'blocks,',blocks.reduce((sum,[,slots])=>sum+slots.length,0),'sockets');
  }
}
