"""Static API discovery: parse source/stubs, never import target modules."""
import ast, json, pathlib, sys, sysconfig, site, re
def typ(node):
    if node is None: return 'any'
    s=ast.unparse(node)
    return {'int':'integer','float':'number','str':'string','bool':'boolean','None':'void','list':'array','tuple':'array'}.get(s,'array' if s.startswith(('list[','tuple[','List[','Tuple[')) else 'any')
def scan(source, module):
    tree=ast.parse(source); blocks=[]; locale={}; skipped=[]
    for n in tree.body:
        if not isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) or n.name.startswith('_'): continue
        a=n.args
        if isinstance(n,ast.AsyncFunctionDef) or a.vararg or a.kwarg or any(x is None for x in a.kw_defaults) or n.decorator_list:
            skipped.append(n.name); continue
        args=a.posonlyargs+a.args
        if len(args)>20: skipped.append(n.name); continue
        required=len(args)-len(a.defaults)
        # Optional arguments are omitted in this conservative v1 representation.
        params=[{'name':x.arg,'type': 'any' if typ(x.annotation)=='void' else typ(x.annotation)} for x in args[:required]]
        b={'id':n.name,'function':module+'.'+n.name,'parameters':params,'returns':typ(n.returns)}
        if any(x['id']==n.name for x in blocks): continue
        blocks.append(b); locale[n.name]={'description':(ast.get_docstring(n) or '')[:500],'keywords':[n.name]}
    return blocks[:500],locale,skipped
def main():
    module=sys.argv[1]
    if not re.fullmatch(r'[A-Za-z_]\w*(\.[A-Za-z_]\w*)*',module, re.ASCII): raise ValueError('Invalid module')
    roots=[sysconfig.get_path('stdlib'),sysconfig.get_path('purelib'),sysconfig.get_path('platlib'),site.getusersitepackages()]
    rel=pathlib.Path(*module.split('.'))
    candidates=[pathlib.Path(root)/p for root in roots if root for p in (rel.with_suffix('.pyi'),rel/'__init__.pyi',rel.with_suffix('.py'),rel/'__init__.py')]
    p=next((p for p in candidates if p.is_file()),None)
    if p is None: raise ValueError('No Python source/stub found; native modules require a stub or manual pack')
    if p.stat().st_size>2_000_000: raise ValueError('Source too large')
    b,l,s=scan(p.read_text(encoding='utf-8-sig'),module)
    print(json.dumps({'blocks':b,'locale':l,'skipped':s,'source':str(p)}))
if __name__=='__main__':
    try: main()
    except Exception as e: print(json.dumps({'error':str(e)}))
