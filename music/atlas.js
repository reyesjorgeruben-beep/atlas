const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], num=i=>String(i+1).padStart(2,'0')
const focusStyle=estilos.find(s=>s.id===new URLSearchParams(location.search).get('estilo'))
const groups=['Del canto a la orquesta','Del escenario a la calle','La banda eléctrica','Pistas de baile']
const pairs=[[0,1,'Voces a capela','¿Entran juntas o se persiguen?'],[2,3,'Melodía y bajo','¿Se encadenan dibujos o se equilibran dos frases?'],[6,7,'División desigual del pulso','¿Se turnan dos frases o camina el bajo sin parar?'],[9,11,'Caja en dos y cuatro','¿Se balancean las parejas de notas o se dobla un riff?'],[13,15,'Cuatro golpes por vuelta','¿Salta el bajo o se añade una capa de acordes?']]
const path=s=>'index.html?estilo='+s.id
// El índice de la pista coincide siempre con su fila y con el canal de render().
const names=[
 ['Voz 1','Voz 2','Voz 3'], ['Voz alta','Voz media','Voz grave'],
 ['Bajo','Melodía','Adorno'], ['Melodía','Arpegio','Bajo'],
 ['Arpegio','Melodía','Voz media'], ['Pulso','Palmas','Remate'],
 ['Bajo','Llamada','Respuesta'], ['Bajo','Plato','Acentos'],
 ['Surdo','Pulso fino','Anticipo'], ['Bajo','Caja','Piano'],
 ['Caja','Solista','Coro'], ['Guitarra','Bajo','Batería'],
 ['Guitarra','Bajo','Bombo'], ['Bombo','Bajo','Charles'],
 ['Bombo','Caja','Fraseo'], ['Bombo','Charles','Acordes']
]
// Registro o función tímbrica predominante. El mismo orden rige dibujo, texto y audio.
const orders=[
 [0,1,2],[0,1,2],[2,1,0],[0,1,2],[1,2,0],[0,1,2],
 [1,2,0],[1,2,0],[1,2,0],[2,1,0],[1,0,2],[0,2,1],
 [0,1,2],[2,1,0],[2,1,0],[1,2,0]
]
for(const s of estilos){
 const sort=values=>orders[s.i].map(i=>values[i])
 names[s.i]=sort(names[s.i])
 s.keys=sort(s.keys)
 s.tracks=sort(s.tracks)
}
function graph(s,solo=-1){
 let rows=s.tracks.map((t,r)=>{
 if(solo>=0&&solo!==r)return ''
 const points=[...t].flatMap((c,j)=>c==='.'?[]:[[6+180*j/t.length, r*28+24-(Number(c)||({k:2,s:5,x:7}[c]))*2.3]])
 const ink=solo<0?'currentColor':'var(--accent)'
 const y=r*28
 return '<g data-row="'+r+'" stroke="'+ink+'"><path d="M6 '+(y+16)+'H186" opacity=".24"/>'+
 (/[1-8]/.test(t)?'<polyline fill="none" points="'+points.join(' ')+'"/>':'')+
 points.map(([x,v])=>'<circle cx="'+x+'" cy="'+v+'" fill="'+ink+'" r="2.4"/>').join('')+
 '<line x1="6" x2="6" y1="'+y+'" y2="'+(y+28)+'" stroke="var(--accent)" stroke-width="1.5" visibility="hidden"/></g>'
 })
 let view=solo<0?'0 0 192 84':'0 '+(solo*28-3)+' 192 34'
 return '<svg viewBox="'+view+'" aria-hidden="true">'+rows.join('')+'</svg>'
}
const photo=s=>'<div class="photo" aria-hidden="true"><div style="background-position:'+s.i%4*100/3+'% '+Math.floor(s.i/4)*100/3+'%"></div></div>'
const head=s=>'<div class="split">'+photo(s)+'<header><small>'+num(s.i)+' / 16　 ·　'+s.date+'</small><h2>'+s.title+'</h2><b>'+s.keys.map(k=>k[0]).join(' · ')+'</b><p>'+s.idea+'</p></header></div>'
const details=s=>'<div class="reading"><small>Cómo leer el ejercicio</small>'+
 (s.i===0?'Las tres voces cantan las mismas notas a la vez. Por eso coinciden los dibujos. Aísla cada voz para comparar su timbre.':'De izquierda a derecha, de agudo a grave. En la mezcla, sigue el mismo orden de arriba abajo. En la percusión manda el timbre.')+
 '<aside>Lee de izquierda a derecha. Cada punto marca el inicio de una nota o un golpe. Los puntos alineados en vertical en la mezcla suenan a la vez. En las melodías, cuanto más alto está el punto, más aguda es la nota.</aside></div>'+
 '<div class="details">'+s.keys.map(([term,text],r)=>'<button data-track="'+s.i+'" data-solo="'+r+'"><small>'+num(r)+' · '+names[s.i][r]+'</small>'+graph(s,r)+'<strong>'+term+'</strong>'+text+'<em>▷ Aislar '+num(r)+'</em></button>').join('')+'</div>'
