from pathlib import Path
from showcase import gallery,related as example_block
import re,json,base64,shutil,html,io
from PIL import Image
from datetime import date
root=Path(__file__).resolve().parent
import os
os.chdir(root)
out=Path('dist');out.mkdir(exist_ok=True)
cfg=json.load(open('settings.json'))
assert all(type(p) in (int,float) and p>0 for p in cfg['prices'][:2])
assert not any('<' in str(v) for k,v in cfg.items() if k!='overrides')
brand='Webora Agency'
site='https://weboraagency.online/'
assets=Path('assets');assets.mkdir(exist_ok=True)
if Path('../black-friday/index.html').exists():
 imgs=re.findall('data:image/jpeg;base64,([A-Za-z0-9+/=]+)',Path('../black-friday/index.html').read_text())
 for i in [0,2,3]:(assets/f'{i}.jpg').write_bytes(base64.b64decode(imgs[i]))
 for f in ['webora-symbol','portfolio/al-akaria-transactions','portfolio/le-relais-immobilier']:shutil.copy('../assets/'+f+'.webp',assets)
for i in [0,2,3]:
 im=Image.open(assets/f'{i}.jpg');im.thumbnail((1440,900));im.save(assets/f'{i}.webp',quality=89)
shutil.copytree(assets,out/'assets',dirs_exist_ok=True,ignore=shutil.ignore_patterns('*.jpg'))
for f in ['style.css','quick.js','app.js','admin.html','admin.js','callback.js'] :shutil.copy(f,out)
def read(f):return [s.split('|') for s in Path(f+'.txt').read_text().splitlines() if s]
D=read('data');C=read('cities');F=read('faq');guides=read('guides')
langs=['fr','en','ar']
def loc(k,l):return ('' if not l else langs[l]+'/')+(k+'/' if k else '')
def link(k,label,cl=''):return f'<a class="{cl}" href="{pre+loc(k,L)}index.html">{label}</a>'
def tr(s):return s.split('|')[L] if '|' in s else s
def t(s):return re.sub(r'\{([^{}]+)\}',lambda m:tr(m[1]),s)
pages={};urls=[];kw=[]
for L,lang in enumerate(langs):
 groups=[tr(x) for x in ['Services|Services|الخدمات','Métiers|Industries|المهن','Journal|Journal|المجلة','Villes|Cities|المدن','Projets|Work|المشاريع']]
 data={}
 for i,r in enumerate(D+C):
  g=0 if i<10 else 1 if i<26 else 2 if i<38 else 3
  k=['','creation-site-web-','blog-','creation-site-web-'][g]+r[0]+('-maroc' if g==1 else '')
  title=r[1+L] if g!=3 else r[2 if L==2 else 1]
  if g in [1,3]:title=tr('Création de site web · |Web design · |تصميم مواقع · ')+title
  data[k]=(g,title,r[-3+L])
 projects=['DreamHouse','Dr Anas Laasry','Prospecta CRM','Al Akaria','Le Relais']
 images=['0','2','3','al-akaria-transactions','le-relais-immobilier']
 paths=['dreamhouse','cabinet-dentaire-laasry','crmprospecta','alakaria-','le-relais-de-l-immobilier']
 cases=['Passer de la sélection de biens à la demande de visite sans perdre la référence.|Keep the listing ID from search to viewing request.|احفظ مرجع العقار عند طلب الزيارة.','Réunir les soins, le plan du cabinet et la prise de rendez-vous sur mobile.|Connect treatment information, directions and mobile appointments.|اجمع الخدمات والعنوان وحجز الموعد.','Retrouver les demandes et organiser les relances commerciales.|Find enquiries and organise follow-ups.|نظم الطلبات ومتابعة العملاء.','Explorer les annonces puis accéder au détail du bien.|Browse listings and open property details.|تصفح الإعلانات وتفاصيل العقار.','Découvrir les services immobiliers et contacter un conseiller.|Explore property services and reach an adviser.|اكتشف الخدمات وتواصل مع مستشار.']
 cats=['immo','care','crm','immo','immo']
 for slug,image,category,name,*copy in read('projects'):
  idx=0 if slug=='caribi-group' else len(projects)
  for seq,value in zip([projects,paths,images,cats,cases],[name,slug,image,category,'|'.join(copy)]):seq.insert(idx,value)
 for i,name in enumerate(projects):data['projet-'+paths[i]]=(4,name,tr(cases[i]))
 examples={row[0]:(row[1].split(','),row[2+L]) for row in read('examples')}
 for key in ['']+list(data):
  route=loc(key,L);pre='../'*route.count('/')
  home=pre+loc('',L)+'index.html'
  def img(i):return pre+'assets/'+images[i]+'.webp'
  def listing(g):return ''.join(link(k,v[1]+' <span>↗</span>','row') for k,v in data.items() if v[0]==g and k!=key)
  def faq(i):
   q,a=F[i][L],F[i][L+3];return f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>'
  switches=''.join(link('',x.upper()) if False else f'<a href="{pre+loc(key,j)}index.html" lang="{x}" class="{"on" if j==L else ""}">{x.upper()}</a>' for j,x in enumerate(langs))
  nav=''.join(f'<a href="{home}#{k}">{tr(v)}</a>' for k,v in zip(['services','work','prices','about','blog','contact'],['Services|Services|الخدمات','Réalisations|Work|الأعمال','Tarifs|Pricing|الأثمنة','Agence|Studio|الوكالة','Blog|Blog|المدونة','Contact|Contact|اتصل بنا']))
  cta=tr('Maquette gratuite|Free mockup|تصميم أولي مجاني')
  header=f'<header><div class="bar"><a class="logo" href="{home}"><img src="{pre}assets/webora-symbol.webp" alt="">webora<span>.</span></a><nav>{nav}</nav><div class="langs">{switches}</div><a class="btn small" href="{home}#contact">{cta} ↗</a><button class="menu" aria-label="Menu" aria-expanded="false">☰</button></div></header>'
  title=tr('Création de sites web professionnels au Maroc|Professional web design in Morocco|تصميم مواقع احترافية في المغرب')
  desc=tr('Webora Agency à Casablanca. Découvrez nos sites vitrines, boutiques et CRM. Demandez votre maquette gratuite.|Explore our websites, shops and CRM projects in Casablanca. Request a free mockup.|اكتشف مواقع ومتاجر وأنظمة ويبورا بالدار البيضاء واطلب تصميما أوليا مجانيا.')
  typ='WebPage'
  if not key:
   body=t(Path('home.tpl').read_text().replace('%QUICK',Path('quick.tpl').read_text()))
   for j in range(5):body=body.replace('%G'+str(j),gallery(j,data,examples,paths,projects,img,link,tr,lang) if j in [0,2] else listing(j))
   cards=''
   for j,name in enumerate(projects):
    cat=cats[j]; fit='photo' if j in (6,7,8) else 'full' if j in (10,11,12) else ''
    cards+=f'<article data-cat="{cat}"><img class="{fit}" loading="lazy" src="{img(j)}" alt="{name}"><h3>{name}</h3><p>{tr(cases[j])}</p>'+link('projet-'+paths[j],tr('Découvrir le projet|Explore project|اكتشف المشروع')+' ↗')+'</article>'
   for a,b in {'%CARDS':cards,'%FAQ':''.join(map(faq,range(len(F)))),'%IMG':img(0),'%P0':str(cfg['prices'][0]),'%P1':str(cfg['prices'][1]),'%IND':''.join('<option>'+v[1].split(' · ')[-1]+'</option>' for v in data.values() if v[0]==1)}.items():body=body.replace(a,b)
  else:
   g,title,desc=data[key];title,desc=cfg['overrides'].get(lang+'/'+key,[title,desc])
   pages[lang+"/"+key]=[title,desc]
   typ=['Service','Service','Article','Service','CreativeWork'][g]
   title=html.escape(title);desc=html.escape(desc)
   j=(paths.index(key[7:]) if g==4 else 2 if 'dent' in key or 'medec' in key else 3 if 'crm' in key else 1 if 'immo' in key else 0)
   if key in examples:j=paths.index(examples[key][0][0])
   if g==3:
    city,project,sector,*tips=next(row for row in read('local') if key=='creation-site-web-'+row[0])
    j=paths.index(project)
    service='boutique-en-ligne' if city in ['fes','safi','meknes','kenitra'] else 'creation-site-web-'+sector+'-maroc'
   extra=''
   if g==4:
    extra='<button id="device">'+tr('Cadre mobile / bureau|Mobile / desktop frame|إطار الهاتف أو الحاسوب')+'</button>'
    if j<11:
     source='https://github.com/soumialahnini95-sketch/'+paths[j]
     extra+=f' <a target="_blank" rel="noopener" href="{source}">GitHub ↗</a>'
    if j in [0,1,4,5,6,8,9,10]:
     demo='https://soumialahnini95-sketch.github.io/'+paths[j]+'/'+('docs/' if j==10 else '')
     extra+=f' <a target="_blank" rel="noopener" href="{demo}">'+tr('Voir le site|Visit site|زيارة الموقع')+' ↗</a>'
   elif g==0:extra=''
   elif g!=2:extra=tr('Exemple de démonstration|Demo example|نموذج توضيحي')+' · '+link('projet-'+paths[j],projects[j])
   else:extra=link(['site-vitrine','developpement','boutique-en-ligne','seo','landing-page','creation-site-web-dentiste-maroc','creation-site-web-immobilier-maroc','boutique-en-ligne','seo','geo','publicite','crm'][list(data).index(key)-26],tr('Service associé|Related service|خدمة ذات صلة')+' ↗')
   if g==2:
    ix=(list(data).index(key)-26)*2
    extra='<h2>'+tr('Exemple pratique|Example|مثال عملي')+'</h2><p>'+guides[ix][L]+'</p><p>'+guides[ix+1][L]+'</p>'+extra
   if g in [0,1,3]:
    ix=list(data).index(key)
    related=([26,33,28,29,34,35,37,37,26,36][ix] if g==0 else [32,31,31,28,33,34,33,32,37,33,27,27,30,30,26,28][ix-10] if g==1 else 34)
    question=tr('À préparer pour le devis|Prepare for your quote|تحضير طلب السعر')
    prep=tr('Indiquez le nombre de pages, les langues et un exemple de parcours à reproduire. Précisez si vous gérez déjà votre domaine.|Share the page count, languages, example journey and domain ownership.|حدد الصفحات واللغات ومثال المسار وملكية النطاق.')
    if g==3:prep=tr('Précisez la zone réellement desservie, les frais de déplacement et les horaires. Cet exemple décrit un service possible à distance et ne signale aucune agence locale.|Specify service area, travel fees and hours. This remote service example does not indicate a local office.|حدد المنطقة والتكاليف والأوقات. المثال لخدمة عن بعد ولا يشير إلى مكتب محلي.')
    extra+='<h2>'+question+'</h2><p>'+prep+'</p>'+link(list(data)[related],data[list(data)[related]][1]+' ↗')
   if g==3:
    extra='<h2>'+tr('Un parcours à tester|A journey to test|مسار للتجربة')+'</h2><p>'+tips[L]+'</p>'+link(service,data[service][1]+' ↗')+'<p>'+tr('Exemple du portfolio, à titre d’inspiration|Selected portfolio example|مثال من أعمالنا')+' · '+link('projet-'+paths[j],projects[j])+'</p><p>'+tr('Accompagnement à distance depuis Casablanca.|Remote support from Casablanca.|خدمة عن بعد من الدار البيضاء.')+'</p>'
   if key in examples:extra+=example_block(key,examples,paths,projects,img,link,tr)
   body=f'<section class="detail"><a href="{home}">{brand}</a> / {groups[g]}<h1>{title}</h1><p class="lead">{desc}</p><a class="btn" href="{home}?topic={key}#contact">{cta} ↗</a><figure><img src="{img(j)}" alt="{projects[j]}"></figure><div class="reading">{extra}</div><h2>FAQ</h2>'+faq(0)+faq([5,4,10,1,6][g])+f'<h2>{groups[g]}</h2><div class="grid">'+listing(g)+'</div></section>'
  body+=t(Path('callback.tpl').read_text())
  url=site+route;urls.append(url)
  schema={'@context':'https://schema.org','@graph':[{'@type':'Organization','name':brand,'url':site,'telephone':'+'+cfg['phone']},{'@type':'WebSite','url':site,'name':brand},{'@type':typ,'name':title,'description':desc,'url':url,'inLanguage':lang,'headline':title} if typ=='Article' else {'@type':typ,'name':title,'description':desc,'url':url}]}
  if key:schema['@graph'].append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':brand,'item':site+loc('',L)},{'@type':'ListItem','position':2,'name':title,'item':url}]})
  else:schema['@graph'].append({'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q[L],'acceptedAnswer':{'@type':'Answer','text':q[L+3]}} for q in F]})
  alts=''.join(f'<link rel="alternate" hreflang="{x}" href="{site+loc(key,j)}">' for j,x in enumerate(langs))
  footer=f'<footer><b>Webora Agency · Casablanca</b><a href="tel:+{cfg["phone"]}">+212 669 026 210</a><a href="https://wa.me/{cfg["phone"]}">WhatsApp ↗</a><button id="privacy">'+tr('Mesure d’audience|Analytics|قياس الزيارات')+'</button></footer>'
  doc=f"""<!doctype html><html lang="{lang}" dir="{'rtl' if L==2 else 'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} | Webora Agency</title><meta name="description" content="{desc}"><meta name="robots" content="{'index,follow' if cfg['live'] else 'noindex,nofollow'}"><link rel="canonical" href="{url}">{alts}<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{site}assets/caribi.webp"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="{pre}style.css"><script type="application/ld+json">{json.dumps(schema).replace('<','&lt;')}</script><body>{header}<main>{body}</main>{footer}<script id="cfg" type="application/json">{json.dumps({k:v for k,v in cfg.items() if k!='overrides'})}</script><script src="{pre}app.js"></script></body></html>"""
  doc=doc.replace('</body>','<script src="'+pre+'callback.js"></script><script src="'+pre+'quick.js"></script></body>')
  dest=out/route;dest.mkdir(exist_ok=True,parents=True);(dest/'index.html').write_text(doc)
  kw.append((lang,title,url,typ,desc))
(out/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+x+'</loc></url>' for x in urls)+'</urlset>')
(out/'robots.txt').write_text('User-agent: *\nDisallow: '+('/admin.html' if cfg['live'] else '/')+'\nSitemap: '+site+'sitemap.xml')
(out/'404.html').write_text('<meta charset=utf-8><title>Webora · 404</title><h1>404</h1><a href="/">Webora Agency · Accueil / Home / الرئيسية</a>')
(out/'CNAME').write_text('weboraagency.online')
(out/'settings.json').write_text(json.dumps(cfg))
(out/'.nojekyll').touch()
Path('keywords.json').write_text(json.dumps(kw))
print(len(urls))
(out/'pages.json').write_text(json.dumps(pages))
