/* Nährwert-Berechnung (Zutaten-Datenbank) */
const NW={db:null,
 norm(s){return String(s||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/\s+/g,' ').trim().replace(/^bio[- ]?/,'')},
 unit(u){u=String(u||'').toLowerCase().trim().replace(/\.$/,'');const M={'':'stueck','stück':'stueck','stueck':'stueck','stk':'stueck','stücke':'stueck','el':'el','tl':'tl','prise':'prise','prisen':'prise','msp':'msp','pck':'pck','päckchen':'pck','paeckchen':'pck','packung':'pck','pck.':'pck','bund':'bund','zehe':'zehe','zehen':'zehe','knolle':'knolle','zweig':'zweig','zweige':'zweig','stiel':'stiel','stiele':'stiel','blatt':'blatt','blätter':'blatt','scheibe':'scheibe','scheiben':'scheibe','würfel':'wuerfel','wuerfel':'wuerfel','dose':'dose','dosen':'dose','handvoll':'handvoll','stange':'stange','stangen':'stange','cm':'cm','becher':'becher'};return M[u]||u},
 find(name,r){const k=NW.norm(name);if(!k)return null;for(const it of NW.db.items){if(!it._re)it._re=new RegExp(it.m);if(it._re.test(k)){if(r&&it.brot&&NW.isBrot(r)){const b=NW.db.items.find(x=>x.id===it.brot);if(b)return b}return it}}return null},
 isBrot(r){return r.unterkategorie==='Brot und Brötchen'||['laugenbroetchen','kartoffelbroetchen','pizza-thunfisch-suesskartoffel'].includes(r.id)},
 /* Gramm einer Zutatenzeile; null = nicht umrechenbar */
 grams(z,it){const m=z.menge,u=NW.unit(z.einheit);if(!(m>0))return null;
  if(u==='g')return m;if(u==='kg')return m*1000;
  if(u==='ml')return m*(it.ml||1);if(u==='l')return m*1000*(it.ml||1);
  const w=it.u&&it.u[u];if(w!=null)return m*w;return null},
 /* Rezept: Summe + Abdeckung */
 recipe(r){const T={kcal:0,p:0,kh:0,f:0},miss=[],used=[];let n=0,ok=0;
  for(let z of r.zutaten){const nm=z.suchname||z.name;if(!(z.menge>0))continue;
   if(z.gruppe&&/^(zusätzlich für|für) .*fond/i.test(z.gruppe)&&false)continue;
   n++;if(!z.einheit){const m=String(z.name||'').match(/^(stiele?|zweige?|tropfen|fl|fl\\.|bund|staengel|stängel|handvoll|glas|dose|zehen?|scheiben?|stangen?|blaetter|blätter)\b/i);if(m)z=Object.assign({},z,{einheit:m[1]})}const it=NW.find(nm,r);if(!it){miss.push({z:z.text||nm,why:'keine Zutat in der Datenbank'});continue}
   if(it.kcal==null){miss.push({z:z.text||nm,why:'Werte fehlen'});continue}
   const g=NW.grams(z,it);if(g==null){miss.push({z:z.text||nm,why:'Einheit „'+(z.einheit||'Stück')+'“ ohne Gramm-Angabe bei '+it.name});continue}
   ok++;const f=g/100;T.kcal+=it.kcal*f;T.p+=it.p*f;T.kh+=it.kh*f;T.f+=it.f*f;used.push({z:z.text||nm,it:it.name,g:Math.round(g*10)/10})}
  const nwv=r.naehrwerte||{};let por=null;const a=String(nwv.anzahl||'').replace(',','.').match(/\d+(\.\d+)?/);if(a)por=parseFloat(a[0]);
  const bez=String(nwv.bezug||'');
  return {T,n,ok,miss,used,por,bez,cover:n?ok/n:1,per:por?{kcal:T.kcal/por,p:T.p/por,kh:T.kh/por,f:T.f/por}:null}}
};
if(typeof module!=='undefined')module.exports=NW;
