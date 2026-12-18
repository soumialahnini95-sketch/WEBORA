import {Workbook, SpreadsheetFile} from '@oai/artifact-tool'
import fs from 'node:fs'
const rows=JSON.parse(fs.readFileSync('keywords.json'))
const w=Workbook.create()
const targets=['création site web Maroc','création site vitrine Maroc','création site e-commerce Maroc','développement web sur mesure Maroc','refonte site internet Maroc','agence SEO Maroc','agence GEO Maroc','création landing page Maroc','développement CRM Maroc','maintenance site internet Maroc','agence Google Ads Maroc']
for(let lang of ['fr','en','ar']){
 const s=w.worksheets.add(lang.toUpperCase())
 const data=rows.filter(r=>r[0]===lang).map(([,title,url,type,desc],i)=>{
 const intent=i===0?'Accueil':i<=10?'Service':i<=26?'Métier':i<=38?'Guide':i<=53?'Ville':'Portfolio'
 let kw=lang==='fr'?(targets[i]||title.replace(' · ',' ').toLowerCase()+(intent==='Métier'?' Maroc':'')):title.replace(' · ',' ')
 return [intent,kw,url,title,desc]
 })
 const a=s.getRange('A1:E68')
 a.values=[['Rubrique','Requête proposée • à valider','URL cible après publication','Titre de page','Description prévue'],...data]
 a.format.wrapText=true;a.format.rowHeight=80;a.format.font={name:'Arial',size:10,color:'#122949'}
 for(let i=2;i<=68;i+=2)s.getRange('A'+i+':E'+i).format.fill='#EDF4FF'
 const h=s.getRange('A1:E1');h.format.fill='#102346';h.format.font={bold:true,color:'#FFFFFF',size:11};h.format.rowHeight=32
 ;[16,38,53,40,62].forEach((v,i)=>s.getRange('ABCDE'[i]+'1:'+'ABCDE'[i]+'68').format.columnWidth=v)
 s.freezePanes.freezeRows(1)
}
await (await SpreadsheetFile.exportXlsx(w)).save('../Webora_Mots_Cles.xlsx')
