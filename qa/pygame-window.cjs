const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');

async function main() {
  const root = path.resolve(__dirname, '..');
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'hs-pygame-'));
  let app;
  try {
    await fs.writeFile(path.join(profile, 'python-path.txt'), process.env.QA_PYTHON);
    app = await _electron.launch({
      executablePath: require('electron'),
      args: [...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--user-data-dir=' + profile, root]
    });
    const page = await app.firstWindow();
    await page.waitForFunction(() => typeof load === 'function');
    for (const stop of [false, true, false]) {
      const source = [
        'import pygame',
        'pygame.display.init()',
        'surface = pygame.display.set_mode((320, 200))',
        'pygame.display.set_caption("Hybrid Studio Pygame")',
        'surface.fill((30, 80, 160))',
        'pygame.display.flip()',
        'driver = pygame.display.get_driver()',
        'assert driver in ("x11", "windows", "wayland", "cocoa"), driver',
        'assert pygame.display.get_wm_info().get("window"), pygame.display.get_wm_info()',
        'print("WINDOW_READY", driver, surface.get_size(), flush=True)',
        ...(stop ? [] : ['pygame.time.set_timer(pygame.QUIT, 400, loops=1)']),
        'while pygame.event.wait().type != pygame.QUIT:',
        '    pass',
        'pygame.quit()',
        'print("QUIT_HANDLED", flush=True)'
      ].join('\n');
      await page.evaluate(code => {
        load({workspace:{blocks:{languageVersion:0,blocks:[{type:'hs_raw',fields:{CODE:code}}]}}});
      }, source);
      await page.locator('#run').click();
      try {
        await page.waitForFunction(() => document.querySelector('#terminal').textContent.includes('WINDOW_READY'));
        if (stop) {
          assert(await page.locator('#run').isDisabled());
          await page.locator('#stop').click();
        }
        await page.waitForFunction(() => !document.querySelector('#run').disabled);
        const output = await page.locator('#terminal').innerText();
        assert.match(output, /WINDOW_READY \S+ \(320, 200\)/);
        // SDL may turn SIGTERM into a handled quit event on Linux.
        if (stop) assert.match(output, /\[exit (?:null|-?\d+)\]/);
        else assert.match(output, /QUIT_HANDLED[\s\S]*\[exit 0\]/);
        console.log(stop ? 'Stopped via Studio' : 'Handled SDL quit', output);
      } catch (error) {
        console.error(await page.locator('#terminal').innerText());
        throw error;
      }
    }
  } finally {
    await app?.close();
    await fs.rm(profile, {recursive:true, force:true});
  }
}
main().catch(error => {console.error(error);process.exitCode=1});
