/* Escapate BA - standalone, offline PDF itinerary. Standard A4, WinAnsi fonts.
   The PDF contains no web UI, trackers or external resources. */
(function(){
'use strict';
const W=595.28,H=841.89,M=42,R=W-M, CW=R-M;
const C={green:'#234b3c',leaf:'#477e60',ink:'#253d34',muted:'#57675e',cream:'#f4f2e9',light:'#e8f0e9',line:'#d9e1d9',white:'#ffffff',gold:'#d5ad61'};
const cash=n=>'$ '+Math.round(Number(n)||0).toLocaleString('es-AR');
const clean=s=>String(s??'').replace(/[\u00a0\u202f]/g,' ').replace(/[\u2013\u2014\u2212]/g,'-').replace(/\u2019/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[^\x20-\x7e\xa0-\xff\n]/g,'?');
const escape=s=>clean(s).replace(/[\\()]/g,'\\$&').replace(/[^\x20-\x7e]/g,x=>'\\'+x.charCodeAt(0).toString(8).padStart(3,'0'));
const f=n=>Number(n.toFixed(2));
const rgb=s=>s.slice(1).match(/../g).map(x=>f(parseInt(x,16)/255)).join(' ');
const longDate=d=>{const x=new Date(d+'T12:00:00');return Number.isNaN(+x)?String(d):x.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
let measureContext;
function width(s,size,bold=false){
  if(typeof document!=='undefined'){
    measureContext ||= document.createElement('canvas').getContext('2d');
    if(measureContext){measureContext.font=(bold?'bold ':'')+size+'px Arial';return measureContext.measureText(clean(s)).width}
  }
  return [...clean(s)].reduce((a,c)=>a+size*(/[MW@%]/.test(c)?0.91:/[ilI.,:;!|' ]/.test(c)?0.29:/[A-Z0-9]/.test(c)?0.67:0.57),0)*(bold?1.06:1);
}
function lines(s,max,size,bold=false){
  const result=[];
  for(const paragraph of clean(s).split('\n')){
    let row='';
    for(let word of paragraph.split(/\s+/).filter(Boolean)){
      if(width(word,size,bold)>max){
        if(row){result.push(row);row=''}
        let piece='';for(const c of word){if(piece&&width(piece+c,size,bold)>max){result.push(piece);piece=''}piece+=c}row=piece;
      }else if(row&&width(row+' '+word,size,bold)>max){result.push(row);row=word}else row+=(row?' ':'')+word;
    }
    result.push(row);
  }return result;
}
function build(p){
  const pages=[];let ops=[],y=0;
  const rect=(x,t,w,h,col)=>ops.push(rgb(col)+' rg '+[x,H-t-h,w,h].map(f).join(' ')+' re f');
  const rule=(x,t,w,col=C.line)=>rect(x,t,w,.65,col);
  const text=(x,t,s,size=11,bold=false,col=C.ink)=>ops.push('BT /'+(bold?'F2':'F1')+' '+size+' Tf '+rgb(col)+' rg 1 0 0 1 '+f(x)+' '+f(H-t-size)+' Tm ('+escape(s)+') Tj ET');
  const right=(x,t,s,size=11,bold=false,col=C.ink)=>text(x-width(s,size,bold),t,s,size,bold,col);
  function para(s,x,t,w,size=10.5,bold=false,col=C.muted,leading=size*1.45){const a=lines(s,w,size,bold);a.forEach((l,i)=>text(x,t+i*leading,l,size,bold,col));return a.length*leading}
  function newPage(){
    ops=[];pages.push(ops);
    rect(0,0,W,9,C.green);text(M,25,'escapate BA',16,true,C.green);right(R,29,'GUÍA DE VIAJE PERSONAL',9,true,C.muted);rule(M,54,CW);y=75;
  }
  function ensure(h){if(y+h>H-65)newPage()}
  function heading(s){ensure(45);text(M,y,s,19,true,C.green);y+=32}
  function sub(s){ensure(30);text(M,y,s,11,true,C.leaf);y+=20}
  function body(s,size=10.5,col=C.muted){for(const l of lines(s,CW,size)){ensure(size*1.5);text(M,y,l,size,false,col);y+=size*1.5}}
  function row(label,value,detail=''){
    ensure(38);text(M+12,y+4,label,11,true);right(R-12,y+3,value,12,true);
    if(detail)text(M+12,y+20,detail,9,false,C.muted);rule(M,y+(detail?35:24),CW);y+=detail?37:26;
  }
  const b=p.totals;
  newPage();
  const titleLines=lines(p.destination,CW-40,30,true),originLines=lines('Desde '+p.origin+' · '+(p.nights+1)+' '+(p.nights===0?'día':'días')+' · '+p.nights+' '+(p.nights===1?'noche':'noches'),CW-40,12);
  const heroH=69+titleLines.length*35+originLines.length*17;
  rect(M,y,CW,heroH,C.green);rect(M,y,5,heroH,C.gold);
  text(M+20,y+15,'TU PRÓXIMA ESCAPADA',9,true,C.gold);
  let hy=y+32;titleLines.forEach(l=>{text(M+20,hy,l,30,true,C.white);hy+=35});
  originLines.forEach(l=>{text(M+20,hy,l,12,false,C.white);hy+=17});
  text(M+20,hy+5,cap(longDate(p.date)),11,false,C.white);y+=heroH+15;
  const traveler=p.adults+' '+(p.adults===1?'adulto':'adultos')+' · '+p.children+' '+(p.children===1?'niño':'niños')+(p.children?' (edades: '+p.ages.join(', ')+')':'');
  y+=para(traveler,M,y,CW,11,true,C.green)+7;
  const cardH=67,gap=8,cardW=(CW-gap*2)/3;
  [['ECONÓMICO',b.low],['PROBABLE',b.total],['MÁX. ORIENTATIVO',b.high]].forEach(([label,val],i)=>{
    const x=M+i*(cardW+gap),dark=i===1;rect(x,y,cardW,cardH,dark?C.green:C.cream);text(x+10,y+10,label,9,true,dark?C.white:C.muted);
    const value=cash(val),sz=Math.min(20,(cardW-20)/Math.max(1,width(value,1,true)));text(x+10,y+29,value,sz,true,dark?C.white:C.green);
  });y+=cardH+7;
  body('Importes en pesos argentinos (ARS) · estimaciones, no tarifas garantizadas.',10);y+=16;
  heading('Presupuesto desglosado');
  row('Restaurante',cash(b.food),p.foodOverride?'Importe ingresado manualmente':'Tarifa de referencia / estimación del plan');
  row('Alojamiento',cash(b.stay),p.nights?(p.stayOverride?'Importe ingresado manualmente':'Tarifa de referencia / estimación del plan'):'Sin pernocte');
  row('Combustible',cash(b.fuel),p.km+' km ida y vuelta · '+(p.km*p.cons/100).toFixed(1).replace('.',',')+' litros');
  row('Peajes',cash(b.toll),'Valor ingresado / referencia; verificar');
  row('Otras comidas y extras',cash(b.extras));
  rect(M,y,CW,36,C.light);text(M+12,y+10,'TOTAL PROBABLE',11,true,C.green);right(R-12,y+8,cash(b.total),15,true,C.green);y+=45;
  if(p.budget){body('Presupuesto objetivo: '+cash(p.budget)+' · '+(b.total<=p.budget?'Dentro del objetivo':'Supera el objetivo')+'.',10.5,C.ink);y+=4}
  body('Escenarios: los gastos inciertos se ajustan -20% / +25%. No constituyen un mínimo ni un máximo garantizado. Si no hay tarifa infantil, se supone 50% hasta los 12 años.',10);y+=10;
  newPage();heading('Itinerario sugerido');body('Horarios orientativos. Ajustalos al tiempo de viaje, las reservas y la disponibilidad.');y+=15;
  for(const [date,entries] of p.days){
    ensure(90);
    rect(M,y,CW,27,C.light);text(M+10,y+6,cap(longDate(date)),11,true,C.green);y+=35;
    for(const [time,title,desc] of entries){
      const a=lines(title,CW-83,12,true),d=lines(desc,CW-83,10.5);
      const h=a.length*15+d.length*14+13;
      if(y+h>H-65){newPage();sub(cap(longDate(date))+' · continuación')}
      text(M+5,y+1,time,11,true,C.leaf);
      rect(M+58,y+3,2,h-8,C.line);
      a.forEach((l,i)=>text(M+71,y+i*15,l,12,true));
      d.forEach((l,i)=>text(M+71,y+a.length*15+i*14,l,10.5,false,C.muted));
      y+=h;
    }y+=9;
  }
  function place(label,o,featureList){
    ensure(180);sub(label);
    if(!o){body(label==='Dónde dormir'?'Alojamiento a elegir':'Restaurante a elegir',12,C.ink);y+=10;return}
    const title=lines(o.name,CW,14,true);for(const l of title){ensure(20);text(M,y,l,14,true,C.green);y+=18}
    body(o.addr||'Ubicación a confirmar');if(o.dist!=null)body(o.dist.toFixed(1).replace('.',',')+' km del centro (en línea recta)');
    body('Tarifa: '+cash(o.price)+(o.type==='food'?' / adulto':o.package?' / paquete':' / noche')+' · '+(o.statusText||'Sin información'),10.5,C.ink);
    if(featureList)body(featureList,10.5,C.ink);
    if(o.note)body(o.note,10.5);
    if(o.phone)body('Contacto publicado: +'+String(o.phone).replace(/^\+/,''),10.5,C.ink);
    if(o.source)body('Fuente: '+o.source+' · '+(o.date||'20/12/2026'),9.5);
    else body('Tarifa sin fuente publicada disponible.',9.5);
    y+=14;
  }
  const feat=v=>v==='yes'?'Sí':v==='no'?'No':'Sin datos';
  ensure(240);heading('Lugares elegidos');
  place('Dónde comer',p.food,p.food?'Menú libre: '+feat(p.food.menu)+' · Bebida incluida: '+feat(p.food.drink)+' · Bebida libre: '+feat(p.food.drinkFree)+' · Descuento infantil: '+feat(p.food.discount):'');
  if(p.nights)place('Dónde dormir',p.stay,p.stay?'Pileta: '+feat(p.stay.pool)+' · Capacidad: '+(p.stay.capacity||'a consultar'):'');
  ensure(100);heading('Ruta y verificaciones');
  body(p.origin+' - '+p.destination+' - '+p.origin,12,C.ink);y+=6;
  body(p.km+' km ida y vuelta · '+p.cons+' L/100 km · '+(p.fuelName||'combustible')+' '+cash(p.fuel)+' / litro',11,C.ink);body(p.routeStatus||'Distancia y peajes a verificar.');if(p.fuelStatus)body(p.fuelStatus);y+=10;
  ensure(100);sub('Antes de reservar');
  body('Confirmá los precios, qué incluye el menú, tarifa de menores, capacidad, horarios, estadía mínima, peajes y disponibilidad directamente con los establecimientos. Escapate BA no gestiona reservas ni pagos.');
  y+=8;body('Datos públicos y aportes de usuarios. © OpenStreetMap contributors, cuando corresponda. Documento generado el '+p.generated+'.',9.5);
  // Page furniture and serialization. All stream contents are ASCII, including escaped WinAnsi.
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const refs=[];
  pages.forEach((list,i)=>{ops=list;rule(M,H-48,CW);text(M,H-40,'ESCAPATE BA · Plan personal, sin reservas ni pagos',8,false,C.muted);right(R,H-40,(i+1)+' / '+pages.length,8,true,C.muted);
    const pageID=objects.length+1,streamID=pageID+1;refs.push(pageID+' 0 R');
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+streamID+' 0 R >>');
    const stream=list.join('\n')+'\n';objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
  });
  objects[1]='<< /Type /Pages /Count '+refs.length+' /Kids ['+refs.join(' ')+'] >>';
  let out='%PDF-1.4\n',offsets=[0];objects.forEach((o,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
  const xref=out.length;out+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return new TextEncoder().encode(out);
}
function download(p){
  const blob=new Blob([build(p)],{type:'application/pdf'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  const dest=p.destination.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'');
  a.href=url;a.download='EscapateBA-'+dest+'-'+p.date+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
globalThis.EscapatePDF={build,download};
})();