const play=s=>'<button class="play" data-track="'+s.i+'">▷　Escuchar '+s.title+'</button>'
const player=s=>'<div class="player"><small>Las tres pistas juntas</small><div class="mix"><div>'+names[s.i].map((n,r)=>'<div data-row="'+r+'">'+num(r)+' · '+n+'</div>').join('')+'</div>'+graph(s)+'</div><output>Ejercicio de oído · 16 s · Cuatro vueltas</output>'+play(s).replace('Escuchar '+s.title,'Escuchar mezcla')+'<div class="controls"><button data-reset="'+s.i+'" aria-label="Repetir desde el principio">↺</button><progress max="16" value="0" aria-label="Progreso"></progress><label>Vol. <input type="range" min="0" max="100" value="65" aria-label="Volumen"></label></div></div>'
function destinations([,title,artist]){
 const query=encodeURIComponent((title+' '+artist).replaceAll(' · ',' ').replace('Anónimo','gregoriano').replace('Tradición latina','gregoriano'))
 return {Spotify:'https://open.spotify.com/search/'+query,YouTube:'https://www.youtube.com/results?search_query='+query}
}
function platforms(work){
 return '<div class="platforms">'+Object.entries(destinations(work)).map(([service,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+service+' ↗︎</a>').join('')+'</div>'
}
function sleeve(s,i){
 if(i===2)return '<i class="art extra" aria-hidden="true" style="background-position:'+s.i%4*100/3+'% '+Math.floor(s.i/4)*100/3+'%"></i>'
 const tile=s.i*2+i
 return '<i class="art" aria-hidden="true" style="background-position:'+tile%8*100/7+'% '+Math.floor(tile/8)*100/3+'%"></i>'
}
// Cada ambiente corresponde al contexto histórico de la ficha.
const rooms={
 gregoriano:0, renacimiento:1, barroco:2, clasicismo:2, romanticismo:3,
 flamenco:3, blues:4, jazz:4, samba:4, 'rock-roll':5, soul:5, rock:6,
 reggae:6, disco:6, 'hip-hop':7, house:7
}
let service='Spotify'
try{if(localStorage.getItem('atlas.music.platform')==='YouTube')service='YouTube'}catch{}
function context(s){
 const items=s.works.map((work,i)=>{
  const [,title,artist]=work
  return '<a class="record" data-style="'+s.i+'" data-work="'+i+'" href="'+destinations(work)[service]+'" target="_blank" rel="noopener noreferrer">'+sleeve(s,i)+'<bdi>'+title+'</bdi><sub>'+artist+'</sub></a>'
 }).join('')
 return '<div class="context"><small>Repertorio · '+s.place+'</small><div class="services" role="group" aria-label="Plataforma de búsqueda">'+['Spotify','YouTube'].map(n=>'<button aria-pressed="'+(service===n)+'">'+n+'</button>').join('')+'</div><div class="wall room'+rooms[s.id]+' layout'+(s.i%4)+(s.works.length===3?' trio':'')+'">'+items+'</div>'+(!focusStyle?'<a class="go" href="'+path(s)+'">Explorar '+s.works.length+' obras <span>↗︎</span></a>':'')+'</div>'
}
function setPlatform(name){
 service=name
 try{localStorage.setItem('atlas.music.platform',name)}catch{}
 all('.services button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===service)))
 all('.record').forEach(a=>{
 const w=estilos[a.dataset.style].works[a.dataset.work]
 a.href=destinations(w)[service]
 a.setAttribute('aria-label','Buscar '+w[1]+' de '+w[2]+' en '+service+' (nueva pestaña)')
 })
}
function card(s){
 return '<article id="'+s.id+'" class="'+(s.i%2?'dark':'')+'">'+head(s)+details(s)+'<div class="bottom">'+player(s)+context(s)+'</div></article>'
}
const refs=[
['University of North Georgia · Understanding Music','oer.galileo.usg.edu/arts-textbooks/1/'],
['UNESCO · Flamenco','ich.unesco.org/en/lists?RL=00363'],
['UNESCO · Reggae','ich.unesco.org/es/RL/el-reggae-de-jamaica-01398'],
['UNESCO · Samba de roda de Bahía','ich.unesco.org/es/RL/la-samba-de-roda-de-reconcavo-de-bahia-00101'],
['Smithsonian · R&B y rock and roll','music.si.edu/story/rb-trivia-rhythm-and-blues-or-rock-and-roll'],
['Library of Congress · Hip hop','blogs.loc.gov/loc/2021/01/citizen-dj-noah-webster-and-the-value-of-copyright/'],
['Choose Chicago · House','www.choosechicago.com/blog/nightlife/your-guide-to-chicago-house-music-history-venues-events-and-more/'],
['Musicmap · Géneros populares','musicmap.info/']]
const footer='<footer class="dark"><h3>Fuentes y créditos</h3><p>Selección editorial de tradiciones europeas y músicas populares de las Américas y el Caribe. Las fechas aproximan la consolidación de cada estilo. Las épocas se solapan y el espacio no mide años.</p><p>Fotografías simuladas, paredes ilustradas y miniaturas creadas con IA para el atlas. Los ambientes evocan cada época de forma libre. Las miniaturas son interpretaciones visuales de las obras, no portadas originales. Diagramas y ejercicios originales de Atlas visual. Los sonidos sintéticos simplifican ritmo y textura. Las obras citadas se buscan por título y autor o intérprete en Spotify y YouTube y conservan sus derechos.</p>'+refs.map(([n,u])=>'<a href="https://'+u+'">'+n+' ↗︎</a>').join('')+'<a href="#top">Volver arriba ↑</a></footer>'
function home(){
 all('nav a[href*="#"]').forEach(a=>a.href=a.hash)
 $('main').innerHTML='<section class="cover"><div><small>Vol. 02　 /　 Atlas visual</small><h1>Música</h1><p>Dieciséis estilos.<br>Tres pistas para reconocer cada uno.</p><a class="go" href="#cronologia"><span>↓</span> Explorar el atlas</a></div><img src="cover.webp" alt="Trompetista de perfil sobre fondo bermellón"></section><section id="cronologia"><h2>Cronología</h2><p>De la liturgia europea a los clubes de Chicago. Periodos, tradiciones y géneros por orden aproximado de consolidación.</p>'+groups.map((g,j)=>'<h3>'+g+'</h3><div class="grid">'+estilos.slice(j*4,j*4+4).map(s=>'<a href="#'+s.id+'">'+graph(s)+'<strong>'+s.title+'</strong>'+s.date+'</a>').join('')+'</div>').join('')+'</section><div id="fichas">'+estilos.map(card).join('')+'</div><section id="comparar"><h2>Comparar</h2>'+pairs.map(([a,b,label,q])=>'<div class="pair"><small>'+label+'</small><h3>'+q+'</h3><div>'+[estilos[a],estilos[b]].map(s=>'<div>'+graph(s)+play(s)+'<p>'+s.idea+'</p><a href="#'+s.id+'">Ver ficha ↑</a></div>').join('')+'</div></div>').join('')+'</section>'+footer

}
function library(s){
 document.title=s.title+' · Fonoteca'
 $('main').innerHTML='<a class="back" href="index.html#'+s.id+'">← Volver a la ficha de '+s.title+'</a>'+head(s)+'<p class="definition">'+definitions[s.i]+'</p>'+details(s)+'<div class="bottom">'+player(s)+context(s)+'</div><section class="search"><h2>Fonoteca</h2><input type="search" aria-label="Buscar obra, artista o época" placeholder="Obra, artista o época"> <button>Borrar</button><p aria-live="polite"></p></section><div class="works">'+s.works.map(([group,name,artist,date],i)=>'<button id="obra'+i+'">'+sleeve(s,i)+'<small>'+group+'</small><bdi>'+name+'</bdi><sub>'+artist+' · '+date+'</sub></button>').join('')+'</div>'+footer
 const field=$('.search input'),dialog=$('dialog'),normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let results
 function filter(){
 results=[]
 all('.works button').forEach((b,i)=>{b.hidden=!normalize(s.works[i].join(' ')).includes(normalize(field.value));if(!b.hidden)results.push(i)})
 $('.search p').textContent=results.length+' de '+s.works.length+' obras'
 }
 field.oninput=filter
 $('.search button').onclick=()=>{field.value='';filter()}

 filter()
 function show(i){
 let [g,n,a,d,t]=s.works[i]
 dialog.innerHTML='<button autofocus>Cerrar ×</button><h3>'+n+'</h3>'+a+' · '+d+'<p>'+t+'</p>Buscar esta obra en'+platforms(s.works[i])+'<hr>'
 dialog.querySelector('button').onclick=()=>dialog.close()
 if(results.length>1)for(let k of [-1,1]){
 let b=document.createElement('button');b.textContent=k<0?'← Anterior':'Siguiente →';b.onclick=()=>show(results[(results.indexOf(i)+k+results.length)%results.length]);dialog.append(b)}
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('button').focus()
 }
 all('.works button').forEach((b,i)=>b.onclick=()=>show(i))
}
if(focusStyle)library(focusStyle);else home()
all('.services button').forEach(b=>b.onclick=()=>setPlatform(b.textContent))
setPlatform(service)
addEventListener('pageshow',()=>{try{setPlatform(localStorage.getItem('atlas.music.platform')==='YouTube'?'YouTube':'Spotify')}catch{}})
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
// Ejercicios de percepción. El mismo patrón alimenta el dibujo y el audio.
let ctx,master,source,active,started,position=0,frame,volume=.65
function render(s,solo){
 const rate=24000,buf=ctx.createBuffer(1,16*rate,rate),out=buf.getChannelData(0)
 s.tracks.forEach((t,r)=>{
 if(solo!==undefined&&r!==+solo)return
 const dt=4/t.length
 for(let loop=0;loop<4;loop++)[...t].forEach((c,j)=>{
 if(c==='.')return
 let start=Math.round((4*loop+j*dt)*rate),tone=Number(c),f=130.81*Math.pow(2,[0,0,2,4,5,7,9,11,12][tone]/12)
 let next=t.slice(j+1).search(/[^.]/),duration=tone?(s.i<5?dt*(next<0?t.length-j:next+1)*.92:.15):c==='k'?.32:.12
 if(!s.i&&[6,16,18].includes(j))duration*=.6
 for(let n=0;n<duration*rate;n++){
 let u=n/rate,x=u/duration,phase=2*Math.PI*f*u
 let v=tone?Math.sin(phase)+(!s.i?[.05,.26,.45][r]:.22)*Math.sin(phase*2)+(names[s.i][r]==='Acordes'||s.id==='reggae'&&r===0?.45*Math.sin(phase*1.5):0):c==='k'?1.7*Math.sin(2*Math.PI*(58*u+2*(1-Math.exp(-45*u)))):(Math.random()*2-1)*(c==='s'?1.7:.65)
 let env=Math.min(1,u*(tone?130:1800))*Math.min(1,(1-x)*15)*Math.exp(-x*(tone?s.i<2?.35:2:c==='x'?10:5))
 out[start+n]+=.22*v*env
 }
 })
 })
 let peak=0
 for(const val of out)peak=Math.max(peak,Math.abs(val))
 if(peak)for(let i=0;i<out.length;i++)out[i]*=.68/peak
 return buf
}
function paint(){
 let pos=source?ctx.currentTime-started:position
 let parent=active?.closest('article,.pair>div>div')||$('main')
 const solo=active.dataset.solo
 parent.querySelectorAll('line').forEach(l=>{l.setAttribute('visibility',solo===undefined||l.parentNode.dataset.row===solo?'visible':'hidden');l.setAttribute('transform','translate('+pos%4*45+' 0)')})
 parent.querySelectorAll('progress').forEach(p=>p.value=pos)
 if(source)frame=requestAnimationFrame(paint)
}
function focusMix(button,solo){
 const scope=button.closest('article,.pair>div>div')||$('main')
 scope.querySelectorAll('.mix [data-row]').forEach(row=>{
   row.classList.toggle('muted',solo!==undefined&&row.dataset.row!==solo)
   row.classList.toggle('heard',row.dataset.row===solo)
 })
}
function stop(clear=true){
 cancelAnimationFrame(frame)
 if(source){position=ctx.currentTime-started;source.onended=null;source.stop();source.disconnect();source=null}
 if(active){
 if(clear)focusMix(active)
 active.removeAttribute('data-current')
 const status=(active.closest('article,.pair>div>div')||$('main')).querySelector('output')
 if(status)status.textContent=clear?'Ejercicio de oído · 16 s · Cuatro vueltas':'En pausa · '+active.dataset.sound
 let el=active.querySelector('em')||active;el.textContent=clear?active.dataset.label:'▷ Continuar'}
 if(clear){
 position=0;active=null;all('line').forEach(l=>l.setAttribute('visibility','hidden'));all('progress').forEach(p=>p.value=0)
 }
}
function toggle(b){
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)}
 ctx.resume()
 if(active===b&&source){stop(false);return}
 if(active!==b)stop()
 active=b
 b.dataset.current='true'
 const {track,solo}=b.dataset
 focusMix(b,solo)
 b.dataset.sound=solo===undefined?'Mezcla completa':'Solo '+num(+solo)+' · '+names[track][solo]
 const status=(b.closest('article,.pair>div>div')||$('main')).querySelector('output')
 if(status)status.textContent='Suena · '+b.dataset.sound
 source=ctx.createBufferSource();source.buffer=render(estilos[+b.dataset.track],b.dataset.solo);source.connect(master)
 master.gain.value=volume;source.onended=()=>stop();started=ctx.currentTime-position;source.start(0,position)
 ;(b.querySelector('em')||b).textContent='Ⅱ　Pausa';paint()
}
all('[data-track]').forEach(b=>{b.dataset.label=(b.querySelector('em')||b).textContent;b.onclick=()=>toggle(b)})
all('[data-reset]').forEach(b=>b.onclick=()=>{const target=active?.dataset.track===b.dataset.reset?active:b.closest('.player').querySelector('.play');stop();toggle(target)})
all('[type=range]').forEach(b=>b.oninput=()=>{volume=b.value/100;if(master)master.gain.value=volume;all('[type=range]').forEach(r=>r.value=b.value)})
addEventListener('pagehide',()=>stop())
