'use strict';
const $=s=>document.querySelector(s), money=n=>Math.round(n).toLocaleString('es-AR',{style:'currency',currency:'ARS',maximumFractionDigits:0}), esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])), num=(v,min=0,max=1e9)=>Math.min(max,Math.max(min,Number(v)||0)), read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>localStorage.setItem(k,JSON.stringify(v)), today=()=>new Date().toISOString().slice(0,10);
const defaults={radius:15,foodStyle:'all',stayStyle:'all',evidenceMode:'all',origin:'Lobos',dest:'jofre',date:(()=>{const d=new Date();d.setDate(d.getDate()+((6-d.getDay()+7)%7||7));return d.toISOString().slice(0,10)})(),adults:2,children:0,ages:[],nights:1,budget:400000,cons:8,fuel:1807,fuelType:'super',fuelMode:'auto',fuelMeta:null,km:164,tolls:0,extras:87000,food:'fronteras',stay:'guarida',drink:false,menu:false,discount:false,drinkFree:false,dessert:false,parking:false,kidsPlay:false,card:false,pool:false,strict:false,foodOverride:null,stayOverride:null,routeStatus:'Distancia de referencia desde Lobos; peajes estimados sin verificar.'};
let routeExpanded=false;let p={...defaults,...read('eba-plan',{})}, edits=read('eba-edits',{}), extraCatalog=read('eba-osm',[]), saved=read('eba-saved',[]), tab='plan', search='', busy=false, installPrompt=null;
// Preserve a legacy manually entered price when migrating pre-auto plans.
function migrateFuel(plan){if(!['auto','manual'].includes(plan.fuelMode))plan.fuelMode=Number(plan.fuel)===1807?'auto':'manual';if(!['super','premium','other'].includes(plan.fuelType))plan.fuelType='super';if(plan.fuelType==='other')plan.fuelMode='manual';return plan}
const priorPlan=read('eba-plan',{});if(!priorPlan.fuelMode&&priorPlan.fuel!=null&&Number(priorPlan.fuel)!==1807)p.fuelMode='manual';migrateFuel(p);
const FUEL_SOURCE='https://www.argly.com.ar/';
const FUEL_RAW='https://raw.githubusercontent.com/EscapateBA/escapateba.github.io/main/fuel.json';
const fuelLabels={super:'Nafta súper',premium:'Nafta premium',other:'Otro combustible'};
let fuelData=read('eba-fuel-prices',{}),fuelBusy=false;
function validFuelRecord(r){return !!r&&Number.isFinite(r.price)&&r.price>0&&r.price<100000&&typeof r.checkedAt==='string'&&Number.isFinite(Date.parse(r.checkedAt))&&Date.parse(r.checkedAt)<=Date.now()+86400000;}
function mergeFuelData(json){if(json?.version!==1||json.province!=='Buenos Aires')return false;let changed=false;for(const key of ['super','premium']){const r=json.prices?.[key];if(validFuelRecord(r)&&(!validFuelRecord(fuelData[key])||Date.parse(r.checkedAt)>=Date.parse(fuelData[key].checkedAt))){fuelData[key]={price:r.price,checkedAt:r.checkedAt};changed=true}}return changed}
function applyFuelPrice(){if(p.fuelMode!=='auto')return;const r=fuelData[p.fuelType];if(validFuelRecord(r)){p.fuel=r.price;p.fuelMeta={price:r.price,checkedAt:r.checkedAt,type:p.fuelType}}else if(p.fuelMeta?.type!==p.fuelType){p.fuelMeta=null}}
function fuelStatus(){
  const name=fuelLabels[p.fuelType]||'Combustible';
  if(p.fuelMode==='manual')return name+' · precio ingresado manualmente, a verificar.';
  const r=p.fuelMeta;
  if(!validFuelRecord(r)||r.type!==p.fuelType)return name+' · valor de referencia anterior, sin actualización confirmada.';
  const date=new Date(r.checkedAt).toLocaleDateString('es-AR',{timeZone:'America/Argentina/Buenos_Aires'});
  const stale=Date.now()-Date.parse(r.checkedAt)>3*86400000;
  return name+' · promedio provincia de Buenos Aires, Argly · consultado '+date+(stale?' · dato antiguo, verificar':'')+'. No es precio de una estación ni garantiza vigencia.';
}
async function refreshFuel(manual=false){
  if(fuelBusy)return;fuelBusy=true;
  try{
    // Pages deployments are not triggered by automated GITHUB_TOKEN commits:
    // raw GitHub serves the current public data file without changing Pages.
    let received=false;
    for(const url of [FUEL_RAW+'?v='+Math.floor(Date.now()/3600000),'./fuel.json']){
      try{const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(6500)});if(!res.ok)throw Error();const j=await res.json();if(mergeFuelData(j))received=true;if(received&&['super','premium'].every(key=>validFuelRecord(fuelData[key])&&Date.now()-Date.parse(fuelData[key].checkedAt)<2*86400000))break}catch{}
    }
    applyFuelPrice();try{save('eba-fuel-prices',fuelData)}catch{}
    if(manual)toast(received?'Referencias de combustible consultadas':'Sin nuevos datos: conservamos el último valor');
  }finally{fuelBusy=false;render()}
}
function fuelControls(){return `<div class="two">${filterSelect('fuelType','Combustible',[['super','Nafta súper'],['premium','Nafta premium'],['other','Otro (manual)']])}${filterSelect('fuelMode','Precio por litro',[['auto','Automático'],['manual','Manual']])}</div><div class="two">${field('L/100 km','cons','number','min="1" max="40" step=".5"')}${field('Precio $/litro','fuel','number','min="0" step=".01"')}</div><p class="small muted">${esc(fuelStatus())} ${p.fuelMode==='auto'?'<a href="'+FUEL_SOURCE+'" target="_blank" rel="noopener">Fuente</a>':''}</p><button class="link small" data-act="fuelRefresh">Consultar precio actualizado</button>`;}
const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
// The official name may differ from the name used by tourists. Keep both searchable
// while retaining the original destination ID and its saved restaurants.
const localityAliases={
  '06532030':{name:'Tomás Jofré',aliases:['Jorge Born'],destinationId:'jofre',
    source:'https://www.ambiente.gba.gob.ar/sites/default/files/PCAbstract/EIAS_Mercedes.pdf#page=86'}
};
const localityNorm=v=>normalize(v).replace(/[^a-z0-9]+/g,' ').trim();
const officialPoint=(id,name,department,province,lat,lng)=>{
  const alias=localityAliases[String(id)];
  return {id:'geo-'+id,name:alias?.name||name,officialName:name,aliases:alias?.aliases||[],destinationId:alias?.destinationId,aliasSource:alias?.source,department,province:String(id).startsWith('02')?'Ciudad Autónoma de Buenos Aires':province,lat,lng};
};
const localPoints=georefLocalidades.map(([id,name,department,lat,lng])=>officialPoint(id,name,department,'Buenos Aires',lat,lng));
// Resolve additional evidence venues against the existing official locality directory.
const homePoint=h=>destinations.find(d=>d.id===h)||localPoints.find(d=>localityNorm(d.name)===localityNorm(h)&&d.province==='Buenos Aires');
for(const v of (typeof additionalRestaurants==='undefined'?[]:additionalRestaurants)){const home=homePoint(v.home);if(home)catalog.push({...v,dest:home.destinationId||home.id,homeName:home.name});}
const extraPoints=read('eba-localities',[]).filter(x=>x&&typeof x.name==='string'&&Number.isFinite(x.lat)&&Number.isFinite(x.lng)).map(x=>({...x,province:String(x.id).startsWith('geo-02')?'Ciudad Autónoma de Buenos Aires':x.province}));
for(const x of extraPoints)if(!destinations.some(d=>d.id===x.id||normalize(d.name)===normalize(x.name)&&distKm(d,x)<12)&&(x.province==='Buenos Aires'||String(x.id).startsWith('geo-02')&&(p.dest===x.id||saved.some(v=>v.dest===x.id))))destinations.push({...x,tag:'Localidad',icon:'📍',desc:'Explorá restaurantes, alojamientos y paseos de la zona.'});
const pointNames=x=>[x.name,x.officialName,...(x.aliases||[])].filter(Boolean);
function localityCatalog(role,online=[]){
  const official=localPoints.map(x=>({...x}));
  // Reuse existing catalog IDs for curated points. Official coordinates and party
  // are preferred, so locally stored restaurant and lodging records stay linked.
  const extras=[];
  for(const d of destinations){
    if(d.province&&d.province!=='Buenos Aires')continue;
    const match=official.find(x=>x.province==='Buenos Aires'&&(x.destinationId===d.id||x.id===d.id||pointNames(x).some(n=>localityNorm(n)===localityNorm(d.name))&&distKm(x,d)<12));
    if(match){if(!match.destinationId)match.destinationId=d.id;continue}
    extras.push({...d,province:'Buenos Aires',department:d.department||'',destinationId:d.id});
  }
  const byId=new Map(),byName=new Set();
  for(const x of [...official,...extras,...extraPoints,...online]){
    if(role==='dest'&&x.province!=='Buenos Aires')continue;
    const key=[localityNorm(x.name),localityNorm(x.department),localityNorm(x.province)].join('|');
    if(byId.has(x.id)||byName.has(key))continue;
    byId.set(x.id,x);byName.add(key);
  }
  return [...byId.values()];
}
function searchLocalities(role,q='',online=[],suggestFirst=false){
  const query=localityNorm(q),terms=query.split(' ').filter(Boolean),pool=localityCatalog(role,online);
  const popular=['tomas jofre','carlos keen','uribelarrea','navarro','lobos','mar del plata','chascomus','tandil','la plata','san antonio de areco','mercedes'];
  const rank=x=>{
    const names=pointNames(x).map(localityNorm);
    if(!query)return suggestFirst?(popular.indexOf(names[0])<0?99:popular.indexOf(names[0])):0;
    if(names.includes(query))return 0;
    if(names.some(n=>n.startsWith(query)))return 1;
    if(names.some(n=>terms.every(t=>n.includes(t))))return 2;
    return 3;
  };
  return pool.filter(x=>!query||terms.every(t=>localityNorm([...pointNames(x),x.department,x.province].filter(Boolean).join(' ')).includes(t))).sort((a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name,'es')||(a.department||'').localeCompare(b.department||'','es'));
}
function lookupLocal(q){const n=localityNorm(q);return localityCatalog('origin').filter(x=>pointNames(x).some(v=>localityNorm(v)===n));}
function originPoint(){if(p.originPoint&&normalize(p.originPoint.name)===normalize(p.origin)&&Number.isFinite(p.originPoint.lat))return p.originPoint;return lookupLocal(p.origin)[0]||destinations.find(x=>normalize(x.name)===normalize(p.origin));}
function rememberPoint(x){if(!extraPoints.some(d=>d.id===x.id)){extraPoints.push(x);save('eba-localities',extraPoints);}}
function distKm(a,b){const rad=Math.PI/180;const dLat=(b.lat-a.lat)*rad,dLon=(b.lng-a.lng)*rad;const z=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(z),Math.sqrt(Math.max(0,1-z)));}
function roadEstimate(d){const a=originPoint();if(!a||!d)return null;if(normalize(a.name)==='lobos'&&d.km!=null)return d.km*2;return Math.round(distKm(a,d)*2.6);}
function updateEstimate(){const km=roadEstimate(dest());p.km=km??0;p.tolls=0;p.routeStatus=km==null?'Origen sin coordenadas: seleccionalo o ingresá kilometraje manual.':'Distancia orientativa de ida y vuelta (no ruta real). Peajes a verificar.';}
let poiManifest=null,poiTiles=new Map(),poiStatus={},limitFood=12,limitStay=12;let localityRole='dest',localityMatches=[],localityText='',localityPage=0,explorePage=0,exploreMatches=[],onlinePoints=[],discoveryBusy=new Set(),discoverCache=read('eba-discovery-cache',{}),routeCache=read('eba-route-cache',{}),routeSeq=0;
if(!destinations.some(d=>d.id===p.dest))p={...defaults};
const dest=()=>destinations.find(d=>d.id===p.dest), all=()=>[...catalog,...extraCatalog].map(enrichPlace), places=type=>all().filter(o=>o.dest===p.dest&&o.type===type).filter(o=>!o.subtype||o.id===p[type]||edits[o.id]||!o.catalogMatch||o.catalogMatch.dest!==p.dest), find=id=>all().find(o=>o.id===id), status=s=>({published:'Publicado',estimated:'Estimado',confirmed:'Confirmado por usuario',demo:'Demo',unknown:'Sin información'}[s]||'Sin información');
const FOOD_FIELDS={menu:'Menú libre',drink:'Bebida incluida',drinkFree:'Bebida libre / sin límite',alcohol:'Bebidas alcohólicas incluidas',discount:'Descuento infantil',dessert:'Postre incluido',parking:'Estacionamiento',kidsPlay:'Juegos para chicos',card:'Acepta tarjetas',payment:'Medios de pago'};
const FOOD_FILTERS=['drink','menu','discount','drinkFree','dessert','parking','kidsPlay','card'];
const fieldValue=v=>['yes','no','unknown','info'].includes(v)?v:'unknown';
const fieldText=v=>({yes:'Sí',no:'No',unknown:'Sin información',info:'Detalle disponible'}[v]||'Sin información');
const safeSource=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
let sourceChecks=read('eba-restaurant-checks',{});

