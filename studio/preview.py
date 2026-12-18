from pathlib import Path
import json,re,base64,os
from urllib.parse import urlsplit
os.chdir(Path(__file__).parent)
d=Path('dist').resolve()
def encode(p):return base64.b64encode(p.read_bytes()).decode()
data={}
for file in d.rglob('index.html'):
 def rewrite(m):
  a,u=m.groups()
  if u.startswith(('https:','tel:','#')):return m[0]
  if u.endswith('style.css') or u.endswith(('callback.js','quick.js')) or u=='app.js' or u.endswith('/app.js'):return m[0]
  if 'assets/' in u:return a+'="@@'+u.split('/')[-1]+'@@"'
  q=urlsplit(u);dest=(file.parent/q.path).resolve().relative_to(d).as_posix()
  return 'data-route="'+dest+('" data-query="'+q.query if q.query else '')+'" href="#'+q.fragment+'"'
 s=re.sub('(href|src|poster)="([^"]+)"',rewrite,file.read_text())
 s=re.sub('<script src="[^"]*(?:app|callback|quick).js"></script>','',s)
 s=re.sub('<link rel="stylesheet"[^>]+>','',s)
 data[file.relative_to(d).as_posix()]=s
css=Path('style.css').read_text()
for p in (d/'assets').glob('*.ttf'):css=css.replace('assets/'+p.name,'data:font/ttf;base64,'+encode(p))
def js(x):return json.dumps(x,ensure_ascii=False).replace('<','\\u003c')
Path('../Webora_Apercu.html').write_text("""<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Webora Agency • Aperçu</title><style>body{margin:0}iframe{border:none;width:100%;height:100dvh;display:block}</style><iframe title="Webora"></iframe><script>
const pages="""+js(data)+""",css="""+js(css)+""",assets="""+js({p.name:encode(p) for p in (d/'assets').glob('*') if p.suffix in ['.webp','.mp4']})+""",app="""+js(Path('app.js').read_text()+';'+Path('callback.js').read_text()+';'+Path('quick.js').read_text())+""";
const frame=document.querySelector('iframe')
function display(){
 let [path,anchor,query]=location.hash.slice(1).split('~');if(!Object.hasOwn(pages,path))path='index.html'
 frame.onload=()=>{
 const doc=frame.contentDocument
 doc.addEventListener('click',e=>{let a=e.target.closest('a[data-route]');if(!a)return;e.preventDefault();const target=a.getAttribute('href').slice(1);if(path===a.dataset.route){if(target)doc.getElementById(target)?.scrollIntoView();else frame.contentWindow.scrollTo(0,0);return} location.hash=a.dataset.route+'~'+target+'~'+encodeURIComponent(a.dataset.query||'')})
 if(anchor)doc.getElementById(anchor)?.scrollIntoView()
 }
 frame.srcdoc=pages[path].replace(/@@([a-z0-9.-]+)@@/g,(_,k)=>(k.endsWith('.mp4')?'data:video/mp4;base64,':'data:image/webp;base64,')+assets[k]).replace('<body>','<style>'+css+'</style><body data-query="'+(query&&/^topic%3D[a-z0-9-]+$/i.test(query)?decodeURIComponent(query):'')+'">').replace('</body>',()=>'<script>'+app+'<\\/script></body>')
}
onhashchange=display;display()
</script></html>""")
