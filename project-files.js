const fs=require('node:fs/promises'),path=require('node:path');
async function resolve(root,rel,missing=false){if(typeof rel!=='string'||!rel||path.isAbsolute(rel)||rel.split(/[\\/]/).some(x=>!x||x==='.'||x==='..'||x.includes(':')))throw Error('Недопустимый путь');let p=root;const parts=rel.split(/[\\/]/);for(let i=0;i<parts.length;i++){p=path.join(p,parts[i]);try{const s=await fs.lstat(p);if(s.isSymbolicLink())throw Error('Символьные ссылки не поддерживаются')}catch(e){if(!(missing&&i===parts.length-1&&e.code==='ENOENT'))throw e}}return p}
async function read(root,rel){const p=await resolve(root,rel);const s=await fs.stat(p);if(!s.isFile()||s.size>5*1024*1024)throw Error('Файл слишком большой или не является файлом');return fs.readFile(p,'utf8')}
async function create(root,rel,kind,content=''){const p=await resolve(root,rel,true);if(kind==='directory')await fs.mkdir(p);else await fs.writeFile(p,content,{flag:'wx',encoding:'utf8'})}
const pendingSaves = new Map();

async function save(root, rel, content, expected) {
  if (typeof content !== 'string' || content.length > 5 * 1024 * 1024) {
    throw Error('Слишком большой файл');
  }
  const target = await resolve(root, rel);
  const key = process.platform === 'win32' ? target.toLowerCase() : target;
  const previous = pendingSaves.get(key) || Promise.resolve();

  const write = previous.then(async () => {
    if (await read(root, rel) !== expected) {
      throw Error('Файл изменён вне редактора. Откройте его заново.');
    }
    const temp = target + '.hs-' + require('node:crypto').randomUUID() + '.tmp';
    try {
      await fs.writeFile(temp, content, {flag: 'wx', encoding: 'utf8'});
      await fs.rename(temp, target);
    } finally {
      await fs.unlink(temp).catch(() => {});
    }
  });

  // A rejected save still releases the queue for the next caller.
  const tail = write.catch(() => {});
  pendingSaves.set(key, tail);
  try {
    await write;
  } finally {
    if (pendingSaves.get(key) === tail) pendingSaves.delete(key);
  }
}
module.exports={read,create,save,resolve};
