const assert = require('node:assert/strict');
const HBP = require('../packs.js');
const example = require('../examples/pygame-clock-authoring.hbp.json');
const Blockly = require('blockly');
require('blockly/blocks');
const {pythonGenerator, Order} = require('blockly/python');

assert.deepEqual(example._guide.exampleWorkspace, HBP.template('python')._guide.exampleWorkspace);
HBP.register(example, Blockly, pythonGenerator, Order, []);
for (const definition of example.blocks) {
  const workspace = new Blockly.Workspace();
  try {
    Blockly.serialization.workspaces.load(definition.exampleWorkspace, workspace);
    const code = pythonGenerator.workspaceToCode(workspace);
    assert.match(code, /clock = pygame\.time\.Clock\(\)/);
    assert.match(code, /for .* in range\(3\):/);
    assert.match(code, /elapsed_ms = \(clock\)\.tick\(60\)/);
  } finally {
    workspace.dispose();
  }
}
console.log('Pygame authoring examples generate initialized Clock.tick calls');