function matchRestaurant(o){
 if(o.type!=='food')return null;
 if(!o.subtype&&!o.id.startsWith('snapshot-')&&!o.id.startsWith('osm-'))return catalog.find(x=>x.id===o.id)||null;
 const name=localityNorm(o.name);
 return catalog.find(x=>{
   if(x.type!=='food')return false;
   const names=[x.name,...(x.aliases||[]),...(x.id==='florinda'?['La Florinda']:[])].map(localityNorm);
   if(!names.includes(name))return false;
   const h=homePoint(x.home||x.dest);
   // Generic names from other towns must not be conflated. Exact name + nearby actual POI only.
   if(Number.isFinite(o.lat)&&Number.isFinite(o.lng)&&h&&Number.isFinite(h.lat)){
     return distKm(h,o)<(name.length<=12?3:8);
   }
   return x.dest===o.dest;
 })||null;
}
function sourceClaims(id,key){
 const entry=typeof restaurantEvidence!=='undefined'?restaurantEvidence[id]:null, out=[];
 const f=entry?.fields?.[key];if(f)out.push({value:fieldValue(f[0]),detail:f[1],source:entry.url,status:entry.status||'published',label:entry.label||'Web del establecimiento',checkedAt:'2026-12-22',observedAt:'',group:entry.url?.split('/')[2]});
 if(entry?.extra?.[key]){const x=entry.extra[key];out.push({...x,group:x.source?.split('/')[2]})}
 for(const x of ((typeof restaurantSourceEvidence!=='undefined'?restaurantSourceEvidence[id]:null)||[])){
  const f=x.fields?.[key];if(f)out.push({value:fieldValue(f[0]),detail:f[1],source:x.url,status:x.status,label:x.label,checkedAt:x.checkedAt,observedAt:x.observedAt,group:x.group});
 }
 return out;
}
function aggregateEvidence(claims){
 const usable=claims.filter(x=>x.value!=='unknown');
 if(!usable.length)return null;
 const yes=usable.some(x=>x.value==='yes'),no=usable.some(x=>x.value==='no');
 if(yes&&no)return {value:'unknown',status:'conflict',detail:'Las fuentes indican condiciones diferentes; pueden corresponder a paquetes o fechas distintos. Confirmar con el comercio.',claims:usable};
 const best=usable.find(x=>x.status==='published')||usable[0];
 const groups=new Set(usable.map(x=>x.group||x.source).filter(Boolean));
 return {...best,status:best.status==='published'?'published':groups.size>=2?'corroborated':best.status,claims:usable,sourceCount:groups.size};
}
function enrichPlace(o){
 const local=edits[o.id]||{}, merged={...o,...local};
 if(o.type!=='food')return merged;
 const matching=matchRestaurant(o), id=matching?.id||o.id, ev={};
 merged.catalogMatch=matching?{id:matching.id,dest:matching.dest}:null;
 // OSM geographical records inherit evidence from a matching named, nearby restaurant.
 if(matching&&matching.id!==o.id){
   if(matching.status==='published')merged.priceSource=matching.source;
   for(const k of ['price','status','child','childFixed','agePrices','adultAge','priceAsOf','note'])if(matching[k]!=null&&!Object.hasOwn(local,k))merged[k]=matching[k];
 }
 for(const key of Object.keys(FOOD_FIELDS)){
   const claims=sourceClaims(id,key), base=aggregateEvidence(claims);
   let e=base;
   if(Object.hasOwn(local,key)&&!local.featureEvidence?.[key])e={value:fieldValue(local[key]),detail:'Aporte anterior; revisar condiciones.',status:local.status==='confirmed'?'confirmed':'contributed',checkedAt:local.date||'',label:'Aporte local',claims};
   if(local.featureEvidence?.[key])e={...local.featureEvidence[key],value:fieldValue(local.featureEvidence[key].value),claims};
   if(e){ev[key]=e;merged[key]=e.value}else merged[key]='unknown';
 }
 merged.featureEvidence=ev;return merged;
}
function evidenceStatus(e){
 const type={published:'Publicado por el comercio',reported:'Fuente de terceros · a verificar',corroborated:'Coincidencia de fuentes · a verificar',conflict:'Condiciones diferentes · a verificar',confirmed:'Confirmado por usuario',contributed:'Aporte sin confirmar',detected:'Detectado automáticamente · revisar'}[e.status]||'Sin confirmar';
 const date=e.observedAt&&/^\d{4}(-\d{2})?(-\d{2})?$/.test(e.observedAt)?e.observedAt:null;
 const stamp=date||(e.status==='published'?e.checkedAt:null);const stale=stamp&&Number.isFinite(Date.parse(stamp))&&Date.now()-Date.parse(stamp)>90*86400000;
 const check=sourceChecks[safeSource(e.source)]||sourceChecks[e.source];
 return type+(stale?' · publicación antigua':'')+(check?.status==='changed'?' · página modificada; revisar':check?.status==='unavailable'?' · fuente no accesible en último control':check?.status==='skipped'?' · control automático no disponible':'')+(check?.checkedAt?' · control: '+check.checkedAt:'');
}
function claimHtml(e){
 const url=safeSource(e.source),date=e.checkedAt?esc(e.checkedAt):'sin fecha';
 return '<div class="evidence-claim"><div>'+esc(e.detail||'')+'</div><div class="source">'+esc(evidenceStatus(e))+' · '+(e.observedAt?'Fecha original: '+esc(e.observedAt)+' · ':'Fecha original no informada · ')+'Consulta: '+date+(url?' · <a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(e.label||'Fuente')+'</a>':' · '+esc(e.label||'Sin enlace'))+'</div></div>';
}
function autoSignals(o){
 const id=o.catalogMatch?.id||o.id, all=Object.entries(sourceChecks||{}).flatMap(([url,r])=>(r?.signals||[]).filter(x=>x.id===id&&Object.hasOwn(FOOD_FIELDS,x.field)&&['yes','no'].includes(x.value)).map(x=>({...x,source:url,checkedAt:r.checkedAt,status:'detected'})));
 return all;
}
function foodEvidence(o){
 let ev=o.featureEvidence||{},signals=autoSignals(o);
 return '<details class="food-evidence" data-evidence="'+esc(o.id)+'"><summary>Qué incluye y fuentes ('+Object.values(ev).filter(x=>x.value!=='unknown').length+'/'+Object.keys(FOOD_FIELDS).length+')</summary><div class="evidence-list">'+Object.entries(FOOD_FIELDS).map(([k,l])=>{
   const e=ev[k];if(!e)return '<div class="evidence-row"><strong>'+esc(l)+'</strong><span class="evidence-value unknown">Sin información</span></div>';
   let claims=e.claims||[],local=['confirmed','contributed'].includes(e.status);
   const hint=e.status==='conflict'?'A verificar':fieldText(e.value);
   return '<div class="evidence-row"><strong>'+esc(l)+'</strong><span class="evidence-value '+esc(e.value)+'">'+esc(hint)+'</span><div class="evidence-detail"><b>'+esc(evidenceStatus(e))+'</b>'+(e.status==='corroborated'?' · '+e.sourceCount+' fuentes':'')+(e.status==='conflict'?'<div>'+esc(e.detail)+'</div>':'')+(local?claimHtml(e):'')+claims.map(claimHtml).join('')+(!claims.length&&!local?claimHtml(e):'')+'</div></div>';
 }).join('')+'</div>'+(signals.length?'<div class="notice small"><b>Control automático de fuentes</b><p>Coincidencias textuales detectadas; no modifican características ni tarifas hasta revisar el contexto.</p>'+signals.map(x=>'<div>'+esc(FOOD_FIELDS[x.field])+': '+esc(fieldText(x.value))+' · '+esc(x.checkedAt||'')+' · <a href="'+esc(safeSource(x.source))+'" target="_blank" rel="noopener">Ver página</a></div>').join('')+'</div>':'')+'<p class="small muted">Una reseña no garantiza servicios actuales. Confirmá condiciones según menú, fecha y pago.</p></details>';
}
async function refreshRestaurantChecks(){
 try{const r=await fetch('https://raw.githubusercontent.com/EscapateBA/escapateba.github.io/main/restaurant-source-checks.json',{cache:'no-store',signal:AbortSignal.timeout(8000)});if(!r.ok)return;const j=await r.json();if(j.version===1&&j.sources&&typeof j.sources==='object'){sourceChecks=j.sources;save('eba-restaurant-checks',sourceChecks);scheduleRender()}}catch{}
}
function cleanEvidence(v){
  if(!v||typeof v!=='object')return {};
  const result={};for(const k of Object.keys(FOOD_FIELDS)){const x=v[k];if(!x||!['yes','no','unknown','info'].includes(x.value))continue;result[k]={value:x.value,detail:String(x.detail||'').slice(0,500),source:safeSource(x.source),label:'Aporte compartido',status:x.status==='confirmed'?'confirmed':'contributed',checkedAt:String(x.checkedAt||'').slice(0,10)}}return result;
}

const formatDate=d=>new Date(d+'T12:00:00').toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});
const ageCost=(o,age)=>{const local=edits[o.id]||{};if(age>=(o.adultAge??13)||o.discount==='no')return o.price;if(o.agePrices&&!Object.hasOwn(local,'price')&&!Object.hasOwn(local,'child')&&!local.featureEvidence?.discount){const tier=o.agePrices.find(t=>age>=t.min&&age<=t.max);if(tier)return tier.price;return o.price;}if(o.id==='florinda'&&!edits[o.id]?.featureEvidence?.discount&&edits[o.id]?.child==null){if(age<4)return 0;if(age>=5&&age<=10)return o.price*.5;if(age>10)return o.price;}if(o.id==='lechuza'&&o.childFixed!=null&&age<6)return 0; if(o.childFixed!=null && age>=6&&age<=12)return o.childFixed; return o.price*(o.child??0.5)};
function calculate(plan=p,f=find(plan.food),s=find(plan.stay)){let people=plan.adults+plan.children;const food=plan.foodOverride??(f?f.price*plan.adults+plan.ages.slice(0,plan.children).reduce((a,age)=>a+ageCost(f,age),0):55000*(plan.adults+plan.ages.slice(0,plan.children).reduce((sum,age)=>sum+(age>=13?1:.5),0))), stay=plan.nights?plan.stayOverride??(s?s.price*(s.package?Math.ceil(plan.nights/2):plan.nights)*Math.ceil(people/(s.capacity||Math.max(people,1))):120000*plan.nights):0, fuel=plan.km*plan.cons/100*plan.fuel, extras=plan.extras, toll=plan.tolls,total=food+stay+fuel+extras+toll,variable=(plan.foodOverride!=null?0:food)+(plan.stayOverride!=null?0:stay)+extras;return{food,stay,fuel,extras,toll,total,low:Math.max(0,total-variable*.2),high:total+variable*.25};}
function persist(){save('eba-plan',p)}function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),3000)}
const field=(label,key,type='number',attrs='')=>`<div class="field"><label for="${key}">${label}</label><input id="${key}" data-key="${key}" type="${type}" value="${esc(p[key])}" ${attrs}></div>`;
const check=(label,key)=>`<label class="check"><input type="checkbox" data-key="${key}" ${p[key]?'checked':''}> ${label}</label>`;
function locationField(role,label,value,sub){return `<div class="field"><label>${label}</label><button class="location-select" data-act="pickLocal" data-role="${role}" aria-label="${label}: ${esc(value)}"><span><b>${esc(value||'Elegí una localidad')}</b><small>${esc(sub||'Buscar por nombre')}</small></span><span aria-hidden="true">⌕</span></button></div>`;}
function config(){return `<aside class="panel config"><div class="heading"><h2>Tu escapada</h2></div>${locationField('origin','¿Desde dónde salís?',p.origin,(originPoint()?.department||'')+(originPoint()?.province?', '+originPoint().province:''))}${locationField('dest','¿A dónde querés ir?',dest().name,dest().department||'Buenos Aires')}${field('Fecha de salida','date','date')}<div class="two">${field('Adultos','adults','number','min="1" max="20"')}${field('Niños','children','number','min="0" max="12"')}</div>${p.children?`<label class="label">Edades de los niños</label><div class="three">${Array.from({length:p.children},(_,i)=>`<input aria-label="Edad niño ${i+1}" data-age="${i}" type="number" min="0" max="17" value="${p.ages[i]??10}">`).join('')}</div>`:''}<div class="two">${field('Noches','nights','number','min="0" max="7"')}${field('Presupuesto ($)','budget','number','min="0" step="10000"')}</div><button class="btn wide" data-act="generate">Buscar lugares y armar escapada</button><details id="route-settings" ${routeExpanded?'open':''} style="margin-top:14px"><summary class="label">Vehículo y ruta</summary>${fuelControls()}<div class="two">${field('Km ida y vuelta','km','number','min="0"')}${field('Peajes totales ($)','tolls','number','min="0"')}</div><button class="outline wide" data-act="route">Consultar ruta gratuita</button><p class="small muted" style="margin-top:8px">Ruta online opcional. Sin cálculo automático de peajes; verificar.</p></details></aside>`;}
function feature(label,v){return `<span>${label}: ${v==='yes'?'Sí':v==='no'?'No':'Sin datos'}</span>`}
const poiLabels={restaurant:'Restaurante',cafe:'Cafetería',pub:'Pub',fast_food:'Comida rápida',biergarten:'Cervecería',hotel:'Hotel',guest_house:'Posada / hospedaje',chalet:'Cabaña',camp_site:'Camping',apartment:'Departamento',hostel:'Hostel',motel:'Motel',caravan_site:'Camping de motorhomes',resort:'Complejo turístico'};
function parrillaHint(o){return /parrilla|bodeg[oó]n|asador|asado|pulper[ií]a|grill|barbecue|steak|almac[eé]n de campo/i.test((o.name||'')+' '+(o.cuisine||''));}
function matches(o){const keys=o.type==='food'?FOOD_FILTERS:['pool'];if(o.dist!=null&&o.dist>p.radius)return false;if(o.type==='food'&&p.foodStyle==='grill'&&!parrillaHint(o)&&!/parrilla|asador|bodegón/i.test(o.note||''))return false;if(o.type==='food'&&p.foodStyle==='restaurants'&&o.subtype&&o.subtype!=='restaurant')return false;if(o.type==='stay'&&p.stayStyle==='cabins'&&!['chalet','apartment'].includes(o.subtype)&&!/caba[nñ]a|casa de campo/i.test(o.name+' '+(o.note||'')))return false;if(o.type==='stay'&&p.stayStyle==='hotels'&&!['hotel','guest_house','resort','motel'].includes(o.subtype)&&!/hotel|posada|hostería/i.test(o.name+' '+(o.note||'')))return false;if(o.type==='stay'&&p.stayStyle==='camping'&&!['camp_site','caravan_site'].includes(o.subtype)&&!/camping/i.test(o.name+' '+(o.note||'')))return false;if(o.type==='food'&&p.evidenceMode!=='all'){const requested=FOOD_FILTERS.filter(k=>p[k]),ev=o.featureEvidence||{},ok=k=>ev[k]?.value==='yes'&&(p.evidenceMode==='documented'||['published','confirmed'].includes(ev[k].status));if(requested.length?!requested.every(ok):!Object.keys(ev).some(k=>ev[k].value!=='unknown'&&(p.evidenceMode==='documented'||['published','confirmed'].includes(ev[k].status))))return false;}return keys.every(k=>!p[k]||o[k]==='yes'||(!p.strict&&o[k]!=='no'));}
function rank(o){return (o.dist??-20)+(o.type==='food'&&o.subtype&&o.subtype!=='restaurant'?18:0)+(o.type==='stay'&&['camp_site','caravan_site','hostel'].includes(o.subtype)?12:0)-(parrillaHint(o)?4:0)}
function results(type){return places(type).filter(matches).sort((a,b)=>(type==='food'?FOOD_FILTERS.reduce((n,k)=>n+(p[k]?Number(b[k]==='yes')-Number(a[k]==='yes'):0),0):0)||(type==='food'?Number(Object.keys(b.featureEvidence||{}).length>0)-Number(Object.keys(a.featureEvidence||{}).length>0):0)||rank(a)-rank(b));}
function filterSelect(key,label,values){return `<div class="field"><label for="${key}">${label}</label><select id="${key}" data-key="${key}">${values.map(([v,l])=>`<option value="${v}" ${String(p[key])===String(v)?'selected':''}>${l}</option>`).join('')}</select></div>`;}
function maps(o){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.lat!=null&&o.lng!=null?o.lat+','+o.lng:o.name+', '+(o.homeName||destinations.find(d=>d.id===o.dest)?.name||'Buenos Aires')+', Buenos Aires, Argentina')}
function source(o){if(!o.source)return 'Estimación general, sin fuente de tarifa';return `<a href="${esc(o.source)}" target="_blank" rel="noopener">${o.subtype?'Ficha en OpenStreetMap':'Fuente de características'}</a> · ${esc(o.date||'20/12/2026')}`}
function place(o){let sel=p[o.type]===o.id;return `<article class="place ${sel?'selected':''}"><div class="place-top"><h3>${esc(o.name)}</h3><span class="badge ${o.status==='estimated'?'estimated':''}">${status(o.status)}</span></div><div class="small muted">${o.subtype?esc(poiLabels[o.subtype]||o.subtype)+' · ':''}${esc(o.addr||'Ubicación a confirmar')}${o.dist!=null?' · '+o.dist.toFixed(1)+' km del centro':''}</div><div class="price">${money(o.price)} <span class="small muted" style="font-weight:500">${o.type==='food'?'/ adulto':o.package?'/ paquete':'/ noche'}</span></div><div class="features">${o.type==='food'&&parrillaHint(o)?'<span>Posible parrilla / bodegón</span>':''}${o.type==='food'?feature('Menú libre',o.menu)+feature('Bebida incluida',o.drink)+feature('Bebida libre',o.drinkFree)+feature('Descuento infantil',o.discount):feature('Pileta',o.pool)+`<span>Capacidad: ${o.capacity||'a consultar'}</span>`}</div><p class="small">${esc(o.note||'Confirmar prestaciones y condiciones con el establecimiento.')}</p>${o.type==='food'?('<div class="source quality-summary">'+(Object.keys(o.featureEvidence||{}).length?Object.values(o.featureEvidence).some(e=>e.status==='conflict')?'⚠ Algunas condiciones difieren entre fuentes':Object.values(o.featureEvidence).some(e=>e.status==='published')?'Incluye datos publicados por el comercio':Object.values(o.featureEvidence).some(e=>e.status==='corroborated')?'Coincidencias entre fuentes; revisar vigencia':'Datos de terceros o aportes; revisar vigencia':'Todavía sin datos gastronómicos documentados')+'</div>')+foodEvidence(o):''}<div class="source">${source(o)} · ${o.status==='estimated'?'Tarifa orientativa, no publicada':o.status==='confirmed'?'Tarifa aportada por usuario':'Verificar vigencia'}${o.priceAsOf?' · tarifa de '+esc(o.priceAsOf):''}${o.priceSource?' · <a href="'+esc(safeSource(o.priceSource))+'" target="_blank" rel="noopener">Fuente de tarifa</a>':''}</div><div class="actions"><button class="${sel?'outline':'btn'}" data-act="select" data-id="${o.id}">${sel?'✓ Elegido':'Elegir'}</button><button class="outline" data-act="edit" data-id="${o.id}">Editar</button><a class="outline" href="${maps(o)}" target="_blank" rel="noopener">${o.type==='food'?'Mapa y reseñas':'Mapa'}</a>${o.type==='food'?`<a class="outline" href="https://www.google.com/search?q=${encodeURIComponent(o.name+' '+(o.homeName||destinations.find(d=>d.id===o.dest)?.name||'Buenos Aires')+' menú bebidas precio opiniones')}" target="_blank" rel="noopener">Buscar información</a>`:''}${o.phone?`<a class="outline" href="https://wa.me/${o.phone}" target="_blank" rel="noopener">WhatsApp</a>`:''}</div></article>`;}
function list(type){const arr=results(type),limit=type==='food'?limitFood:limitStay;const st=poiStatus[dest().id+'-'+p.radius];let count=`<p class="small muted" style="margin:8px 0 12px">${arr.length} opciones encontradas${st?.state==='ready'?' · datos de OpenStreetMap del 19/12/2026':st?.state==='error'?' · catálogo adicional no disponible':' · catálogo guardado'} · ${type==='food'?arr.filter(o=>Object.keys(o.featureEvidence||{}).length).length+' con información de fuentes · ':''}distancia en línea recta al centro. Primero lugares documentados y coincidencias.</p>`;return count+(arr.length?`<div class="cards">${arr.slice(0,limit).map(place).join('')}</div>${arr.length>limit?`<button class="outline wide" style="margin-top:12px" data-act="more" data-type="${type}">Mostrar más (${arr.length-limit} restantes)</button>`:''}`:`<div class="empty">${st?.state==='loading'?'Cargando lugares de la zona…':'No encontramos opciones con estos filtros. Probá ampliar el radio o mostrar todas las categorías.'} Se utilizará una tarifa orientativa si no elegís un establecimiento.</div>`);}
function budget(){const b=calculate(), pct=Math.min(100,100*b.total/Math.max(1,p.budget));return `<section class="panel section" id="trip-budget"><div class="heading"><h2>Presupuesto de viaje</h2><span class="badge estimated">Orientativo · ARS</span></div><div class="summary"><div class="total"><small>Estimación probable ${!p.km?'(sin traslado)':''}</small><strong>${money(b.total)}</strong><div class="bar"><i style="width:${pct}%"></i></div><div class="scenario"><span>${p.budget?(b.total<=p.budget?'Dentro de tu presupuesto':'Supera tu presupuesto'):'Sin límite definido'}</span><span>${p.budget?Math.round(b.total/p.budget*100)+'%':''}</span></div><div class="scenario"><span>Económico</span><b>${money(b.low)}</b></div><div class="scenario"><span>Máximo orientativo</span><b>${money(b.high)}</b></div></div><div><div class="line"><span>Restaurante (total)</span><input aria-label="Total restaurante" data-override="foodOverride" type="number" min="0" value="${Math.round(b.food)}"></div><div class="line"><span>Alojamiento (total)</span><input aria-label="Total alojamiento" data-override="stayOverride" type="number" min="0" value="${Math.round(b.stay)}" ${p.nights?'':'disabled'}></div><div class="line"><span>Combustible</span><b>${money(b.fuel)}</b></div><div class="line"><span>Peajes (a verificar)</span><b>${money(b.toll)}</b></div><div class="line"><span>Otras comidas y extras</span><input aria-label="Otros gastos" data-key="extras" type="number" min="0" value="${p.extras}"></div><button class="link small" data-act="resetCosts">Restablecer estimaciones</button></div></div><p class="small muted" style="margin-top:10px">La nafta y los peajes son valores de referencia editables, no cotizaciones. Si no hay tarifa infantil publicada se supone 50% para 0–12 años (13+ tarifa adulta); si no hay descuento, tarifa adulta. Se aplican rangos publicados cuando constan y se estima tarifa adulta en edades no cubiertas por esos rangos. En La Florinda, 11–12 se estiman a tarifa adulta y 4 años al 50% hasta confirmar. Verificar edades, capacidad y mínimos. Los escenarios varían los gastos inciertos entre −20% y +25%; no son límites garantizados.</p></section>`;}
function itineraryDays(){let f=find(p.food),s=find(p.stay),d=dest(),days=Array.from({length:p.nights+1},(_,i)=>{let date=new Date((p.date||defaults.date)+'T12:00:00');date.setDate(date.getDate()+i);return [date.toISOString().slice(0,10),i===0?[[p.km?'09:30':'10:00','Salida desde '+p.origin,'Horario sugerido; ajustalo según la ruta.'],['11:00','Llegada a '+d.name,'Recorrido por el pueblo.'],['12:30',f?.name||'Almuerzo de campo','Consultar horario, menú, bebidas y reserva.'],['15:30','Paseo y descanso','Explorar los alrededores.'],p.nights?['17:00','Ingreso a '+(s?.name||'alojamiento a elegir'),'Confirmar horario y estadía mínima.']:['17:00','Regreso a '+p.origin,'Volver con tiempo y descansar.'],...(p.nights?[['20:30','Cena liviana','Comida local o en la cabaña.']]:[])]:[['09:00','Desayuno','Verificar si está incluido.'],['10:30',i===p.nights?'Check-out y paseo':'Paseo por '+d.name,'Ajustar horario según alojamiento.'],['13:00','Almuerzo','Elegir una opción local.'],['15:00',i===p.nights?'Regreso a '+p.origin:'Tarde libre','Sin apuro.']]]});
return days;}
function itinerary(){const days=itineraryDays();return `<section class="panel section"><div class="heading"><h2>Itinerario sugerido</h2><span class="badge">${p.nights+1} días · ${p.nights} ${p.nights===1?'noche':'noches'}</span></div>${days.map(([date,entries])=>`<h3 style="text-transform:capitalize;margin-top:16px">${formatDate(date)}</h3>${entries.map(([time,title,desc])=>`<div class="timeline"><time>${time}</time><div><b>${esc(title)}</b><p>${esc(desc)}</p></div></div>`).join('')}`).join('')}<div class="notice">Antes de reservar, confirmá precios, horarios, bebidas, cupos, capacidad y condiciones directamente con cada negocio.</div><div class="actions"><button class="btn" data-act="save">Guardar escapada</button><button class="outline" data-act="print">Exportar PDF</button><button class="outline" data-act="share">Compartir itinerario</button></div></section>`;}
function route(){return `<section class="panel section"><div class="heading"><h2>Cómo llegar</h2><a class="outline small" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(p.origin+', '+(originPoint()?.province||'Buenos Aires')+', Argentina')}&destination=${encodeURIComponent(dest().name+', Buenos Aires, Argentina')}&travelmode=driving">Ver ruta en Maps</a></div><div class="routebox"><div style="font-size:28px">🚗</div><div><strong>${p.km===0&&!originPoint()?'Sin calcular':p.km+' km'}</strong> ida y vuelta<br><span class="small muted">${(p.km*p.cons/100).toFixed(1)} litros · ${money(p.km*p.cons/100*p.fuel)} de combustible</span></div></div><p class="small muted">${esc(p.routeStatus)}</p><p class="small muted">${esc(fuelStatus())} ${p.fuelMode==='auto'?'<a href="'+FUEL_SOURCE+'" target="_blank" rel="noopener">Fuente</a>':''}</p><button class="link small" data-act="route" ${busy?'disabled':''}>${busy?'Consultando...':'Actualizar distancia online'}</button></section>`;}
function planView(){return `<div class="layout">${config()}<div><div class="heading"><div><h2>${esc(dest().name)}</h2><p class="muted">${esc(dest().desc)}</p></div><span class="badge">${p.adults+p.children} viajeros</span></div><div class="print-only"><p>Salida: ${esc(p.origin)} · ${esc(p.date)} · ${p.adults} adultos, ${p.children} menores</p></div><div class="notice">Precios, servicios y disponibilidad son orientativos. Verificá directamente con cada establecimiento antes de reservar. No gestionamos reservas ni pagos. <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>.</div>${[...discoveryBusy].some(k=>k.startsWith(dest().id+'-'))?'<div class="notice" role="status">Cargando lugares del catálogo geográfico…</div>':''}<section class="panel section"><div class="heading"><h2>Dónde comer</h2><a href="https://www.google.com/maps/search/restaurantes/${encodeURIComponent(dest().name+', Buenos Aires')}" class="link small" target="_blank" rel="noopener">Buscar en Maps</a></div>${filterSelect('radius','Radio de búsqueda desde el destino',[['5','5 km · bien cerca'],['10','10 km'],['15','15 km · recomendado'],['25','25 km'],['40','40 km · alrededores']])}<div id="filters"><div class="tabs">${check('Bebida incluida','drink')}${check('Menú libre','menu')}${check('Descuento infantil','discount')}${check('Bebida libre','drinkFree')}${check('Postre incluido','dessert')}${check('Estacionamiento','parking')}${check('Juegos infantiles','kidsPlay')}${check('Tarjetas','card')}${check('Excluir características sin datos','strict')}</div></div>${filterSelect('evidenceMode','Calidad de la información',[['all','Todas, incluso sin datos'],['documented','Con fuentes, incluidas reseñas'],['official','Solo datos del comercio o confirmados por usuario']])}${filterSelect('foodStyle','Tipo de lugar',[['all','Todos los lugares para comer'],['grill','Parrillas y posibles bodegones'],['restaurants','Solo restaurantes']])}${list('food')}<button class="link small" style="margin-top:12px" data-act="discover" data-type="food">Volver a buscar restaurantes</button></section>${p.nights?`<section class="panel section"><div class="heading"><h2>Dónde dormir</h2><a href="https://www.google.com/maps/search/cabañas/${encodeURIComponent(dest().name+', Buenos Aires')}" class="link small" target="_blank" rel="noopener">Buscar en Maps</a></div>${check('Con pileta','pool')}${filterSelect('stayStyle','Tipo de hospedaje',[['all','Todos los hospedajes'],['cabins','Cabañas y departamentos'],['hotels','Hoteles y posadas'],['camping','Campings']])}${list('stay')}<button class="link small" style="margin-top:12px" data-act="discover" data-type="stay">Volver a buscar hospedajes</button></section>`:''}${route()}${budget()}${itinerary()}</div></div>`;}
function chooseDestination(id){limitFood=limitStay=12;p.dest=id;p.food=all().find(o=>o.dest===id&&o.type==='food'&&matches(o))?.id||'';p.stay=all().find(o=>o.dest===id&&o.type==='stay'&&matches(o))?.id||'';p.foodOverride=p.stayOverride=null;updateEstimate();persist()}
function selectLocal(x,role){if(role==='origin'){p.origin=x.name;p.originPoint=x;if(!localPoints.some(a=>a.id===x.id))rememberPoint(x);updateEstimate();}else{let d=destinations.find(d=>d.id===x.destinationId||d.id===x.id||normalize(d.name)===normalize(x.name)&&distKm(d,x)<12);if(!d){rememberPoint(x);d={...x,tag:'Localidad de Buenos Aires',icon:'📍',desc:'Explorá restaurantes, alojamientos y paseos de la zona.'};destinations.push(d)}else{Object.assign(d,{department:x.department,province:x.province,lat:x.lat,lng:x.lng});}chooseDestination(d.id);}tab='plan';if($('#dialog').open)$('#dialog').close();render();routeOnline();if(role==='dest')discover('both');}
const LOCAL_PAGE_SIZE=24;
function localityList(rows,page,action,pageAction){
  const n=rows.length,totalPages=Math.max(1,Math.ceil(n/LOCAL_PAGE_SIZE)),current=Math.max(0,Math.min(page,totalPages-1)),items=rows.slice(current*LOCAL_PAGE_SIZE,(current+1)*LOCAL_PAGE_SIZE);
  const markup='<p class="small muted" style="margin:8px 0">'+(n?('Mostrando '+(current*LOCAL_PAGE_SIZE+1)+'–'+(current*LOCAL_PAGE_SIZE+items.length)+' de '+n+' localidades'):'0 localidades encontradas')+'</p>'+
  '<div class="locality-results">'+(items.length?items.map((x,i)=>'<button data-act="'+action+'" data-i="'+i+'" class="locality-option"><span><b>'+esc(x.name)+'</b><small>'+esc([x.officialName&&x.officialName!==x.name?'También: '+x.officialName:'',x.department?'Partido / comuna: '+x.department:'',x.province].filter(Boolean).join(' · '))+'</small></span><span aria-hidden="true">+</span></button>').join(''):'<div class="empty">No encontramos localidades. Probá con otro nombre o partido.</div>')+'</div>'+
  (totalPages>1?'<div class="actions" style="justify-content:space-between;margin-top:10px"><button class="outline small" data-act="'+pageAction+'" data-dir="-1" '+(current===0?'disabled':'')+'>Anterior</button><span class="small muted">Página '+(current+1)+' de '+totalPages+'</span><button class="outline small" data-act="'+pageAction+'" data-dir="1" '+(current===totalPages-1?'disabled':'')+'>Siguiente</button></div>':'');
  return {items,markup,page:current};
}
function pickLocal(role){
  localityRole=role;localityText='';localityPage=0;onlinePoints=[];
  dialog(`<h2>${role==='origin'?'¿Desde dónde salís?':'¿A dónde querés ir?'}</h2><p class="muted">Buscá por nombre, nombre popular o partido. ${role==='origin'?'También podés consultar otras provincias online.':'Ciudades, pueblos y localidades de Buenos Aires.'}</p><div class="field"><label for="locality-search">Buscar localidad</label><input id="locality-search" autocomplete="off" placeholder="Ej. Tomás Jofré, Mercedes, Carlos Keen"></div><div id="locality-results"></div><div class="actions" style="margin-top:12px"><button class="outline" data-act="searchGeo">Buscar en Georef online</button></div><p class="source">Localidades: <a href="https://www.argentina.gob.ar/georef" target="_blank" rel="noopener">Georef Argentina</a> · catálogo local del 20/12/2026. Nombres populares verificados se incluyen como alias. <a href="https://www.ambiente.gba.gob.ar/sites/default/files/PCAbstract/EIAS_Mercedes.pdf#page=86" target="_blank" rel="noopener">Fuente de Tomás Jofré / Jorge Born</a>.</p>`);
  renderLocalities();$('#locality-search').focus();
}
function renderLocalities(){
  const rows=searchLocalities(localityRole,localityText,onlinePoints,true),result=localityList(rows,localityPage,'selectLocal','localityPage');
  localityPage=result.page;localityMatches=result.items;
  $('#locality-results').innerHTML=(localityText.trim()?'':'<p class="small muted">Destinos sugeridos primero; después, todas las localidades en orden alfabético.</p>')+result.markup;
}
async function onlineLocalities(){let q=($('#locality-search')?.value||'').trim();if(q.length<2){toast('Escribí un nombre de localidad');return}const role=localityRole;let button=$('[data-act="searchGeo"]');if(button){button.disabled=true;button.textContent='Buscando…'}try{let params=new URLSearchParams({nombre:q,campos:'id,nombre,centroide,departamento,provincia',max:'30'});if(role==='dest')params.set('provincia','Buenos Aires');let r=await fetch('https://apis.datos.gob.ar/georef/api/localidades?'+params,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error();let j=await r.json();if(!$('#dialog').open||localityRole!==role||!$('#locality-search')||($('#locality-search').value||'').trim()!==q)return;onlinePoints=(j.localidades||[]).filter(x=>x.centroide&&Number.isFinite(x.centroide.lat)&&Number.isFinite(x.centroide.lon)).map(x=>officialPoint(x.id,x.nombre,x.departamento?.nombre||'',x.provincia?.nombre||'',x.centroide.lat,x.centroide.lon));localityText=q;localityPage=0;renderLocalities();if(!onlinePoints.length)toast('Georef no encontró coincidencias');}catch{toast('Georef no disponible. Usá las localidades del catálogo local.')}finally{if(button){button.disabled=false;button.textContent='Buscar en Georef online'}}}
function explore(){
  const rows=searchLocalities('dest',search,[],false),directory=localityList(rows,explorePage,'exploreLocal','explorePage');
  explorePage=directory.page;exploreMatches=directory.items;
  const ds=destinations.filter(d=>!d.province||d.province==='Buenos Aires');
  return `<section class="panel section"><div class="heading"><h2>Descubrí Buenos Aires</h2><button class="btn" data-act="pickLocal" data-role="dest">Buscar localidad</button></div><p class="muted">Explorá todas las localidades del catálogo de Buenos Aires, grandes y pequeñas. Buscá por nombre o partido.</p><div class="field"><label for="search">Buscar destino</label><input id="search" placeholder="Ej. Tomás Jofré o Mercedes" value="${esc(search)}"></div><div id="explore-directory">${directory.markup}</div>${!search.trim()?`<h3 style="margin-top:24px">Destinos sugeridos y explorados</h3><div class="destgrid">${ds.map(d=>`<article class="destcard"><div class="destvisual">${d.icon}</div><div><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><p>${all().filter(o=>o.dest===d.id).length} lugares guardados · ${roadEstimate(d)==null?'sin ruta calculada':'aprox. '+Math.round(roadEstimate(d)/2)+' km de ida'}</p><button class="btn wide" data-act="chooseDest" data-id="${d.id}">Planificar</button></div></article>`).join('')}</div>`:''}</section><section class="panel"><div class="heading"><h2>Comparador desde ${esc(p.origin)}</h2></div><p class="muted small">Mismo grupo, noches y consumo. Distancias aproximadas, no rutas verificadas. Sin precios confirmados ni disponibilidad.</p><div class="tablewrap"><table><thead><tr><th>Destino</th><th>Km ida/vuelta</th><th>Estimación probable</th><th></th></tr></thead><tbody>${ds.map(d=>{let f=all().find(o=>o.dest===d.id&&o.type==='food'),s=all().find(o=>o.dest===d.id&&o.type==='stay'),km=roadEstimate(d),b=calculate({...p,km:km??0,foodOverride:null,stayOverride:null,tolls:0},f||null,s||null);return {d,b,km}}).sort((a,b)=>a.b.total-b.b.total).map(({d,b,km})=>`<tr><td><b>${esc(d.name)}</b></td><td>${km??'Sin calcular'}</td><td>${money(b.total)}${km==null?' sin viaje':''}</td><td><button class="outline small" data-act="chooseDest" data-id="${d.id}">Elegir</button></td></tr>`).join('')}</tbody></table></div></section>`;}
function savedView(){return `<section class="panel"><div class="heading"><h2>Mis escapadas</h2><div class="actions"><button class="outline" data-act="exportData">Exportar aportes</button><button class="outline" data-act="importData">Importar aportes</button></div></div><p class="muted">Los viajes y aportes se guardan en este navegador. Compartí el archivo de aportes con amigos para intercambiar actualizaciones sin servidor.</p><div class="cards" style="margin-top:16px">${saved.map((s,i)=>`<article class="place"><h3>${esc(destinations.find(d=>d.id===s.dest)?.name||'Escapada')}</h3><p>${esc(s.date)} · ${s.adults+s.children} viajeros · ${s.nights} noches</p><div class="actions"><button class="btn" data-act="load" data-id="${i}">Abrir</button><button class="outline" data-act="delete" data-id="${i}">Eliminar</button></div></article>`).join('')||'<div class="empty">Todavía no guardaste ninguna escapada.</div>'}</div></section>`;}
// Preserve the actual focused control (and unfinished input) across DOM refreshes.
const dirtyInputs=new WeakSet();
let renderedTab=null,renderTimer=null,pendingDiscovery=false,pointerHeld=false;
function controlIdentity(el){
  if(el.id)return 'id:'+el.id;
  return JSON.stringify([el.tagName,el.type||'',...Object.entries(el.dataset).sort(),el.getAttribute('href')||'',el.getAttribute('name')||'',el.tagName==='SUMMARY'?el.textContent.trim():'']);
}
function focusSnapshot(app){
  const el=document.activeElement;
  if(!el||!app.contains(el))return null;
  const key=controlIdentity(el),matches=[...app.querySelectorAll('input,select,textarea,button,a[href],summary,[tabindex]')].filter(x=>controlIdentity(x)===key);
  let selection=null;try{if(typeof el.selectionStart==='number')selection=[el.selectionStart,el.selectionEnd,el.selectionDirection]}catch{}
  return{key,index:matches.indexOf(el),selection,dirty:dirtyInputs.has(el),value:el.value};
}
function restoreFocus(app,snap){
  if(!snap||snap.index<0)return;
  const el=[...app.querySelectorAll('input,select,textarea,button,a[href],summary,[tabindex]')].filter(x=>controlIdentity(x)===snap.key)[snap.index];
  if(!el||el.disabled||!el.getClientRects().length)return;
  if(snap.dirty&&'value'in el){el.value=snap.value;dirtyInputs.add(el)}
  el.focus({preventScroll:true});
  if(snap.selection)try{el.setSelectionRange(...snap.selection)}catch{}
}
function render(){
  const app=$('#app'),snap=renderedTab===tab?focusSnapshot(app):null;
  if($('#route-settings'))routeExpanded=$('#route-settings').open;
  const openEvidence=new Set([...app.querySelectorAll('details[data-evidence][open]')].map(el=>el.dataset.evidence));
  document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  app.innerHTML=tab==='plan'?planView():tab==='explore'?explore():savedView();
  for(const el of app.querySelectorAll('details[data-evidence]'))if(openEvidence.has(el.dataset.evidence))el.open=true;
  renderedTab=tab;restoreFocus(app,snap);persist();
}
// A change event fires while the browser is still moving focus for Tab/Shift+Tab.
// Defer replacing controls until the native focus movement or pointer click has completed.
function scheduleRender(discoverAfter=false){
  pendingDiscovery ||= discoverAfter;
  clearTimeout(renderTimer);
  renderTimer=setTimeout(()=>{if(pointerHeld)return;renderTimer=null;const search=pendingDiscovery;pendingDiscovery=false;render();if(search)discover('both')},0);
}
document.addEventListener('pointerdown',()=>{pointerHeld=true},true);
function releasePointer(){pointerHeld=false;if(renderTimer!==null)scheduleRender()}
document.addEventListener('pointerup',releasePointer,true);
document.addEventListener('pointercancel',releasePointer,true);
window.addEventListener('blur',releasePointer);
function exportPdf(){
  if(!globalThis.EscapatePDF){toast('El generador PDF todavía no está disponible. Actualizá la página.');return}
  const food=find(p.food),stay=p.nights?find(p.stay):null;
  try{
    globalThis.EscapatePDF.download({destination:dest().name,origin:p.origin,date:p.date,adults:p.adults,children:p.children,ages:p.ages.slice(0,p.children),nights:p.nights,budget:p.budget,km:p.km,cons:p.cons,fuel:p.fuel,fuelStatus:fuelStatus(),fuelName:fuelLabels[p.fuelType],routeStatus:p.routeStatus,days:itineraryDays(),food:food?{...food,statusText:status(food.status)}:null,stay:stay?{...stay,statusText:status(stay.status)}:null,foodOverride:p.foodOverride!=null,stayOverride:p.stayOverride!=null,totals:calculate(),generated:today()});
    toast('PDF de tu escapada generado');
  }catch(e){console.warn(e);toast('No se pudo generar el PDF. Intentá nuevamente.')}
}
function dialog(html){$('#dialogContent').innerHTML=html;$('#dialog').showModal()}
function edit(id){const o=find(id);const opts=(key,label)=>'<div class="field"><label for="edit-'+key+'">'+esc(label)+' · '+esc(fieldText(o[key]))+'</label><select id="edit-'+key+'" name="'+key+'"><option value="">Sin cambios</option><option value="unknown">Sin información</option><option value="yes">Sí</option><option value="no">No</option></select></div>';dialog('<h2>'+esc(o.name)+'</h2><p class="muted">Todo es opcional. Solo se guardan los datos que modifiques; los demás conservan su fuente y estado.</p><form id="edit-form" data-id="'+esc(o.id)+'"><div class="field"><label for="edit-price">Tarifa ($) · actual '+money(o.price)+'</label><input id="edit-price" type="number" name="price" min="0" placeholder="Sin cambios"></div>'+(o.type==='food'?Object.entries(FOOD_FIELDS).filter(([k])=>k!=='payment').map(([k,l])=>opts(k,l)).join('')+'<div class="field"><label for="edit-payment">Medios de pago (detalle opcional)</label><input id="edit-payment" name="paymentDetail" placeholder="Sin cambios"></div><div class="field"><label for="edit-discount">Porcentaje de descuento para el cálculo (opcional)</label><input id="edit-discount" name="discountPercent" type="number" min="0" max="100" placeholder="Sin cambios"></div>':opts('pool','Pileta')+'<div class="field"><label for="edit-capacity">Capacidad (opcional)</label><input id="edit-capacity" name="capacity" type="number" min="1" placeholder="Sin cambios"></div>')+'<div class="field"><label for="edit-source">Enlace de la fuente (opcional)</label><input id="edit-source" type="url" name="sourceUrl" placeholder="https://…"></div><div class="field"><label for="edit-note">Comentario sobre los datos modificados (opcional)</label><input id="edit-note" name="note" maxlength="500"></div><label class="check"><input type="checkbox" name="confirmed"> Verifiqué los datos que estoy modificando</label><div class="actions"><button class="btn" type="submit">Guardar aporte</button><button type="button" class="outline" data-act="undoEdit" data-id="'+esc(o.id)+'">Restaurar fuente</button></div></form>');}
async function routeOnline(){const origin=originPoint(),d=dest(),seq=++routeSeq;if(!origin||!d){toast('Elegí primero el origen y el destino.');return}const key=[origin.lat,origin.lng,d.lat,d.lng].join(',');const cache=routeCache[key];if(cache&&Date.now()-cache.time<7*86400000){busy=false;p.km=cache.km;p.routeStatus=cache.status;render();return}busy=true;toast('Calculando ruta por carretera…');try{let coord=[origin.lng,origin.lat];let r=await fetch('https://router.project-osrm.org/route/v1/driving/'+coord.join(',')+';'+d.lng+','+d.lat+';'+coord.join(',')+'?overview=false',{signal:AbortSignal.timeout(15000)}),j=await r.json();if(!r.ok||j.code!=='Ok'||!j.routes?.length)throw Error();if(seq!==routeSeq)return;p.km=Math.round(j.routes[0].distance/1000);p.routeStatus='OSRM / OpenStreetMap · '+today()+' · conducción total aprox. '+Math.round(j.routes[0].duration/60)+' min. No incluye desvíos a negocios ni peajes.';routeCache[key]={km:p.km,status:p.routeStatus,time:Date.now()};save('eba-route-cache',routeCache);toast('Distancia actualizada')}catch{if(seq===routeSeq){p.routeStatus='Ruta online no disponible. Distancia orientativa calculada desde las coordenadas; podés corregirla. Peajes a verificar.';toast('La ruta online no está disponible; conservamos la estimación.')}}finally{if(seq===routeSeq){busy=false;render()}}}
async function loadManifest(){if(poiManifest)return poiManifest;let r=await fetch('./poi/index.json',{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('No se pudo cargar el índice de lugares');poiManifest=await r.json();return poiManifest;}
async function loadTile(t){if(poiTiles.has(t.file))return poiTiles.get(t.file);let r=await fetch('./poi/'+t.file,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('No se pudo cargar la región');let encoded=(await r.text()).trim();let bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));let decompressed=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();poiTiles.set(t.file,decompressed);return decompressed;}
function recordFromPoi(row,d){const [ident,kind,subtype,name,lat,lng,cuisine]=row;const type=kind==='s'?'stay':'food',dist=distKm(d,{lat,lng}),price=type==='food'?50000:120000;return {id:'snapshot-'+d.id+'-'+ident,dest:d.id,type,subtype,name,lat,lng,dist,cuisine,addr:'Zona de '+d.name,price,status:'estimated',pool:'unknown',menu:'unknown',drink:'unknown',discount:'unknown',child:.5,note:'Ubicación registrada en OpenStreetMap. Tarifa estimada; no se conoce disponibilidad ni servicios incluidos.',source:'https://www.openstreetmap.org/'+(ident[0]==='n'?'node/':'way/')+ident.slice(1),date:'19/12/2026'};}
function dedupeNearby(items){const seen=new Map(),out=[];for(const o of items){const key=normalize(o.name).replace(/[^a-z0-9 ]/g,'').trim()+'|'+o.type;const prior=seen.get(key)||[];if(prior.some(x=>distKm(x,o)<.35))continue;prior.push(o);seen.set(key,prior);out.push(o)}return out;}
async function discover(type='both'){let d=dest(),radius=Number(p.radius)||15,key=d.id+'-'+radius;if(!d||!Number.isFinite(d.lat))return;if(discoveryBusy.has(key))return;discoveryBusy.add(key);poiStatus[key]={state:'loading'};render();try{let manifest=await loadManifest(),delta=radius/110;let tiles=manifest.tiles.filter(t=>t.min<=d.lat+delta&&t.max>=d.lat-delta);let rows=(await Promise.all(tiles.map(loadTile))).flat();let candidates=dedupeNearby(rows.filter(row=>Math.abs(row[5]-d.lng)<radius/(110*Math.cos(d.lat*Math.PI/180))&&Math.abs(row[4]-d.lat)<delta).map(row=>recordFromPoi(row,d)).filter(o=>o.dist<=radius).sort((a,b)=>rank(a)-rank(b)));
let kept=extraCatalog.filter(o=>o.dest!==d.id||(!o.id.startsWith('snapshot-')&&!o.id.startsWith('osm-'))||edits[o.id]||saved.some(s=>s.food===o.id||s.stay===o.id)||p.food===o.id||p.stay===o.id);let found=0;
for(const kind of ['food','stay']){let matchesKind=candidates.filter(o=>o.type===kind);for(const o of [...new Map([...matchesKind.slice(0,250),...(['restaurant','chalet','apartment','guest_house','hotel','camp_site'].flatMap(sub=>matchesKind.filter(x=>x.subtype===sub).slice(0,60)))].map(x=>[x.id,x])).values()]){if(kind==='food'?matchRestaurant(o)?.dest===d.id:catalog.some(x=>x.dest===d.id&&x.type===kind&&normalize(x.name)===normalize(o.name)))continue;let prior=kept.findIndex(x=>x.id===o.id);if(prior!==-1)kept[prior]=o;else{if(kept.some(x=>x.dest===d.id&&x.type===kind&&normalize(x.name)===normalize(o.name)&&(!x.lat||distKm(x,o)<.35)))continue;kept.push(o);found++;}}}
extraCatalog=kept;if(extraCatalog.length>4500){const preserved=extraCatalog.filter(x=>x.dest===p.dest||edits[x.id]||saved.some(s=>s.food===x.id||s.stay===x.id));extraCatalog=[...new Map([...extraCatalog.slice(-3000),...preserved].map(x=>[x.id,x])).values()];}
try{save('eba-osm',extraCatalog)}catch{toast('Espacio del navegador limitado: los resultados se mantienen en esta sesión.')}
poiStatus[key]={state:'ready',count:candidates.length};if(p.dest===d.id&&Number(p.radius)===radius){for(const t of ['food','stay'])if(!find(p[t])||!matches(find(p[t])))p[t]=results(t)[0]?.id||'';toast('Búsqueda completada · '+candidates.length+' lugares del catálogo.');}}
catch(e){poiStatus[key]={state:'error'};console.warn(e);toast('No se pudo cargar el catálogo de la zona. Volvé a buscar o usá el mapa.')}finally{discoveryBusy.delete(key);render();}}
function download(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function shareText(){const b=calculate();return 'Escapate BA · '+dest().name+'\n'+p.date+' · '+(p.nights+1)+' días · '+p.adults+' adultos y '+p.children+' niños\nSalida: '+p.origin+'\nAlmuerzo: '+(find(p.food)?.name||'A elegir')+'\nAlojamiento: '+(p.nights?(find(p.stay)?.name||'A elegir'):'No requiere')+'\n'+p.km+' km · Combustible '+money(b.fuel)+' · Peajes '+money(b.toll)+'\nPresupuesto probable '+money(b.total)+' ('+money(b.low)+'–'+money(b.high)+')\nVerificar precios, servicios y disponibilidad con los establecimientos.'}
document.addEventListener('change',e=>{const el=e.target;dirtyInputs.delete(el);if(el.dataset.key){let k=el.dataset.key,v=el.type==='checkbox'?el.checked:el.type==='number'?num(el.value,Number(el.min)||0,Number(el.max)||1e9):el.value;if(k==='dest'){chooseDestination(v)}else{p[k]=k==='radius'?Number(v):v;if(k==='fuel'){p.fuelMode='manual';p.fuelMeta=null}if(k==='fuelType'||k==='fuelMode'){migrateFuel(p);applyFuelPrice()}if(k==='origin'){p.km=v.trim().toLowerCase()==='lobos'?dest().km*2:0;p.routeStatus=p.km?'Distancia orientativa desde Lobos; verificar trayecto y peajes.':'Consultá una ruta online o ingresá km manualmente.';p.tolls=0}if(k==='km')p.routeStatus='Distancia ingresada manualmente; verificar peajes.';if(k==='children'){p.ages=Array.from({length:v},(_,i)=>p.ages[i]??10);p.foodOverride=p.stayOverride=null}if(k==='adults')p.foodOverride=p.stayOverride=null;if(k==='nights'){p.stayOverride=null;p.extras=Math.round(87000*v/Math.max(1,defaults.nights))||15000;}if([...FOOD_FILTERS,'pool','strict','evidenceMode','foodStyle','stayStyle','radius'].includes(k)){for(const type of ['food','stay'])if(!find(p[type])||!matches(find(p[type]))){p[type]=results(type)[0]?.id||'';p[type+'Override']=null}}}if(k==='radius')limitFood=limitStay=12;scheduleRender(k==='radius')}else if(el.dataset.age!==undefined){p.ages[Number(el.dataset.age)]=num(el.value,0,17);p.foodOverride=null;scheduleRender()}else if(el.dataset.override){p[el.dataset.override]=num(el.value);scheduleRender()}});
document.addEventListener('keydown',e=>{if(e.target.id==='children'&&e.key==='Tab'&&!e.shiftKey){
  const count=num(e.target.value,0,12);
  if(count!==document.querySelectorAll('#app [data-age]').length){
    e.preventDefault();
    dirtyInputs.delete(e.target);
    p.children=count;p.ages=Array.from({length:count},(_,i)=>p.ages[i]??10);
    p.foodOverride=p.stayOverride=null;
    render();
    $(count?'#app [data-age="0"]':'#nights')?.focus();
    return;
  }
}if(e.target.id==='locality-search'&&e.key==='Enter'){e.preventDefault();if(localityMatches.length===1)selectLocal(localityMatches[0],localityRole);else if(!localityMatches.length)onlineLocalities();}});
document.addEventListener('input',e=>{if($('#app').contains(e.target)&&e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea'))dirtyInputs.add(e.target);if(e.target.id==='locality-search'){localityText=e.target.value;localityPage=0;onlinePoints=[];renderLocalities();return}if(e.target.id==='search'){search=e.target.value;explorePage=0;const pos=e.target.selectionStart;render();$('#search').focus();$('#search').setSelectionRange(pos,pos)}});
document.addEventListener('submit',e=>{
if(e.target.id!=='edit-form')return;e.preventDefault();
const o=find(e.target.dataset.id),fd=new FormData(e.target),x={...(edits[o.id]||{}),featureEvidence:{...(edits[o.id]?.featureEvidence||{})}},confirmed=fd.has('confirmed'),detail=String(fd.get('note')||'').slice(0,500),url=safeSource(fd.get('sourceUrl')),date=today();
let changed=false,priceChanged=false;const put=(k,v,d=detail)=>{x.featureEvidence[k]={value:v,detail:d,source:url,label:'Aporte local',checkedAt:date,status:confirmed?'confirmed':'contributed'};delete x[k];changed=true};
if(fd.get('price')!==''){x.price=num(fd.get('price'));x.status=confirmed?'confirmed':'estimated';x.date=date;changed=priceChanged=true;}
for(const k of Object.keys(FOOD_FIELDS)){const v=fd.get(k);if(v)put(k,fieldValue(v));}
if(fd.get('paymentDetail'))put('payment','info',String(fd.get('paymentDetail')).slice(0,500));
if(fd.get('discountPercent')!=null&&fd.get('discountPercent')!==''){x.child=1-num(fd.get('discountPercent'),0,100)/100;x.childFixed=null;priceChanged=changed=true;}
if(fd.get('pool')){x.pool=fd.get('pool');changed=true;}
if(fd.get('capacity')!=null&&fd.get('capacity')!==''){x.capacity=num(fd.get('capacity'),1,100);changed=priceChanged=true;}
if(changed){edits[o.id]=x;save('eba-edits',edits);if(priceChanged)p[o.type+'Override']=null;if(!matches(find(o.id))&&p[o.type]===o.id){p[o.type]=results(o.type)[0]?.id||'';p[o.type+'Override']=null}}
$('#dialog').close();render();toast(changed?'Aporte guardado':'No se modificó ningún dato');
});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;render();return}const a=b.dataset.act,id=b.dataset.id;switch(a){case'generate':render();routeOnline();discover('both');$('#trip-budget').scrollIntoView({behavior:'smooth'});break;case'pickLocal':pickLocal(b.dataset.role);break;case'selectLocal':{let x=localityMatches[Number(b.dataset.i)];if(x)selectLocal(x,localityRole);break}case'searchGeo':onlineLocalities();break;case'localityPage':localityPage+=Number(b.dataset.dir);renderLocalities();$('#locality-results .locality-option')?.focus();break;case'explorePage':explorePage+=Number(b.dataset.dir);render();$('#explore-directory .locality-option')?.focus();break;case'exploreLocal':{const x=exploreMatches[Number(b.dataset.i)];if(x)selectLocal(x,'dest');break}case'chooseDest':chooseDestination(id);tab='plan';render();scrollTo(0,0);routeOnline();discover('both');break;case'select':{let o=find(id);p[o.type]=id;p[o.type+'Override']=null;render();break}case'edit':edit(id);break;case'undoEdit':delete edits[id];save('eba-edits',edits);$('#dialog').close();render();break;case'route':routeOnline();break;case'fuelRefresh':refreshFuel(true);break;case'discover':discover(b.dataset.type);break;case'more':if(b.dataset.type==='food')limitFood+=12;else limitStay+=12;render();break;case'resetCosts':p.foodOverride=p.stayOverride=null;p.extras=87000;render();break;case'save':saved.unshift(JSON.parse(JSON.stringify(p)));save('eba-saved',saved);toast('Escapada guardada');break;case'load':p={...defaults,...saved[Number(id)]};if(!saved[Number(id)].fuelMode&&saved[Number(id)].fuel!=null&&Number(saved[Number(id)].fuel)!==1807)p.fuelMode='manual';migrateFuel(p);applyFuelPrice();if(!destinations.some(d=>d.id===p.dest))p.dest=defaults.dest;tab='plan';render();discover('both');break;case'delete':saved.splice(Number(id),1);save('eba-saved',saved);render();break;case'print':exportPdf();break;case'share':try{if(navigator.share)await navigator.share({title:'Mi escapada',text:shareText()});else{await navigator.clipboard.writeText(shareText());toast('Itinerario copiado')}}catch{dialog('<h2>Compartir</h2><textarea style="width:100%;height:210px" readonly>'+esc(shareText())+'</textarea>')}break;case'exportData':download('escapate-ba-aportes.json',{version:1,edits});break;case'importData':{let i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());if(j.version!==1||!j.edits)throw Error();for(const [k,v] of Object.entries(j.edits)){if(!find(k)||!v||typeof v!=='object')continue;const clean={...(edits[k]||{}),featureEvidence:{...(edits[k]?.featureEvidence||{}),...cleanEvidence(v.featureEvidence)}};if(v.price!=null&&Number.isFinite(Number(v.price))){clean.price=num(v.price);clean.status=v.status==='confirmed'?'confirmed':'estimated';clean.date=String(v.date||'').slice(0,10)}if(typeof v.note==='string')clean.note=v.note.slice(0,500);for(const key of [...Object.keys(FOOD_FIELDS),'pool'])if(['yes','no','unknown'].includes(v[key])){clean[key]=v[key];if(!v.featureEvidence?.[key])delete clean.featureEvidence[key];}if(v.child!=null)clean.child=num(v.child,0,1);if(v.childFixed===null)clean.childFixed=null;else if(Number.isFinite(v.childFixed))clean.childFixed=num(v.childFixed);if(v.capacity!=null)clean.capacity=num(v.capacity,1,100);edits[k]=clean}save('eba-edits',edits);render();toast('Aportes importados')}catch{toast('Archivo inválido')}};i.click();break}}});
$('#closeDialog').onclick=()=>$('#dialog').close();$('#about').onclick=()=>dialog('<h2>Información y fuentes</h2><p>Catálogo inicial consultado el 20/12/2026. Localidades: Georef Argentina (855 entradas bonaerenses y 49 de CABA para el origen; más nombres populares verificados). Cada característica gastronómica conserva sus fuentes y fechas, incluidas experiencias de visitantes y notas. La coincidencia entre sitios no confirma vigencia. Si difieren, se indica a verificar. El control automático revisa señales textuales de páginas habilitadas; no extrae reseñas de Maps ni confirma condiciones. Cada ficha enlaza Maps y búsquedas externas sin API. Los importes estimados son supuestos de planificación, no cotizaciones. Datos desconocidos se muestran sin información. Verificá directamente antes de contratar.</p><p>Rutas opcionales: OSRM. Catálogo de comercios: extracto de Geofabrik Argentina del 19/12/2026, filtrado por coordenadas y etiquetas. Licencia ODbL 1.0. Fuente: © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>. Los datos se sirven desde el propio sitio y pueden estar desactualizados. No hay valoraciones, reservas ni tarifas verificadas para comercios nuevos. Los aportes se intercambian por archivo, sin servidor compartido.</p>');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install').hidden=false});$('#install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('#install').hidden=true}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
applyFuelPrice();render();refreshFuel();refreshRestaurantChecks();
if(typeof fetch==='function'&&typeof DecompressionStream==='function')discover('both');
