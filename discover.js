const fs=require('fs'),path=require('path');
const id=/^[A-Za-z_][A-Za-z0-9_]*$/;
const types={number:'number',string:'string',boolean:'boolean',void:'void',any:'any',unknown:'any'};
function scanDeclarations(source,lib){
 const blocks=[],locale={},skipped=[];
 // Deliberately restricted to simple, single-line exported function declarations.
 for(const line of source.split(/\r?\n/)){
 const m=line.match(/^\s*export\s+(?:declare\s+)?function\s+([A-Za-z_]\w*)\s*\(([^()]*)\)\s*:\s*([^;{]+)\s*;?\s*$/);
 if(!m){if(/\bfunction\b/.test(line))skipped.push(line.trim().slice(0,100));continue}
 const [,name,raw,ret]=m;if(blocks.some(b=>b.id===name))continue;
 const params=[];let valid=true;
 for(const part of raw.trim()?raw.split(','):[]){const p=part.trim().match(/^([A-Za-z_]\w*)(\?)?\s*:\s*(number|string|boolean|any|unknown|[A-Za-z_]\w*\[\])$/);if(!p){valid=false;break}if(p[2])break;params.push({name:p[1],type:types[p[3]]||'array'})}
 if(!valid||params.length>20||!Object.hasOwn(types,ret.trim())&&!/^\w+\[\]$/.test(ret.trim())){skipped.push(name);continue}
 blocks.push({id:name,function:lib+'.'+name,parameters:params,returns:types[ret.trim()]||'array'});locale[name]={keywords:[name]};
 if(blocks.length===500)break;
 }
 return {blocks,locale,skipped};
}
function discoverJS(lib,filename){
 if(!id.test(lib))throw Error('Use a simple module identifier');
 if(!filename||!filename.endsWith('.d.ts'))throw Error('Choose a .d.ts declaration file');
 if(fs.statSync(filename).size>2000000)throw Error('File too large');
 return {...scanDeclarations(fs.readFileSync(filename,'utf8'),lib),source:path.basename(filename)};
}
module.exports={scanDeclarations,discoverJS};
