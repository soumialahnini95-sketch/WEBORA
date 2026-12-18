from pathlib import Path
import json,re,subprocess,os
from lxml import html,etree
from urllib.parse import urlsplit
os.chdir(Path(__file__).parent)
d=Path('dist').resolve()
pages=list(d.rglob('index.html'))
assert len(pages)==180
ids={}
links=[]
canonical=set()
for p in pages:
 doc=html.fromstring(p.read_text())
 assert len(doc.xpath('//h1'))==1
 assert len(doc.xpath('//link[@hreflang]'))==4
 url=doc.xpath('//link[@rel="canonical"]/@href')[0]
 assert url not in canonical
 canonical.add(url)
 json.loads(doc.xpath('//script[@type="application/ld+json"]/text()')[0])
 assert not re.search(r'%(G\d|FAQ|IMG|CARDS|IND)|\{[^{}]*\|[^{}]*\}',doc.xpath('//main')[0].text_content())
 ids[p]=doc.xpath('//@id')
 assert len(set(ids[p]))==len(ids[p])
 for u in doc.xpath('//a/@href|//video/@poster|//video/@src|//img/@src|//script/@src|//link[@rel="stylesheet"]/@href'):
  a=urlsplit(u)
  if a.scheme:continue
  q=(p.parent/a.path).resolve() if a.path else p
  assert q.is_file(),(p,u)
  links.append((q,a.fragment))
 if 'lead' in ids[p]:
  assert len(doc.xpath('//fieldset'))==6
  assert re.fullmatch(doc.xpath('//input[@name="phone"]/@pattern')[0],'+212669026210')
  assert len(doc.xpath('//form[@id="lead"]//select[@name="sector"]/option'))==17
  assert len(doc.xpath('//article[@data-cat]'))==6
for prefix in ["","ar","en"]:
 home=d/prefix/"index.html"
 root=html.fromstring(home.read_text())
 for area,count in [("blog",12),("services",10)]:
  cards=root.xpath(f'//section[@id="{area}"]//article[@class="feature"]/a')
  assert len(cards)==count
  targets=set()
  for card in cards:
   page=html.fromstring((home.parent/card.get("href")).resolve().read_text())
   assert page.xpath('//aside[@class="example"]/button[@data-call]')
   assert page.xpath('//figure/img/@src|//figure/video/@poster')[0].split('/')[-1]==card.xpath('img/@src')[0].split('/')[-1]
   targets.update(a.split('/')[-2] for a in page.xpath('//a[@class="caseLink"]/@href'))
  assert len(targets)==6
assert len([p for p in pages if "projet-" in p.parent.name])==18
for path in pages:
 doc=html.fromstring(path.read_text())
 if "projet-" in path.parent.name:
  assert doc.xpath('//video[@controls and @poster]')
  assert not doc.xpath('//a[contains(@href,"github.com/")]')
  assert doc.xpath('//a[contains(@href,"?topic=projet-")]')
 if 'advisor' in ids[path]:
  assert len(doc.xpath('//div[@class="stages"]/button'))==4
  assert len(doc.xpath('//div[@id="advisor"]//select'))==3
for p,h in links:
 if h:assert h in ids[p],(p,h)
assert canonical==set(etree.parse(str(d/'sitemap.xml')).xpath('//*[local-name()="loc"]/text()'))
for f in ['app.js','admin.js','callback.js','quick.js']:subprocess.run(['node','--check',f],check=True)
s=Path('../Webora_Apercu.html').read_text()
js=s.split('<script>',1)[1].rsplit('</script>',1)[0]
subprocess.run(['node','--check'],input=js,text=True,check=True)
subprocess.run(['node'],input="const document={querySelector:()=>({})},location={hash:''};let onhashchange;"+js+"""
for (let key of Object.keys(pages)){
 if(!pages[key].includes('data-route='))throw Error(key)
 if(key.includes('projet-')){
 location.hash='#'+key;display()
 if(!frame.srcdoc.includes('data:video/mp4;base64,AAAA')||frame.srcdoc.includes('@@'))throw Error(key)
 }
 if(!key.includes('/')||['ar/index.html','en/index.html'].includes(key)){
 location.hash='#'+key;display()
 if(!frame.srcdoc.includes('data:image/webp;base64,')||!frame.srcdoc.includes('const $=')||frame.srcdoc.includes('@@'))throw Error(key)
 }
}""",text=True,check=True)
print(f'{len(pages)} pages, {len(links)} liens, ancres et ressources internes vérifiés. Sitemap, JSON-LD, langues, formulaire et syntaxe JavaScript validés. Aucun envoi réel.')
