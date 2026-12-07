// Refine compatible suggestions using the selected value socket and its lexical surroundings.
const HSContextIntent = (() => {
  const literals = {number:'math_number', string:'text', boolean:'logic_boolean', array:'lists_create_with'};
  const simpleTypes = new Map(Object.entries({
    math_number:'number', math_arithmetic:'number', hs_math:'number', lua_math:'number',
    lua_length:'number', lua_random:'number', text_length:'number', lists_length:'number',
    text:'string', lua_concat:'string', lua_input:'string', lua_join:'string',
    logic_boolean:'boolean', logic_compare:'boolean', text_isEmpty:'boolean', lists_isEmpty:'boolean',
    lists_create_with:'array', lists_repeat:'array', lua_table:'array', lua_empty:'array'
  }));
  function blockType(block, env){
    if(!block)return;
    if(block.type==='variables_get')return env?.get(block.getFieldValue('VAR'));
    return simpleTypes.get(block.type) || block.outputConnection?.getCheck()?.[0]?.toLowerCase();
  }
  function rank(rows, owner, target, semantic){
    if(!owner || !target)return rows;
    const input=owner.inputList.find(item=>item.connection===target);
    if(target===owner.nextConnection && ['variables_set','lua_local'].includes(owner.type)){
      const id=owner.getFieldValue('VAR');
      // Prefer actions with the assigned variable already connected to an argument.
      function usesAssignedValue(node){
        if(node.type==='variables_get')return node.fields?.VAR===id;
        return Object.values(node.inputs||{}).some(usesAssignedValue);
      }
      const relevant=[], rest=[];
      for(const row of rows)(usesAssignedValue(row.n||row)?relevant:rest).push(row);
      return relevant.concat(rest);
    }
    if(!input || input.type!==Blockly.inputs.inputTypes.VALUE)return rows;
    const slot=input.name, type=owner.type;
    const comparison=type==='logic_compare' && ['A','B'].includes(slot);
    const print=['lua_print','hs_print','js_print'].includes(type);
    let want=semantic?.want;
    if(comparison)want=blockType(owner.getInputTargetBlock(slot==='A'?'B':'A'),semantic?.env);
    else if(type==='lua_repeat'&&slot==='N' || ['math_arithmetic','lua_random','lua_math'].includes(type))want='number';
    else if(type.startsWith('lua_')&&slot==='T')want='array';
    else if(type==='lua_concat' || type==='lua_join'&&slot==='X')want='string';
    else if(['lua_if','lua_while'].includes(type)&&slot==='COND')want='boolean';
    const peer=comparison?owner.getInputTargetBlock(slot==='A'?'B':'A'):null;
    if(!literals[want] && !print && peer?.type!=='variables_get')return rows;

    // The closest preceding assignment wins. Do not visit sibling branches or later statements.
    const recent=new Map();
    let remaining=32;
    for(let level=owner;level && remaining>0;level=level.getSurroundParent()){
      for(let prev=level.getPreviousBlock();prev && remaining>0;prev=prev.getPreviousBlock()){
        remaining--;
        if(!['lua_local','variables_set'].includes(prev.type))continue;
        const id=prev.getFieldValue('VAR');
        if(!recent.has(id))recent.set(id,{order:recent.size,
          type:blockType(prev.getInputTargetBlock(prev.type==='lua_local'?'X':'VALUE'),semantic?.env)});
      }
      remaining--;
    }
    if(peer?.type==='variables_get')want=recent.get(peer.getFieldValue('VAR'))?.type || want;
    const count=type==='lua_repeat'&&slot==='N' || type==='controls_repeat_ext'&&slot==='TIMES';
    const commonOutput=['text','math_number','lists_create_with'];
    const scored=rows.map((row,index)=>{
      const n=row.n||row, assigned=n.type==='variables_get'?recent.get(n.fields?.VAR):null;
      let score=0;
      if(want && n.type===literals[want])score=count?110:80;
      else if(assigned && (print||assigned.type===want))score=(assigned.order<3?100:50)-Math.min(assigned.order,15);
      else if(print && commonOutput.includes(n.type))score=70-commonOutput.indexOf(n.type);
      else if(want && simpleTypes.get(n.type)===want)score=20;
      return {row,index,score};
    });
    return scored.sort((a,b)=>b.score-a.score || a.index-b.index).map(item=>item.row);
  }
  return {rank};
})();
