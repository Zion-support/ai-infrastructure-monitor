'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const script=read('planner.js');
const contracts={
  "en": {
    "note": "Fictional boundary check: average 50%, deviation 5 percentage points. A reading of 60% gives Z = 2 (no upward flag); 65% gives Z = 3 (watch). At 65.01% the exact score is 3.002, so the large-spike message applies even though the score rounds to 3 on screen. The category uses the unrounded value: above 3 is a large spike, above 2 through 3 means watch. At 30% the score is −4 with no upward flag; this does not establish normal service. Compare comparable periods, response times and impact before deciding.",
    "label": "Review the separate incident timeline example",
    "limit": "Use the separate guide to put events in order; it does not import these readings, monitor systems, send alerts or authorize changes.",
    "href": "https://ziontechgroup.com/zion-app-network/brief/en/incident-timeline-builder.html#task-example",
    "lang": "en"
  },
  "pt": {
    "note": "Teste fictício dos limites: média de 50%, desvio de 5 pontos percentuais. Uma leitura de 60% dá Z = 2 (sem alerta de alta); 65% dá Z = 3 (acompanhar). Com 65,01%, o escore exato é 3,002, então vale a mensagem de pico acentuado mesmo que a tela arredonde o escore para 3. A categoria usa o valor sem arredondamento: acima de 3 é pico acentuado; acima de 2 até 3, acompanhar. Com 30%, o escore é −4, sem alerta de alta; isso não comprova serviço normal. Compare períodos equivalentes, tempos de resposta e impacto antes de decidir.",
    "label": "Veja o exemplo separado de cronologia do incidente",
    "limit": "Use o guia separado para ordenar os eventos; ele não importa estas leituras, monitora sistemas, envia alertas nem autoriza alterações.",
    "href": "https://ziontechgroup.com/zion-app-network/brief/pt/incident-timeline-builder.html#task-example",
    "lang": "pt-BR"
  },
  "es": {
    "note": "Prueba ficticia de los límites: media del 50 %, desviación de 5 puntos porcentuales. Una lectura del 60 % da Z = 2 (sin alerta de subida); 65 % da Z = 3 (observar). Con 65,01 %, la puntuación exacta es 3,002, por lo que corresponde el mensaje de pico pronunciado aunque la pantalla redondee a 3. La categoría usa el valor sin redondear: más de 3 es un pico pronunciado; más de 2 hasta 3, observar. Con 30 %, la puntuación es −4, sin alerta de subida; no demuestra un servicio normal. Compara periodos equivalentes, tiempos de respuesta e impacto antes de decidir.",
    "label": "Consulta el ejemplo independiente de cronología del incidente",
    "limit": "Usa la guía independiente para ordenar los eventos; no importa estas lecturas, monitoriza sistemas, envía alertas ni autoriza cambios.",
    "href": "https://ziontechgroup.com/zion-app-network/brief/es/incident-timeline-builder.html#task-example",
    "lang": "es"
  },
  "fr": {
    "note": "Essai fictif des seuils : moyenne de 50 %, écart type de 5 points de pourcentage. Une mesure de 60 % donne Z = 2 (aucune alerte de hausse) ; 65 % donne Z = 3 (surveiller). À 65,01 %, le score exact est 3,002 : le message de pic important s’applique même si l’écran arrondit à 3. La catégorie utilise la valeur non arrondie : au-dessus de 3, pic important ; au-dessus de 2 jusqu’à 3, surveiller. À 30 %, le score est −4 sans alerte de hausse ; cela ne prouve pas un service normal. Comparez des périodes équivalentes, les temps de réponse et les effets avant de décider.",
    "label": "Consulter l’exemple distinct de chronologie de l’incident",
    "limit": "Utilisez le guide distinct pour ordonner les événements ; il n’importe pas ces mesures, ne surveille pas les systèmes, n’envoie pas d’alertes et n’autorise aucune modification.",
    "href": "https://ziontechgroup.com/zion-app-network/brief/fr/incident-timeline-builder.html#task-example",
    "lang": "fr"
  },
  "de": {
    "note": "Fiktive Schwellenprüfung: Mittelwert 50 %, Standardabweichung 5 Prozentpunkte. Bei 60 % ergibt sich Z = 2 (kein auffälliger Anstieg); bei 65 % Z = 3 (beobachten). Bei 65,01 % beträgt der genaue Wert 3,002; daher erscheint die Meldung für einen starken Anstieg, obwohl die Anzeige auf 3 rundet. Die Kategorie nutzt den ungerundeten Wert: über 3 bedeutet starker Anstieg, über 2 bis 3 beobachten. Bei 30 % beträgt der Wert −4 ohne auffälligen Anstieg; das belegt keinen normalen Betrieb. Vergleichen Sie vergleichbare Zeiträume, Antwortzeiten und Auswirkungen vor einer Entscheidung.",
    "label": "Das separate Beispiel zum Störungsverlauf ansehen",
    "limit": "Nutzen Sie den separaten Leitfaden zur zeitlichen Einordnung; er übernimmt keine Messwerte, überwacht keine Systeme, sendet keine Alarme und genehmigt keine Änderungen.",
    "href": "https://ziontechgroup.com/zion-app-network/brief/de/incident-timeline-builder.html#task-example",
    "lang": "de"
  }
};
function staticCheck(html,v){
 const note='<p id="cpu-boundary-note">'+v.note+'</p>';
 const link='<a id="timeline-example-link" href="'+v.href+'" lang="'+v.lang+'" hreflang="'+v.lang+'" aria-describedby="timeline-example-note">'+v.label+'</a>';
 assert.ok(html.includes(note));assert.ok(html.includes(link));assert.ok(html.includes('<p id="timeline-example-note">'+v.limit+'</p>'));
 assert.equal((html.match(/(?:^|\s)id="timeline-example-link"/g)||[]).length,1);
 assert.equal((html.match(/<a /g)||[]).length,17);assert.ok(html.includes('<html lang="'+v.lang+'">'));
 assert.ok(read('README.md').includes(v.href));assert.equal(new URL(v.href).search,'');
}
function fixture(html,lang){
 const element=()=>({textContent:'',children:[],fn:{},attrs:{},
  replaceChildren(...children){this.children=children;},addEventListener(e,f){this.fn[e]=f;},
  setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},focus(){this.focused=true;}
 });
 const data=JSON.parse(html.match(/data-text="([^"]+)"/)[1].replaceAll('&quot;','"').replaceAll('&amp;','&'));
 const fields=[45,92,8].map(n=>Object.assign(element(),{value:String(n),defaultValue:String(n),validity:{valid:true}}));
 const result=element(),warning=element(),demo=element();
 const form=Object.assign(element(),{dataset:{tool:'cpu',text:JSON.stringify(data)},hidden:true,querySelectorAll:()=>fields,
 querySelector:s=>({'#result':result,'.error':warning,'#demo':demo}[s])});
 vm.runInNewContext(script,{Intl,document:{documentElement:{lang},querySelector:()=>form,createElement:element},setTimeout:f=>f()});
 const snapshot=()=>result.children.map(x=>x.textContent);
 return {data,fields,result,warning,form,demo,snapshot,run(values){fields.forEach((f,i)=>{f.value=String(values[i]);f.validity.valid=true;});form.fn.input();return snapshot();}};
}
for(const [code,v] of Object.entries(contracts)){
 test(code+' exact localized guide, score rounding, direction, defaults and privacy',()=>{
  const html=read((code==='en'?'':code+'/')+'index.html');
  staticCheck(html,v);
  assert.throws(()=>staticCheck(html.replace(v.href,'https://ziontechgroup.com/'),v));
  assert.throws(()=>staticCheck(html.replace('id="timeline-example-link"','data-id="timeline-example-link"'),v));
  assert.throws(()=>staticCheck(html.replace(v.note,'Automatic incident diagnosis'),v));
  assert.doesNotMatch(script,/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML)\b/);
  assert.doesNotMatch(read('README.md'),/Metric\/log\/trace ingestion|Unsupervised anomaly detection|Slack\/Teams\/PagerDuty routing/);
  const f=fixture(html,v.lang),n=x=>new Intl.NumberFormat(v.lang,{maximumFractionDigits:2}).format(x),d=f.data;
  assert.equal(f.form.hidden,false);
  const expected=(z,m)=>[d.label,n(z),d.messages[m]];
  assert.deepEqual(f.snapshot(),expected(5.875,2));
  for(const [values,out] of [[[50,60,5],[2,0]],[[50,60.01,5],[2.002,1]],[[50,65,5],[3,1]],[[50,65.01,5],[3.002,2]],[[50,30,5],[-4,0]],[[50,50,5],[0,0]],[[0,100,0.001],[100000,2]],[[100,0,0.001],[-100000,0]]])assert.deepEqual(f.run(values),expected(...out));
  f.fields[2].validity.valid=false;f.form.fn.input();assert.equal(f.result.children.length,0);assert.equal(f.fields[2].attrs['aria-invalid'],'true');
  assert.equal(f.warning.textContent,d.error);f.fields[2].validity.valid=true;f.demo.fn.click();
  assert.deepEqual(f.snapshot(),expected(5.875,2));assert.equal(f.result.focused,true);
 });
}
