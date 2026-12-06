const { app, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execute = promisify(execFile);

async function isPython3(command) {
  try {
    await execute(command, ['-I', '-S', '-c', 'import sys; sys.exit(sys.version_info.major != 3)'],
      { timeout: 5000, windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

async function pythonExecutable(parent) {
  const settings = path.join(app.getPath('userData'), 'python-path.txt');
  let command;
  try { command = await fs.readFile(settings, 'utf8'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  command ||= process.platform === 'win32' ? 'python' : 'python3';
  if (await isPython3(command)) return command;
  for (;;) {
    const { response } = await dialog.showMessageBox(parent, {
      type: 'info', message: 'Для запуска нужен Python 3',
      detail: 'Выберите интерпретатор или скачайте Python и повторите запуск.',
      buttons: ['Выбрать Python', 'Скачать Python', 'Отмена'], cancelId: 2
    });
    if (response === 1) await shell.openExternal('https://www.python.org/downloads/');
    if (response !== 0) return null;
    const pick = await dialog.showOpenDialog(parent, { properties: ['openFile'] });
    if (pick.canceled) return null;
    const selected = pick.filePaths[0];
    if (await isPython3(selected)) {
      await fs.writeFile(settings, selected);
      return selected;
    }
    await dialog.showMessageBox(parent, { message: 'Выбранный файл не запустил Python 3.' });
  }
}
module.exports = { pythonExecutable };
