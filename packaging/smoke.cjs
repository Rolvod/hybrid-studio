// Run in a disposable OS profile. Seed an unpacked project, reopen it in the installed app.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { _electron } = require('playwright-core');
const [mode, executable] = process.argv.slice(2);
const marker = 'hybrid-packaging-smoke';
async function main() {
  const args = mode === 'seed' ? [process.cwd()] : [];
  if (process.platform === 'linux') args.unshift('--no-sandbox');
  const app = await _electron.launch({executablePath: mode === 'seed' ? require('electron') : executable, args, timeout: 60000});
  try {
    const page = await app.firstWindow();
    await page.waitForFunction(() => !!window.Blockly?.getMainWorkspace());
    const manifest = require('../package.json');
    const edition = manifest.version + ' · ' + manifest.releaseName;
    assert.equal(await page.title(), 'Hybrid Studio ' + edition);
    assert.equal(await page.locator('#editionLabel').textContent(), edition + ' · Python');
    const profile = await app.evaluate(({app}) => app.getPath('userData'));
    assert.equal(path.basename(profile), 'hybrid-studio');
    if (mode === 'seed') {
      const project = await fs.mkdtemp(path.join(require('node:os').tmpdir(), 'hybrid-project-'));
      await fs.writeFile(path.join(project, 'example.py'), "print('restored')");
      await page.evaluate(id => {
        const block = Blockly.getMainWorkspace().newBlock('math_number', id);
        block.initSvg(); block.render();
      }, marker);
      await page.waitForFunction(id => localStorage.getItem('hs-project-draft:python')?.includes(id), marker);
      await fs.writeFile(path.join(profile, 'project-session.json'), JSON.stringify({root:project}));
      return;
    }
    assert(await page.evaluate(id => localStorage.getItem('hs-project-draft:python')?.includes(id), marker));
    assert.equal(await page.evaluate(async () => (await studio.projectTree(),await studio.projectRead('example.py'))), "print('restored')");
    for (const [language, code] of [['javascript',"console.log('js-ok')"],['lua',"print('lua-ok')"],['python',"print('py-ok')"]]) {
      const output = await page.evaluate(([language, code]) => new Promise((resolve,reject) => {
        let text = '';
        const timer = setTimeout(()=>reject(Error('Runtime timed out: '+language)),15000);
        studio.output(chunk=>{text+=chunk});
        studio.done(()=>{clearTimeout(timer);resolve(text)});
        studio.run(code,language).then(ok=>{if(!ok)reject(Error('Run rejected'))},reject);
      }), [language, code]);
      assert.match(output, /(?:js|lua|py)-ok/);
      assert.match(output, /\[exit 0\]/);
    }
    for (const [locale, action, diagnostics] of [
      ['kk', 'Көшірмесін жасау', 'Диагностика: айқын қате табылмады'],
      ['en', 'Duplicate', 'Diagnostics: no obvious errors found']
    ]) {
      await page.locator('#hsInterfaceLanguage').selectOption(locale);
      await page.waitForFunction(expected => document.documentElement.lang === expected &&
        !!document.querySelector('#editbar button'), locale);
      assert(await page.locator('#editbar').getByText(action, {exact:true}).count());
      assert.equal(await page.locator('#diagnostics').textContent(), diagnostics);
      const categories = page.locator('.blocklyToolboxCategoryLabel');
      assert(await categories.count() > 0);
      assert.equal(await categories.locator('svg.hsIcon').count(), await categories.count());
    }
    await page.locator('#hsInterfaceLanguage').selectOption('ru');
    await page.waitForFunction(() => document.documentElement.lang === 'ru');
  } finally { await app.close(); }
}
main().catch(error => {console.error(error);process.exitCode=1});
