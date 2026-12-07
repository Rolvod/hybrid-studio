"""Static discovery without importing target packages."""
import importlib.util
import ast, json, pathlib, sys, sysconfig, site, re, importlib.metadata as md
def typ(node):
    if node is None: return 'any'
    s=ast.unparse(node).strip("'\"")
    return {'int':'integer','float':'number','str':'string','bool':'boolean','None':'void','list':'array','tuple':'array'}.get(s,'array' if s.startswith(('list[','tuple[','List[','Tuple[')) else 'any')
def roots():
    # -S keeps startup hooks disabled but on Python <=3.13 also hides the venv prefix.
    bindir = pathlib.Path(sys.executable).absolute().parent
    for prefix in (bindir.parent, bindir):
        cfg = prefix / 'pyvenv.cfg'
        if cfg.is_file():
            settings = dict(line.split('=', 1) for line in cfg.read_text(encoding='utf-8').splitlines() if '=' in line)
            shared = any(k.strip().lower() == 'include-system-site-packages' and v.strip().lower() == 'true'
                         for k, v in settings.items())
            env_paths = site.getsitepackages([str(prefix)])
            break
    else:
        env_paths, shared = [], True
    paths = [sysconfig.get_path('stdlib'), *env_paths]
    if shared:
        paths += [sysconfig.get_path('purelib'), sysconfig.get_path('platlib')]
        paths += site.getsitepackages()+[site.getusersitepackages()]
        paths += ['/usr/lib/python3/dist-packages','/usr/local/lib/python3/dist-packages']
    return list(dict.fromkeys(pathlib.Path(p) for p in paths if p and pathlib.Path(p).is_dir()))
def norm(s): return re.sub(r'[-_.]+','-',s).lower()
def resolve(name,paths):
    aliases={'beautifulsoup4':'bs4','fastapi':'fastapi','pillow':'PIL','pyyaml':'yaml','scikit-learn':'sklearn'}
    if norm(name) in aliases:return aliases[norm(name)]
    for d in md.distributions(path=paths):
        if norm(d.metadata.get('Name',''))!=norm(name):continue
        top=(d.read_text('top_level.txt') or '').splitlines()
        top=[x for x in top if x.isidentifier()]
        if len(top)==1:return top[0]
    return name
def locate(module,paths):
    rel=pathlib.Path(*module.split('.'))
    for root in paths:
        for p in (rel.with_suffix('.pyi'),rel/'__init__.pyi',rel.with_suffix('.py'),rel/'__init__.py'):
            f=root/p
            if f.is_file():return f
