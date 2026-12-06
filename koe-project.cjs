const assert=require('node:assert/strict'),fs=require('node:fs'),S=require('./project-symbols'),K=require('./semantic');
const report=[];function test(name,fn){try{fn();report.push({name,status:'PASS'})}catch(e){report.push({name,status:'FAIL',error:e.message})}}
const block=(type,fields={},inputs={})=>({type,fields,inputs});
function link(a){for(let i=0;i<a.length-1;i++)a[i].next={block:a[i+1]};return a[0]}
function live(b,enabled=true){return {type:b.type,getFieldValue:k=>b.fields[k],getInputTargetBlock:k=>b.inputs[k]?.block?live(b.inputs[k].block):null,getNextBlock:()=>b.next?live(b.next.block):null,isEnabled:()=>enabled,getSurroundParent:()=>null}}
let seed=20261206;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const rounds=Number(process.env.KOE_ROUNDS||250);
for(const lang of ['python','javascript'])for(let i=0;i<rounds;i++){
const py=lang==='python',p=py?'hs_':'js_',name='Player'+i,method='method'+rand(10000),prop='prop'+rand(10000),fn='calc'+i,n=rand(5),m=rand(5),k=rand(7),args=Array.from({length:n},(_,j)=>'a'+j),ma=Array.from({length:m},(_,j)=>'b'+j),fa=Array.from({length:k},(_,j)=>'c'+j);
const cls=block(p+'oop_class',{NAME:name,BASE:''},{BODY:{block:link([block(p+'oop_constructor',{PARAMS:args.join(', ')},{BODY:{block:block(p+'oop_self_set',{NAME:prop})}}),block(p+'oop_method',{NAME:method,PARAMS:ma.join(', ')})])}});
const func=block(p+'scope_def',{NAME:fn,PARAMS:fa.join(', ')}),roots=[cls,func];if(!py)roots.push(block('js_project_export',{NAME:name}),block('js_project_export',{NAME:fn}));
const data={workspace:{blocks:{blocks:roots}}},idx=S.scan(data,lang),path='src/model'+i+'.hybrid.json',active='src/main.hybrid.json',mod=py?'src.model'+i:'./model'+i+'.js',index=new Map([[path,idx]]);
const imp=x=>live(block(p+'project_import',{MODULE:mod,NAME:x}));const imports=[imp(name),imp(fn)],assign=live(block('variables_set',{VAR:'v'},{VALUE:{block:block(p+'oop_new'+n,{NAME:name})}}));
const ws={getTopBlocks:()=>imports,getAllBlocks:()=>[...imports,assign],getVariableMap:()=>({getAllVariables:()=>[{name:'player',getId:()=> 'v'}]})};
global.HSProjectContext=()=>S.imported(ws,lang,index,active);const ctx=K.analyze(ws,null,null,lang),rows=K.enrich([],ctx,ws),has=(type,n)=>rows.some(r=>r.n.type===type&&r.n.fields.NAME===n);
const t=(label,f)=>test(lang+'/'+i+'/'+label,f);
t('resolve',()=>assert.equal(S.resolve(mod,active,lang),path));
t('constructor signature',()=>assert.deepEqual(idx.classes.get(name).args,args));
t('method signature',()=>assert.deepEqual(idx.classes.get(name).methods.get(method),ma));
t('property',()=>assert(idx.classes.get(name).props.has(prop)));
t('function signature',()=>assert.deepEqual(idx.functions.get(fn),fa));
t('import class',()=>assert(ctx.classes.has(name)));
t('import function',()=>assert(ctx.functions.has(fn)));
t('constructor suggestion',()=>assert(has(p+'oop_new'+n,name)));
t('method value suggestion',()=>assert(has(p+'oop_call'+m,method)));
t('method statement suggestion',()=>assert(has(p+'oop_call'+m+'_stmt',method)));
t('receiver binding',()=>assert(rows.some(r=>r.n.fields.NAME===method&&r.n.inputs.OBJ?.fields.VAR==='v')));
t('property suggestion',()=>assert(has(p+'oop_get',prop)));
t('function value suggestion',()=>assert(has(p+'scope_call'+k,fn)));
t('function statement suggestion',()=>assert(has(p+'scope_call'+k+'_stmt',fn)));
t('variable inference',()=>assert.equal(ctx.env.get('v'),'class:'+name));
t('unimported isolation',()=>assert.equal(S.imported({...ws,getTopBlocks:()=>[]},lang,index,active).classes.size,0));
t('disabled import',()=>assert.equal(S.imported({...ws,getTopBlocks:()=>[live(block(p+'project_import',{MODULE:mod,NAME:name}),false)]},lang,index,active).classes.size,0));
t('missing module',()=>assert.equal(S.imported(ws,lang,new Map(),active).classes.size,0));
t('missing symbol',()=>assert.equal(S.imported({...ws,getTopBlocks:()=>[imp('Missing')]},lang,index,active).classes.size,0));
t('closed project',()=>assert.equal(S.imported(ws,lang,index,null).classes.size,0));
t('changed constructor',()=>{cls.inputs.BODY.block.fields.PARAMS='updated';index.set(path,S.scan(data,lang));assert.deepEqual(K.analyze(ws,null,null,lang).classes.get(name).args,['updated'])});
t('removed module',()=>{index.delete(path);assert.equal(K.analyze(ws,null,null,lang).classes.size,0)});
if(!py)t('private exports',()=>assert.equal(S.scan({blocks:{blocks:[cls,func]}},lang).classes.size,0));
}
const fail=report.filter(x=>x.status==='FAIL');fs.writeFileSync('koe-project-report.json',JSON.stringify({total:report.length,pass:report.length-fail.length,fail:fail.length,report},null,2));console.log(JSON.stringify({total:report.length,pass:report.length-fail.length,fail:fail.length}));console.log(fail.slice(0,20));process.exitCode=fail.length?1:0;