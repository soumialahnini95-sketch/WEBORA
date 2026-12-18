const $=s=>document.querySelector(s)
let cfg,token,rows=[]
function download(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function request(path,method='GET',body){
 let r=await fetch(cfg.api+path,{method,headers:{apikey:cfg.key,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(body)})
 if(!r.ok)throw Error('Accès refusé ou service indisponible')
 return r.status===204?null:r.json()
}
function render(){
 $('#records').replaceChildren()
 $('#stats').textContent=rows.length+' demandes · '+rows.filter(r=>r.status==='Client signé').length+' clients signés'
 for(let r of rows){
 let el=document.createElement('details'),title=document.createElement('summary'),p=document.createElement('p'),select=document.createElement('select')
 title.textContent=[r.company,r.name,r.status].join(' · ')
 p.textContent=[r.phone,r.email,r.description,r.budget,r.deadline,r.source,r.created_at].join(' / ')
 for(let v of ['Nouveau','Contacté','Maquette en préparation','Maquette envoyée','Client signé','Perdu'])select.add(new Option(v,v,false,r.status===v))
 select.onchange=async()=>{try{let saved=await request('/rest/v1/maquette_requests?id=eq.'+encodeURIComponent(r.id),'PATCH',{status:select.value});if(!saved?.length)throw Error();r.status=saved[0].status;render()}catch{select.value=r.status;$('#message').textContent='Mise à jour non confirmée.'}}
 el.append(title,p,select);$('#records').append(el)
 }
}
$('#login').onsubmit=async e=>{
 e.preventDefault();if(!cfg?.live)return
 try{
 let auth=await request('/auth/v1/token?grant_type=password','POST',Object.fromEntries(new FormData(e.target)));token=auth.access_token;e.target.reset()
 if(await request('/rest/v1/rpc/current_crm_role','POST',{})!=='admin')throw Error()
 rows=await request('/rest/v1/maquette_requests?select=*&order=created_at.desc&limit=1000')
 $('#login').hidden=true;$('#panel').hidden=false;$('#message').textContent='Les 1 000 dernières demandes au maximum.';render()
 }catch{token=null;$('#message').textContent='Accès administrateur non confirmé.'}
}
$('#logout').onclick=async()=>{try{await request('/auth/v1/logout','POST')}finally{location.reload()}}
$('#export').onclick=()=>{if(!rows.length)return;let keys=Object.keys(rows[0]);download('Demandes.csv','\ufeff'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(line=>line.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n'))}
async function init(){
 cfg=await (await fetch('settings.json')).json()
 if(!cfg.live){$('#login').hidden=true;$('#message').textContent='Aperçu indépendant. Connexion aux prospects désactivée.'}
 const pages=await (await fetch('pages.json')).json()
 let items={...pages,...cfg.overrides}
 for(let k of Object.keys(items))$('#page').add(new Option(k,k))
 $('#page').onchange=()=>{[$('#title').value,$('#desc').value]=items[$('#page').value]}
 $('#page').onchange()
 $('#save').onclick=()=>{cfg.overrides[$('#page').value]=items[$('#page').value]=[$('#title').value,$('#desc').value];$('#save').textContent='Modification gardée ✓'}
 const f=$('#prices');[f.elements[0].value,f.elements[1].value]=cfg.prices;$('#extras').value=JSON.stringify(cfg.extras)
 f.onsubmit=e=>{e.preventDefault();try{const extras=JSON.parse($('#extras').value);if(!extras||Array.isArray(extras)||typeof extras!=='object'||Object.values(extras).some(x=>!Number.isFinite(x)||x<0))throw Error();cfg.extras=extras;cfg.prices=[+f.elements[0].value,+f.elements[1].value,null];$('#save').click();download('settings.json',JSON.stringify(cfg,null,2))}catch{alert('Vérifiez les suppléments.')}}
}
init().catch(()=>$('#message').textContent='Ouvrir depuis un serveur HTTP local. Voir le guide.')