def scan(module,paths):
    blocks=[];locale={};skipped=[];cache={}
    def tree(mod):
        if mod not in cache:
            p=locate(mod,paths)
            if not p or p.stat().st_size>2000000:return None
            cache[mod]=(ast.parse(p.read_text(encoding='utf-8-sig')),p)
        return cache[mod]
    def origin(mod, path, node):
        package = mod if path.name.startswith('__init__.') else mod.rpartition('.')[0]
        return importlib.util.resolve_name('.' * node.level + (node.module or ''), package)

    def find(mod,name,depth=0):
        if depth>5:return None
        item=tree(mod)
        if not item:return None
        t,p=item
        for n in t.body:
            if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef)) and n.name==name:return n
            if isinstance(n,ast.ImportFrom):
                for a in n.names:
                    if (a.asname or a.name)!=name:continue
                    target=origin(mod,p,n)
                    if target:return find(target,a.name,depth+1)
    def add(name,n):
        if name.startswith('_') or any(b['id']==name for b in blocks):return
        cls=isinstance(n,ast.ClassDef)
        class_node=n if cls else None
        doc=ast.get_docstring(n) or ''
        if cls:
            init=next((x for x in n.body if isinstance(x,ast.FunctionDef) and x.name=='__init__'),None)
            if init is None:skipped.append(name+': inherited/unknown constructor');return
            n=init
        if not isinstance(n,ast.FunctionDef):skipped.append(name+': unsupported callable');return
        a=n.args
        if n.decorator_list or any(x is None for x in a.kw_defaults):
            skipped.append(name+': decorator or required keyword-only argument');return
        args=a.posonlyargs+a.args
        if cls:args=args[1:]
        required=max(0,len(args)-len(a.defaults))
        if len(args)>20:skipped.append(name+': too many arguments');return
        # Emit a required-only variant and an explicit full positional variant.
        for count in sorted(set([required,len(args)])):
            bid=name if count==required else name+'_full'
            if any(b['id']==bid for b in blocks):continue
            params=[{'name':x.arg,'type':'any' if typ(x.annotation)=='void' else typ(x.annotation)} for x in args[:count]]
            blocks.append({'id':bid,'function':module+'.'+name,'parameters':params,'returns':'any' if cls else typ(n.returns),**({'kind':'constructor','resultType':module+'.'+name} if cls else {})})
            locale[bid]={'description':(doc or ast.get_docstring(n) or '')[:500],'keywords':[name]}
        if a.vararg or a.kwarg or a.kwonlyargs:skipped.append(name+': variadic/keyword-only arguments omitted')
        if class_node:
            for m in class_node.body:
                if len(blocks)>=480:break
                if not isinstance(m,ast.FunctionDef) or m.name.startswith('_') or m.decorator_list:continue
                a=m.args
                if any(x is None for x in a.kw_defaults):continue
                pos=(a.posonlyargs+a.args)[1:]
                required=max(0,len(pos)-len(a.defaults))
                if len(pos)>20:continue
                for count in sorted(set([required,len(pos)])):
                    bid=name+'_'+m.name+('_full' if count!=required else '')
                    if any(b['id']==bid for b in blocks):continue
                    blocks.append({'id':bid,'kind':'method','function':m.name,'receiverType':module+'.'+name,'parameters':[{'name':x.arg,'type':'any' if typ(x.annotation)=='void' else typ(x.annotation)} for x in pos[:count]],'returns':typ(m.returns)})
                    locale[bid]={'description':(ast.get_docstring(m) or '')[:500],'keywords':[name,m.name]}
    item=tree(module)
    if not item:raise ValueError('Source not found for '+module+'; check installation or use manual HBP')
    t,p=item
    for n in t.body:
        if len(blocks)>=480:break
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef,ast.ClassDef)):add(n.name,n)
        elif isinstance(n,ast.ImportFrom):
            for a in n.names:
                name=a.asname or a.name
                if name=='*':
                    try:
                        source = origin(module,p,n)
                        imported = tree(source)
                        if not imported: continue
                        # Only expose names explicitly exported by a literal __all__.
                        for declaration in imported[0].body:
                            if not isinstance(declaration, ast.Assign) or not any(isinstance(k, ast.Name) and k.id=='__all__' for k in declaration.targets):
                                continue
                            value = declaration.value
                            if isinstance(value, (ast.List, ast.Tuple)):
                                for member in value.elts:
                                    if len(blocks)>=480: break
                                    if isinstance(member, ast.Constant) and isinstance(member.value,str):
                                        definition=find(source, member.value)
                                        if definition: add(member.value,definition)
                    except (ImportError,SyntaxError,OSError,UnicodeError):
                        skipped.append(name+': source unreadable')
                    continue
                if name.startswith('_'):continue
                try:
                    target=find(module,name)
                    if target:add(name,target)
                except (ImportError,SyntaxError,OSError,UnicodeError):skipped.append(name+': source unreadable')
    return {'module':module,'blocks':blocks[:500],'locale':locale,'skipped':skipped,'source':str(p)}
def main():
    name=sys.argv[1]
    if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_.-]*',name):raise ValueError('Invalid package name')
    paths=roots();module=resolve(name,paths)
    if not all(x.isidentifier() and x.isascii() for x in module.split('.')):raise ValueError('Unknown import name')
    print(json.dumps(scan(module,paths)))
if __name__=='__main__':
    try:main()
    except Exception as e:print(json.dumps({'error':str(e)}))
