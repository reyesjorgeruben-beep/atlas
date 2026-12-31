const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], num=i=>String(i+1).padStart(2,'0')
const focusStyle=estilos.find(s=>s.id===new URLSearchParams(location.search).get('estilo'))
const groups=['Del canto a la orquesta','Del escenario a la calle','La banda eléctrica','Pistas de baile']
const pairs=[[0,1,'Voces a capela','¿Entran juntas o se persiguen?'],[2,3,'Melodía y bajo','¿Se encadenan dibujos o se equilibran dos frases?'],[6,7,'División desigual del pulso','¿Se turnan dos frases o camina el bajo sin parar?'],[9,11,'Caja en dos y cuatro','¿Se balancean las parejas de notas o se dobla un riff?'],[13,15,'Cuatro golpes por vuelta','¿Salta el bajo o se añade una capa de acordes?']]
const path=s=>'index.html?estilo='+s.id
function graph(s,solo=-1){
 let rows=s.tracks.map((t,r)=>{
 const points=[...t].flatMap((c,j)=>c==='.'?[]:[[6+180*j/t.length, r*28+24-(Number(c)||4)*2.3]])
 return '<g stroke="'+(solo===r?'var(--accent)':'currentColor')+'" opacity="'+(solo<0||solo===r?1:.22)+'"><path d="M5 '+(r*28+16)+'H189" opacity=".3"/><polyline fill="none" points="'+points.join(' ')+'"/>'+points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.1" stroke-width="3"/>').join('')+'</g>'
 })
 return '<svg viewBox="0 0 192 88" aria-hidden="true">'+rows.join('')+'<line x1="6" x2="6" y1="0" y2="88" stroke="var(--accent)" visibility="hidden"/></svg>'
}
const photo=s=>'<div class="photo" aria-hidden="true"><div style="background-position:'+s.i%4*100/3+'% '+Math.floor(s.i/4)*100/3+'%"></div></div>'
const head=s=>'<div class="split">'+photo(s)+'<header><small>'+num(s.i)+' / 16　 ·　'+s.date+'</small><h2>'+s.title+'</h2><b>'+s.keys.map(k=>k[0]).join(' · ')+'</b><p>'+s.idea+'</p></header></div>'
const details=s=>'<div class="details">'+s.keys.map(([term,text],r)=>'<button data-track="'+s.i+'" data-solo="'+r+'">'+graph(s,r)+'<strong>'+term+'</strong>'+text+'<em>▷ Aislar</em></button>').join('')+'</div>'
const play=s=>'<button class="play" data-track="'+s.i+'">▷　Escuchar '+s.title+'</button>'
const player=s=>'<div class="player">'+graph(s)+play(s)+'<div class="controls"><button data-reset="'+s.i+'" aria-label="Repetir desde el principio">↺</button><progress max="16" value="0" aria-label="Progreso"></progress><label>Vol. <input type="range" min="0" max="100" value="65" aria-label="Volumen"></label></div><aside>Ejercicio de oído · 16 s · Cuatro vueltas<br>Lee las tres pistas de arriba abajo. Cada punto indica un ataque. La altura representa el registro.</aside></div>'
const context=s=>'<div class="context"><small>Repertorio　 /　 '+s.place+'</small>'+s.works.map(([g,name],i)=>'<a href="'+(focusStyle?'':path(s))+'#obra'+i+'">'+g+' <i>'+name+'</i></a>').join('')+(!focusStyle?'<a class="go" href="'+path(s)+'">Explorar 2 obras <span>↗︎</span></a>':'')+'</div>'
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
const footer='<footer class="dark"><h3>Fuentes y créditos</h3><p>Selección editorial de tradiciones europeas y músicas populares de las Américas y el Caribe. Las fechas aproximan la consolidación de cada estilo. Las épocas se solapan y el espacio no mide años.</p><p>Imágenes ilustrativas generadas con IA y reencuadradas para este volumen. Diagramas y ejercicios originales de Atlas visual. Los sonidos sintéticos simplifican ritmo y textura. Las obras citadas se consultan en un catálogo externo y conservan sus derechos.</p>'+refs.map(([n,u])=>'<a href="https://'+u+'">'+n+' ↗︎</a>').join('')+'<a href="#top">Volver arriba ↑</a></footer>'
function home(){
 all('nav a[href*="#"]').forEach(a=>a.href=a.hash)
 $('main').innerHTML='<section class="cover"><div><small>Vol. 02　 /　 Atlas visual</small><h1>Música</h1><p>Dieciséis estilos.<br>Tres pistas para reconocer cada uno.</p><a class="go" href="#cronologia"><span>↓</span> Explorar el atlas</a></div><img src="cover.webp" alt="Trompetista de perfil sobre fondo bermellón"></section><section id="cronologia"><h2>Cronología</h2><p>De la liturgia europea a los clubes de Chicago. Periodos, tradiciones y géneros por orden aproximado de consolidación.</p>'+groups.map((g,j)=>'<h3>'+g+'</h3><div class="grid">'+estilos.slice(j*4,j*4+4).map(s=>'<a href="#'+s.id+'">'+graph(s)+'<strong>'+s.title+'</strong>'+s.date+'</a>').join('')+'</div>').join('')+'</section><div id="fichas">'+estilos.map(card).join('')+'<div class="axis"></div></div><section id="comparar"><h2>Comparar</h2>'+pairs.map(([a,b,label,q])=>'<div class="pair"><small>'+label+'</small><h3>'+q+'</h3><div>'+[estilos[a],estilos[b]].map(s=>'<div>'+graph(s)+play(s)+'<p>'+s.idea+'</p><a href="#'+s.id+'">Ver ficha ↑</a></div>').join('')+'</div></div>').join('')+'</section>'+footer
 guide()
}
function library(s){
 document.title=s.title+' · Fonoteca'
 $('main').innerHTML='<a class="back" href="index.html#'+s.id+'">← Volver a la ficha de '+s.title+'</a>'+head(s)+'<p class="definition">'+definitions[s.i]+'</p>'+details(s)+'<div class="bottom">'+player(s)+context(s)+'</div><section class="search"><h2>Fonoteca</h2><input type="search" aria-label="Buscar obra, artista o época" placeholder="Obra, artista o época"> <button>Borrar</button><p aria-live="polite"></p></section><div class="works">'+s.works.map(([group,name,artist,date],i)=>'<button id="obra'+i+'"><small>'+group+' · 1 obra</small><h3>'+name+' ↗︎</h3>'+artist+' · '+date+'</button>').join('')+'</div>'+footer
 const field=$('.search input'),dialog=$('dialog'),normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let results
 function filter(){
 results=[]
 all('.works button').forEach((b,i)=>{b.hidden=!normalize(s.works[i].join(' ')).includes(normalize(field.value));if(!b.hidden)results.push(i)})
 $('.search p').textContent=results.length+' de 2 obras'
 }
 field.oninput=filter
 $('.search button').onclick=()=>{field.value='';filter()}
 all('.context a').forEach(a=>a.onclick=()=>$('.search button').click())
 filter()
 function show(i){
 let [g,n,a,d,t]=s.works[i]
 dialog.innerHTML='<button autofocus>Cerrar ×</button><h3>'+n+'</h3>'+a+' · '+d+'<p>'+t+'</p><a href="https://music.apple.com/es/search?term='+encodeURIComponent(n+' '+a)+'" target="_blank" rel="noopener">Buscar en Apple Music ↗︎</a><hr>'
 dialog.querySelector('button').onclick=()=>dialog.close()
 if(results.length>1)for(let k of [-1,1]){
 let b=document.createElement('button');b.textContent=k<0?'← Anterior':'Siguiente →';b.onclick=()=>show(results[(results.indexOf(i)+k+results.length)%results.length]);dialog.append(b)}
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('button').focus()
 }
 all('.works button').forEach((b,i)=>b.onclick=()=>show(i))
}
function guide(){
 let box=$('#fichas'),axis=$('.axis'),branches=[]
 all('article').forEach((a,i)=>{
 for(let j=0;j<4;j++){
 let el=document.createElement('div')
 el.className='branch';el.style.top=[6,46,67,86][j]+'%'
 let y=10+(i*7+j*11)%34
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 260 90"><path pathLength="1" d="M0 45H32"/>'+[y,90-y].map(v=>'<path pathLength="1" d="M32 45 Q74 '+v+' 101 '+v+' T165 45 Q201 '+(90-v)+' 250 45"/>').join('')+'</svg>'
 a.append(el);branches.push(el)
 }})
 function update(){
 let h=Math.min(box.offsetHeight,Math.max(0,innerHeight*.78-box.getBoundingClientRect().top))
 axis.style.height=h+'px'
 for(let b of branches){let y=b.getBoundingClientRect().top+b.offsetHeight/2
 if(y>innerHeight)b.classList.remove('draw','past')
 if(y<=innerHeight*.78)b.classList.add('draw')
 if(y<0)b.classList.add('past')}
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update()
}
if(focusStyle)library(focusStyle);else home()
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
 let v=tone?Math.sin(phase)+(!s.i?[.05,.26,.45][r]:.22)*Math.sin(phase*2)+(r===2&&s.i===15||r===0&&s.i===12?.45*Math.sin(phase*1.5):0):c==='k'?1.7*Math.sin(2*Math.PI*(58*u+2*(1-Math.exp(-45*u)))):(Math.random()*2-1)*(c==='s'?1.7:.65)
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
 parent.querySelectorAll('line').forEach(l=>{l.setAttribute('visibility',active?'visible':'hidden');l.setAttribute('transform','translate('+pos%4*45+' 0)')})
 parent.querySelectorAll('progress').forEach(p=>p.value=pos)
 if(source)frame=requestAnimationFrame(paint)
}
function stop(clear=true){
 cancelAnimationFrame(frame)
 if(source){position=ctx.currentTime-started;source.onended=null;source.stop();source.disconnect();source=null}
 if(active){let el=active.querySelector('em')||active;el.textContent=clear?active.dataset.label:'▷ Continuar'}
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
 source=ctx.createBufferSource();source.buffer=render(estilos[+b.dataset.track],b.dataset.solo);source.connect(master)
 master.gain.value=volume;source.onended=()=>stop();started=ctx.currentTime-position;source.start(0,position)
 ;(b.querySelector('em')||b).textContent='Ⅱ　Pausa';paint()
}
all('[data-track]').forEach(b=>{b.dataset.label=(b.querySelector('em')||b).textContent;b.onclick=()=>toggle(b)})
all('[data-reset]').forEach(b=>b.onclick=()=>{stop();toggle(b.closest('.player').querySelector('.play'))})
all('[type=range]').forEach(b=>b.oninput=()=>{volume=b.value/100;if(master)master.gain.value=volume;all('[type=range]').forEach(r=>r.value=b.value)})
addEventListener('pagehide',()=>stop())
