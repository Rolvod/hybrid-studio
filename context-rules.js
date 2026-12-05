(function(root){
const labels={hs_oop_constructor:'Создать конструктор',js_oop_constructor:'Создать конструктор',hs_oop_method:'Создать метод',js_oop_method:'Создать метод',math_number:'Число',text:'Текст',logic_boolean:'Истина / ложь',logic_compare:'Сравнить значения',math_arithmetic:'Вычисление',controls_if:'Если условие',controls_repeat_ext:'Повторить',controls_whileUntil:'Пока условие',variables_set:'Задать общую переменную'};
const cache=new Map();
function shape(B,type){if(cache.has(type))return cache.get(type);const w=new B.Workspace();let result=null;try{const b=w.newBlock(type);const c=b.outputConnection||b.previousConnection;if(c)result={type:c.type,checks:c.getCheck()||[]}}catch{}finally{w.dispose()}cache.set(type,result);return result}
function compatible(B,target,s){if(!s)return false;const C=B.ConnectionType;if(target.type===C.INPUT_VALUE?s.type!==C.OUTPUT_VALUE:s.type!==C.PREVIOUS_STATEMENT)return false;const a=target.getCheck()||[];return !a.length||!s.checks.length||a.some(x=>s.checks.includes(x))}
function classBody(owner,target){return /_oop_class$/.test(owner?.type||'')&&owner.getInput('BODY')?.connection===target}
function prepare(B,ws,rows,ctx,target,catalog=[]){
if(!target)return rows;
const p=ctx.lang==='python'?'hs_':'js_',oop=p+'oop_',sc=p+'scope_',body=classBody(ctx.owner,target),value=target.type===B.ConnectionType.INPUT_VALUE;
const node=(type,fields={},inputs={})=>({type,fields,inputs});
const add=(label,type,fields={},inputs={})=>rows.push({label,example:label,n:node(type,fields,inputs),keywords:label,type});
if(body){ctx.hint='Добавить в класс';return ['constructor','method'].map(k=>({label:labels[oop+k],example:k==='constructor'?'__init__ / constructor':'method(...)',n:node(oop+k),keywords:'класс метод конструктор функция',type:oop+k})).filter(r=>compatible(B,target,shape(B,r.n.type)))}
const seen=new Set(rows.map(r=>r.n?.type));
for(const d of catalog)if(!seen.has(d.type)){add(d.label.replace(/%\d+/g,'□'),d.type);seen.add(d.type)}
if(value){for(let x=ctx.owner;x;x=x.getSurroundParent?.()){if(/_scope_def$|_oop_(method|constructor)$/.test(x.type)){for(const name of String(x.getFieldValue('PARAMS')||'').split(',').map(s=>s.trim()).filter(Boolean))add('Аргумент '+name,sc+'get',{NAME:name});for(const b of x.getDescendants(false))if(b.type===sc+'set')add('Локальная '+b.getFieldValue('NAME'),sc+'get',{NAME:b.getFieldValue('NAME')});break}if([sc+'for',sc+'each'].includes(x.type))add('Счётчик '+x.getFieldValue('NAME'),sc+'get',{NAME:x.getFieldValue('NAME')})}}
if(!value){add('Если условие','controls_if');add('Повторить','controls_repeat_ext');add('Задать переменную','variables_set');if(ctx.sc){add('Задать локальную',sc+'set');add('Вернуть результат',sc+'return')}}
return rows.filter(r=>{const t=r.n?.type;if(!t||!compatible(B,target,shape(B,t)))return false;if(/_oop_(method|constructor)$/.test(t))return (target.getCheck()||[]).includes('HS_CLASS_MEMBER');if((target.getCheck()||[]).includes('HS_CLASS_MEMBER'))return false;if(/_scope_return$|^hs_return$/.test(t)&&!ctx.sc)return false;if(/_scope_get$|_scope_set$/.test(t)&&!ctx.sc&&!r.n.fields?.NAME)return false;return true});
}
function rank(rows,ctx,q,search){const a=search(q,rows);return a.map((r,i)=>{let score=root.HBSemantic.score(r,ctx);const t=r.n?.type||'';if(!q.trim()){if(/^(variables_get|.*_scope_get)$/.test(t))score+=35;if(/^(controls_if|controls_repeat_ext|variables_set|hs_print|js_print)$/.test(t))score+=25;if(/^(hs_listop|hs_insert|js_push)$/.test(t))score-=25;}return {r,i,score}}).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.r)}
const api={prepare,rank,compatible,classBody};if(typeof module!=='undefined')module.exports=api;else root.HSContextRules=api;
})(globalThis);