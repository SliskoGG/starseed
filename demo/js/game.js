'use strict';
const $=s=>document.querySelector(s);
const app=$('#app'), scr=$('#screen'), over=$('#over'), back=$('#scenery'), field=$('#battle');
const path={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5', shrink:'M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5',
 menu:'M4 6h16M4 12h16M4 18h11',close:'M5 5l14 14M5 19 19 5',
 hp:'M12 2l9 4v5q-1 7-9 11-8-4-9-11V6z M12 6v11',fuel:'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12z M8 14q0 3 3 4',
 crew:'M5 21v-2a6 5 0 0 1 12 0v2M15 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0M18 4q5 3 0 6m0 4q4 1 3 6',
 parts:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M8 5l9 5',
 morale:'M3 12l9-6 9 6M3 18l9-6 9 6',trust:'M12 21L4 13C-3 6 7 0 12 7c5-7 15-1 8 6z',
 attack:'M3 19l9-16 9 16-9-5zM12 17v5',armor:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 reactor:'M13 2L4 14h7l-1 8L20 9h-8z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 battle:'M3 3l4 1 12 13-2 2L4 7zM14 20l6-6m-3 4 4 3M14 8l4-4 3-1-1 4-4 4M4 14l6 6m-3-3-4 4',
 rescue:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 trade:'M3 9l2-5h14l2 5q-2 5-6 1-3 4-6 0-4 4-6-1zM5 12v8h14v-8M9 20v-5h6v5',
 relic:'M12 1l7 11-7 11-7-11zM12 6v12M2 7v10M22 7v10',
 salvage:'M3 19L8 9l4 7 3-14 6 17zM4 21h16',
 boss:'M2 5l6 5 4-8 4 8 6-5-4 13H6zM7 21h10M12 11v3',
 map:'M4 20L2 6l7-3 6 3 7-3-1 14-6 3-6-3zM9 3v14m6-11v14',
 log:'M4 4h14a2 2 0 0 1 2 2v15H6a2 2 0 0 1-2-2zM4 19q0-2 2-2h14M8 8h8M8 12h5',
 ship:'M12 2L2 20l10-5 10 5zM12 2v13M9 18l3 4 3-4',
 check:'M4 12l5 5L20 6',save:'M4 3h13l4 4v14H4zM8 3v7h8V3M8 21v-7h8v7',
 play:'M6 3v18l14-9z',plus:'M12 4v16M4 12h16',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 12v5m0-10v1'
};
const I=k=>'<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+path[k]+'"/></svg>';
const seal='<svg viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="1.35"><circle cx="26" cy="26" r="18"/><ellipse cx="26" cy="26" rx="25" ry="8" transform="rotate(-34 26 26)"/><path d="M26 2v48M14 26h24M26 13l3 10 8 3-8 2-3 11-3-11-8-2 8-3z" fill="currentColor"/><circle cx="38" cy="12.5" r="2" fill="currentColor"/></svg>';
const titleArt='<svg viewBox="0 0 765 83" class="wordmark" fill="currentColor" role="img" aria-label="Starseed"><defs><path id="letterS" d="M82 2H21Q2 2 2 20v9q0 15 17 16l46 4q7 1 7 8v3q0 9-11 9H3v12h61q21 0 21-20v-9q0-15-18-16l-44-4q-8-1-8-8v-2q0-8 10-8h57Z"/><path id="letterE" d="M2 2h76v12H2zm0 33h67v12H15v22h63v12H2z"/></defs><use href="#letterS"/><path d="M99 2h84v12h-35v67h-14V14H99zM173 81 216 2h13l44 79h-16l-35-64-34 64z"/><path fill="#ffa462" d="m222 39 3.5 13 12 3-12 3-3.5 13-3.5-13-12-3 12-3z"/><path d="M286 2h59q23 0 23 22v7q0 18-19 21l24 29h-18l-24-29h-31v29h-14V40h57q11 0 11-10v-6q0-10-11-10h-57z"/><use href="#letterS" x="389"/><use href="#letterE" x="492"/><use href="#letterE" x="587"/><path d="M684 2h38q41 0 41 38v4q0 37-41 37h-38V35h14v34h23q28 0 28-26v-3q0-26-28-26h-37z"/></svg>';
const clip=(v,a,b)=>Math.min(b,Math.max(a,v)),pad=n=>('0'+n).slice(-2),img=(s,i)=>'assets/img/'+s+(i??'')+'.webp';
const pocket=matchMedia('(max-width:980px)').matches;
const poster=img(pocket?'small/cover':'cover');
const thumb=(kind,i)=>img((pocket?'small/':'')+kind,i);
function read(k,def){try{return JSON.parse(localStorage.getItem('starseed5.'+k))??def}catch{return def}}
let saving=true;
function write(k,val){try{localStorage.setItem('starseed5.'+k,JSON.stringify(val))}catch{if(saving){saving=false;notify('Čuvanje nije dostupno u ovom pregledniku.')}}}
let meta=read('profile',{runs:0,best:0,endings:[],lore:[],wins:0}),prefs=read('settings',{sound:true,motion:true,easy:true}),
g=read('run',null),battle=null,selectShip=0,started=false,routeTimer,noticeTimer,closer=null,menuIndex=0;
const chapter=()=>zones[g.ch], vessel=()=>ships[g.ship], bg=()=>img('zone',g.ch);
// Progress from the first edition remains in slot 0. Other slots have their own routes.
const runKey=i=>i?'run'+i:'run';
let slot=clip(read('slot',0),0,2), runs=[g,read('run1',null),read('run2',null)], puzzle=null, simulator=null,initialTech='flux';
meta={runs:0,best:0,endings:[],lore:[],wins:0,records:{},scans:0,finished:0,...meta};
prefs={music:.72,fx:.82,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,...prefs};
const tech={
 flux:{name:'Hladni start',info:'Počni svaku bitku s još 2 energije.',icon:'reactor',rank:0},
 swarm:{name:'Roj',info:'Izviđači nanose 30% više štete.',icon:'attack',rank:0},
 ward:{name:'Posljednji štit',info:'Prvi pad ispod 40% trupa uključuje štit na 7 sekundi.',icon:'hp',rank:1},
 salvo:{name:'Udarni talas',info:'Impuls nanosi 55% više štete.',icon:'pulse',rank:2},
 echo:{name:'Odjek',info:'Vrijeme obnove moći kraće je za 25%.',icon:'clock',rank:3},
 heart:{name:'Živo jezgro',info:'Svaka uništena jedinica vraća 2 boda trupa.',icon:'trust',rank:4}
};
Object.assign(path,{
 radio:'M12 13v8M8 21h8M12 8a2 2 0 1 0 0 4 2 2 0 1 0 0-4M8 5q-5 5 0 10M16 5q5 5 0 10M5 2Q-2 10 5 18M19 2q7 8 0 16',
 pulse:'M2 12h5l3-9 4 18 3-9h5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 talk:'M5 17l-1 5 6-4h7q4 0 4-4V7q0-4-4-4H7Q3 3 3 7v7q0 2 2 3zM7 10h1m3 0h1m3 0h1',
 module:'M5 5h14v14H5zM9 9h6v6H9zM8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3',
 sim:'M12 1v6m0 10v6M1 12h6m10 0h6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 11v2',
 settings:'M3 6h4m4 0h10M7 4h4v4H7zM3 12h10m4 0h4m-8-2h4v4h-4zM3 18h3m4 0h11M6 16h4v4H6z'
});
const bosses=[
 ['Carina','Carinik označava red i uzima dvije jedinice energije. Upotrijebi Štit ili pogodi crveni odašiljač Impulsom.'],
 ['Korijenje','Čuvar zaustavlja jedinice u dva reda. Aktiviraj Štit ili pozovi Peruna tokom odbrojavanja.'],
 ['Ledeni pečat','Arhivar zamrzava jednu vrstu jedinica. Rasporedi drugu vrstu dok skenira tvoju flotu.'],
 ['Živo ogledalo','Narcissus kopira tvoje jedinice. Gađaj ogledala Impulsom ili pošalji jedinice koje mogu nadjačati kopije.']
];
const hms=sec=>pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60));
const roll=()=>Math.floor(Math.random()*2147483646)+1;
function restoreBase(x){
 if(!x)return null;
 x.upgrades??=[];x.scans??=[];x.mira??=[];x.history??=[];x.sent??=0;x.duration??=0;
 x.plan??='flux';x.seed??=roll();return x
}
runs.forEach(restoreBase);g=runs[slot];
const save=()=>{runs[slot]=g;write('slot',slot);write(runKey(slot),g);write('profile',meta);write('settings',prefs)};
const tuning=()=>{
 sound.levels?.(+prefs.music,+prefs.fx);document.body.classList.toggle('calm',!prefs.motion);
};
const statusBadge=(k,value)=>'<div class="meter"><span>'+k+'</span><strong>'+value+'</strong></div>';
function seedRand(v){return ()=>((v=(Math.imul(1664525,v)+1013904223)>>>0)/4294967296)}
function shuffle(arr,seed){let a=arr.slice(),rand=seedRand(seed);for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function slotMenu(){
 sheet('Sačuvani pohodi','<p>Ovdje možeš čuvati tri pohoda. Dijele otključane brodove, module i arhivu na ovom uređaju.</p><div class="slotList">'+runs.map((x,i)=>b('slot:'+i,(x?'<img src="'+thumb('zone',x.ch)+'" alt="">':'<div class="startPlus">'+I('plus')+'</div>')+'<span><small>Pohod '+pad(i+1)+(i===slot?' · trenutni':'')+'</small><h3>'+(x?ships[x.ship].name+' / '+zones[x.ch].name:'Slobodno mjesto')+'</h3>'+(x?'<span>'+(x.easy?'Istraživač':'Kapetan')+' · '+x.hp+' / '+x.maxHp+' · '+x.lore.length+' od 4 zapisa</span>':'Započni novu igru')+'</span>','slotRow'+(i===slot?' chosen':''))).join('')+'</div>')
}
function useSlot(n){slot=n;g=runs[n];write('slot',n);if(g)return render();selectShip=0;hangar()}
function requestNew(){
 const free=runs.findIndex(x=>!x);
 if(free!==-1){selectShip=0;slot=g?free:slot;g=runs[slot];return hangar()}
 sheet('Izaberi pohod za zamjenu','<p>Sva tri mjesta su popunjena. Stari pohod će biti zamijenjen tek kad izabereš brod i poletiš.</p>'+runs.map((x,i)=>btn('replace:'+i,pad(i+1)+' · '+ships[x.ship].name,zones[x.ch].name)).join('')+'<div class="buttons">'+b('close','Odustani')+'</div>')
}
function goHome(){if(!g&&runs.some(Boolean)){slot=runs.findIndex(Boolean);g=runs[slot]}menu()}
function menu(){
 menuIndex=0;sound.region?.(0);simulator=null;
 let opts=[...(g?[['resume','Nastavi igru']]:[]),['new','Nova igra'],['sim','Simulator borbe'],['guide','Kako igrati'],['archive','Arhiva']];
 let tools=(runs.some(Boolean)?round('slots','save','Sačuvani pohodi'):'')+$audio()+round('settings','settings','Postavke')+(document.fullscreenEnabled?round('full',document.fullscreenElement?'shrink':'full','Cijeli ekran'):'');
 page('menu',poster,'<div class="row titleTools">'+tools+'</div><section class="titlePage">'+titleArt+'<div class="subtitle">Peti ciklus</div><nav class="menu" aria-label="Glavni meni">'+opts.map(([k,t],i)=>b(k,'<i class="diamond"></i>'+t,i===0?'hot':'')).join('')+'</nav></section><div class="seal">'+seal+'<span class="mono">'+(g?'Poglavlje '+pad(g.ch+1)+' &nbsp;·&nbsp; '+chapter().name:'Zemlja &nbsp; / &nbsp; Posljednji pohod')+'</span></div><div class="coverFooter"><span><i class="key">↑ ↓</i> Izbor</span><span><i class="key">Enter</i> Potvrdi</span></div>')
}
function settings(){
 const volume=(k,name)=>'<label class="volume"><span>'+name+'</span><input type="range" data-volume="'+k+'" min="0" max="100" value="'+Math.round(prefs[k]*100)+'"><output>'+Math.round(prefs[k]*100)+'%</output></label>';
 sheet('Postavke',btn('audio','Zvuk',prefs.sound?'Uključen':'Isključen')+volume('music','Muzika')+volume('fx','Efekti')+btn('motion','Animacije i potresi',prefs.motion?'Uključeno':'Isključeno')+(document.fullscreenEnabled?btn('full','Cijeli ekran',document.fullscreenElement?'Isključi':'Uključi'):'')+'<h3>Automatsko čuvanje</h3><p>Tri pohoda možeš čuvati u ovom pregledniku. Kad napustiš bitku, sljedeći put je igraš od početka.</p><div class="buttons">'+b('close','U redu','action')+'</div>')
}
document.addEventListener('input',e=>{
 let k=e.target.dataset.volume;if(!k)return;prefs[k]=e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';tuning();write('settings',prefs)
});
document.addEventListener('change',e=>{if(e.target.dataset.volume){audioOn();sfx('charge')}});

const difficulty=()=>prefs.easy?'Istraživač':'Kapetan';
const b=(action,label,cls='outline',dis=false,extra='')=>'<button type="button" data-act="'+action+'" class="'+cls+'" '+(dis?'disabled':'')+' '+extra+'>'+label+'</button>';
const round=(act,icon,label)=>b(act,I(icon),'round',false,'title="'+label+'" aria-label="'+label+'"');
const btn=(key,label,details='',disabled=false,chosen=false)=>b(key,'<span>'+label+'</span><small>'+details+'</small>','option'+(chosen?' chosen':''),disabled);
const eye=s=>'<div class="eyebrow">'+s+'</div>';
const tab=(act,label,chosen)=>b(act,label,chosen?'selected':'');
const $audio=()=>round('audio',prefs.sound?'sound':'mute',prefs.sound?'Isključi zvuk':'Uključi zvuk');
function notify(s){let n=$('#notice');n.innerHTML=s;n.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),2600)}
function audioOn(){if(!started&&prefs.sound){sound.enable(true);started=true}}
function page(name,src,content,music=name){
 const same=app.dataset.page===name&&(name==='hangar'||name==='sim');
 const offset=same?scr.firstElementChild?.scrollTop:0;
 clearTimeout(routeTimer);hide();field.hidden=true;scr.hidden=false;
 app.dataset.page=name;app.dataset.illustrated=/img\/(memory|guardian|end)/.test(src)?'yes':'no';back.style.backgroundImage='url("'+src+'")';if(g&&!['sim','hangar','menu'].includes(name))sound.region?.(g.ch);sound.mode(music);
 scr.innerHTML=content;scr.scrollTop=0;
 if(same&&offset&&scr.firstElementChild)scr.firstElementChild.scrollTop=offset;
 if(!same&&prefs.motion&&scr.animate)scr.animate([{opacity:.25},{opacity:1}],{duration:pocket?170:330});
}
function sheet(title,body,wide=false,backFn=null){
 closer=backFn;
 over.innerHTML='<section role="dialog" aria-modal="true" aria-label="'+title+'" class="sheet '+(wide?'wide':'')+'"><div class="sheetHead between"><h2>'+title+'</h2>'+round('close','close','Zatvori')+'</div>'+body+'</section>';
 over.hidden=false;scr.inert=true;
}
function hide(){over.hidden=true;over.innerHTML='';closer=null;scr.inert=false}
function closeOver(){let fn=closer;hide();if(fn)fn()}
function hot(i){const a=[...document.querySelectorAll('.menu button')];if(!a.length)return;menuIndex=(i+a.length)%a.length;a.forEach((x,n)=>x.classList.toggle('hot',n===menuIndex))}
function guide(t=0){
 const pages=[
 '<h3>Pronađi četiri oltara</h3><p>Na karti izaberi jednu od osvijetljenih stanica. Prvo vidiš odredište, a zatim potvrđuješ let. Svaki let troši jednu jedinicu goriva. Slijetanjem se odričeš druge stanice u tom redu. Na palubi jednom po oblasti možeš razgovarati s Mirom i riješiti slagalicu „Signal“ za zalihe.</p><h3>Biraj šta nosiš</h3><p>U brodogradilištu mijenjaš dijelove za popravke, gorivo i opremu. Bez goriva možeš letjeti na rezervni pogon, po cijenu 10 bodova trupa. Dobri odnosi s frakcijama donose dodatne zalihe.</p><h3>Prati tragove</h3><p>Svaka oblast skriva jedan zapis. Traži znak izduženog romba. Sva četiri u istom pohodu i Mirino povjerenje od najmanje 3 otključavaju dodatni izbor.</p>',
 '<h3>Naredbe na pauzi</h3><p>Bitka počinje zaustavljena. Dodirni jedinicu pa odaberi polje ili povuci jedinicu direktno na njega. Možeš rasporediti više jedinica ako imaš energije. Pokreni vrijeme. Jedinice se same kreću i bore.</p><h3>Ko ima prednost?</h3><p>Izviđač savladava Levitatora, Levitator Oklopnika, a Oklopnik Izviđača. Cilj je oboriti narandžasti protivnički matični brod prije nego izgubiš svoj.</p><h3>Posebne moći</h3><p>Impuls pogađa grupu na odabranom polju. Štit štiti tvoju stranu. Od drugog poglavlja Perun pogađa sve neprijateljske jedinice. Dodirni 1× za bržu bitku ili 2× za povratak na običnu brzinu. Na tastaturi koristi razmaknicu za pauzu i X za brzinu. U simulatoru možeš vježbati protiv sva četiri čuvara.</p>',
 '<h3>Istraživač</h3><p>Lakše borbe i dodatne zalihe. Poslije poraza možeš ponoviti bitku s istim brodom ili završiti pohod.</p><h3>Kapetan</h3><p>Gubitak broda završava pohod. Zapisi u arhivi i otključani brodovi ostaju. Svaki novi pohod mijenja raspored susreta i borbu.</p><h3>Posada</h3><p>Veća posada ubrzava punjenje energije. Viši moral povećava štetu. Napredak se automatski čuva u ovom pregledniku.</p>'];
 sheet('Kako igrati','<div class="tabs">'+['Putovanje','Borba','Pohod'].map((x,i)=>tab('guide:'+i,x,t===i)).join('')+'</div>'+pages[t]+'<div class="buttons">'+b(t<2?'guide:'+(t+1):'close',t<2?'Dalje':'Razumijem','action')+'</div>')
}
function simSetup(){
 simulator={ch:0,ship:0,easy:true,seed:roll(),boss:true};simPanel()
}
function simPanel(){
 let s=simulator,z=zones[s.ch];sound.region?.(s.ch);
 let targets=zones.map((v,j)=>b('target:'+j,'<img alt="" src="'+thumb('guardian',j)+'"><span><small>'+v.name+'</small><strong>'+v.boss+'</strong></span>','tgt'+(s.ch===j?' chosen':''))).join('');
 let times=meta.records[recordKey(s)];
 page('sim',img('zone',s.ch),'<div class="simwrap"><div class="between"><div>'+eye('Vježba bez rizika')+'<h1>Simulator borbe</h1></div>'+round('menu','close','Glavni meni')+'</div><div class="targets">'+targets+'</div><div class="simdetail"><article><h2>'+(s.boss?bosses[s.ch][0]:z.foe)+'</h2><p>'+(s.boss?bosses[s.ch][1]:'Upoznaj jedinice i uvježbaj raspored na polju bez posebnih moći čuvara.')+'</p><div class="best">'+I('clock')+' Lični rekord &nbsp; '+(times?hms(times):'—')+'</div></article><aside><div class="seg">'+[true,false].map(k=>b('simBoss:'+Number(k),k?'Čuvar':'Patrola',k===s.boss?'chosen':'')).join('')+'</div><div class="seg">'+ships.map((v,i)=>b('simShip:'+i,v.name,s.ship===i?'chosen':'')).join('')+'</div><div class="seg">'+[true,false].map(k=>b('simEasy:'+Number(k),k?'Istraživač':'Kapetan',k===s.easy?'chosen':'')).join('')+'</div>'+b('practice',I('play')+'Pokreni vježbu','action')+'</aside></div></div>','map')
}
const recordKey=s=>[s.ch,s.ship,+s.boss,+s.easy].join('-');
function practice(){
 let s=simulator,v=ships[s.ship],z=zones[s.ch];hide();scr.hidden=true;field.hidden=false;app.dataset.page='battle';sound.mode(s.boss?'boss':'battle');
 let opt={chapter:s.ch+1,ship:v.name,enemy:s.boss?z.boss:z.foe,hp:v.hp,maxHp:v.hp,crew:v.crew+s.ch,attack:v.attack+Math.floor((s.ch+1)/2),armor:v.armor+Math.floor(s.ch/2),reactor:v.reactor+Math.floor(s.ch/2),perun:s.ch>0||s.ship===2,morale:3,training:true,motion:prefs.motion,bg:img('zone',s.ch),playerArt:thumb('ship',s.ship),enemyArt:thumb('ship',s.boss?3:1),boss:s.boss,easy:s.easy,seed:s.seed,upgrades:[]};
 battle=window.startBattle(field,opt,r=>{
   battle=null;scr.hidden=false;field.hidden=true;let k=recordKey(s),record=r.won&&(!meta.records[k]||r.time<meta.records[k]);
   if(record){meta.records[k]=r.time;write('profile',meta)}
   simPanel();sfx(r.won?'victory':'defeat');
   sheet(r.won?'Pobjeda':r.fled?'Povlačenje':'Poraz',eye('Simulator · '+opt.enemy)+'<div class="readouts">'+statusBadge('Trajanje',hms(r.time||0))+statusBadge('Poslano',r.sent||0)+statusBadge('Uništeno',r.kills)+'</div><p>'+(record?'Novi lični rekord za ovu kombinaciju broda, protivnika i težine.':r.won?'Vježba je završena. Rezultat ostaje u simulatoru.':'Pokušaj ponovo na istom polju ili promijeni protivnika.')+'</p><div class="buttons">'+b('close','Postavke vježbe')+b('practice','Ponovi','action')+'</div>')
 })
}
function archive(){
 let stats=statusBadge('Pohodi',meta.runs)+statusBadge('Pobjede',meta.wins)+statusBadge('Zapisi',meta.lore.length+' / 4')+statusBadge('Završeci',meta.endings.length+' / 3');
 sheet('Arhiva','<div class="readouts">'+stats+'</div><div class="archiveZones">'+zones.map((z,i)=>b('memory:'+i,'<img alt="" src="'+thumb(meta.lore.includes(i)?'memory':'zone',i)+'"><span><small>'+(meta.lore.includes(i)?'Otvori zapis':'Zapis nedostaje')+'</small><strong>'+z.name+'</strong></span>','tgt',!meta.lore.includes(i))).join('')+'</div><h3>Čuvari</h3><div class="archiveZones">'+zones.map((z,i)=>b('guardian:'+i,'<img alt="" src="'+thumb('guardian',i)+'"><span><small>'+(meta.best>i?'Savladan':'Taktika')+'</small><strong>'+z.boss+'</strong></span>','tgt')).join('')+'</div><h3>Moduli za polazak</h3><div class="archiveMods">'+Object.entries(tech).map(([k,v])=>'<div class="row">'+I(v.rank<=meta.best?v.icon:'lock')+'<div><b>'+v.name+'</b><p class="dim">'+(v.rank<=meta.best?v.info:'Završi poglavlje '+pad(v.rank)+'.')+'</p></div></div>').join('')+'</div><h3>Završeci</h3>'+endings.map(([x],i)=>btn('epilogue:'+i,meta.endings.includes(i)?x:'Neotkriveno',I(meta.endings.includes(i)?'log':'lock'),!meta.endings.includes(i))).join(''),true)
}
function galleryCard(kind,n,large=false){
 if(!zones[n]||(kind==='end'&&!meta.endings.includes(n))||(kind==='memory'&&!meta.lore.includes(n)))return;
 const [title,body]=kind==='end'?endings[n]:kind==='guardian'?[zones[n].boss,bosses[n][1]]:[zones[n].name,zones[n].lore];
 const src=img(kind,n);
 if(large){
  over.innerHTML='<div class="lightbox fill" role="dialog" aria-label="'+title+'">'+b('close','<img src="'+src+'" alt="'+title+'">'+I('close'),'artReturn',false,'aria-label="Zatvori sliku"')+'</div>';
  closer=()=>galleryCard(kind,n);return
 }
 sheet(title,b('zoom'+kind+':'+n,'<img class="storyArt" src="'+src+'" alt="">'+I('full'),'artPreview',false,'aria-label="Uvećaj sliku"')+'<p>'+body+'</p><div class="buttons">'+b('archive','Povratak u arhivu')+'</div>',false,archive)
}
function modulePanel(){
 sheet('Početni modul','<p>Odaberi jedan modul za cijeli pohod. Svaki savladani čuvar otključava dodatni modul za nove pohode.</p>'+Object.entries(tech).map(([k,v])=>btn('tech:'+k,'<span class="row">'+I(v.icon)+v.name+'</span><em>'+v.info+'</em>',v.rank>meta.best?'Poglavlje '+v.rank:k===initialTech?'Odabrano':'Odaberi',v.rank>meta.best)).join('')+'<div class="buttons">'+b('close','Nazad')+'</div>')
}

const stat=(ico,val)=>'<span title="'+labels[ico]+'">'+I(ico)+val+'</span>';
function hangar(){
 let sel=ships[selectShip];if(!tech[initialTech]||tech[initialTech].rank>meta.best)initialTech='flux';
 page('hangar',poster,'<div class="hangar"><div class="hangarHead between"><div>'+eye('Novi pohod')+'<h1>Izaberi brod</h1></div>'+round('menu','close','Nazad')+'</div><div class="fleet">'+ships.map((s,i)=>{
 let locked=i===2&&meta.best<2;
 return b('ship:'+i,'<div class="between"><h2>'+s.name+'</h2>'+(locked?I('lock'):'<i class="choice"></i>')+'</div><small>'+(locked?'Završi drugo poglavlje':s.type)+'</small><img src="'+thumb('ship',i)+'" alt=""><div class="shipstat row">'+stat('hp',s.hp)+stat('fuel',s.fuel)+stat('crew',s.crew)+'</div>','vessel'+(i===selectShip?' chosen':''),locked)
 }).join('')+'</div><div class="hangarBottom"><p>'+sel.desc+'</p><div class="row">'+b('modules',I(tech[initialTech].icon)+'<span><small class="ctrlCaption">Modul</small>'+tech[initialTech].name+'</span>')+b('difficulty',I('info')+'<span><small class="ctrlCaption">Težina</small>'+difficulty()+'</span>')+b('launch','Poleti','action')+'</div></div></div>','menu')
}
function chooseDifficulty(){
 sheet('Težina pohoda',btn('easy:1','Istraživač',prefs.easy?'Odabrano':'Odaberi')+'<p class="dim">Blaži napadi, više zaliha. Dozvoljeno je ponoviti izgubljenu bitku.</p>'+btn('easy:0','Kapetan',prefs.easy?'Odabrano':'Odaberi')+'<p class="dim">Za iskusnije igrače. Poraz završava pohod.</p>')
}
const labels={hp:'Trup',fuel:'Gorivo',parts:'Dijelovi',morale:'Moral',crew:'Posada',trust:'Povjerenje',relic:'Zapisi',attack:'Napad',armor:'Oklop',reactor:'Reaktor'};
const kinds={trade:'Razmjena',battle:'Okršaj',salvage:'Istraživanje',rescue:'Pomoć',relic:'Zapis',boss:'Čuvar',ship:'Polazak'};

function newRun(){
 let s=ships[selectShip];meta.runs++;
 g={ship:selectShip,hp:s.hp,maxHp:s.hp,crew:s.crew,morale:3,trust:0,fuel:s.fuel+(prefs.easy?1:0),parts:prefs.easy?6:4,attack:s.attack,armor:s.armor,reactor:s.reactor,
 ch:0,step:0,seed:roll(),wins:0,kills:0,log:[],lore:[],rep:[0,0,0,0,0],easy:prefs.easy};
 restoreBase(g);g.upgrades=[initialTech];gen();go('intro')
}
function gen(){
 let shuffled=shuffle([...encounters[g.ch].keys()],roll());
 g.order=shuffled;g.jitter=shuffled.map(()=>Math.round(12*Math.random()-6));g.route=[0];g.step=0;g.node=0;g.seed=roll()
}
const events=()=>[{kind:'ship',name:vessel().name},...g.order.map(i=>encounters[g.ch][i]),{kind:'boss',name:chapter().goal}];
const current=()=>events()[g.node];
function log(line){g.log.unshift([chapter().name,line])}
function go(stage){g.stage=stage;g.part=0;save();render()}
function render(){
 if(!g)return menu();
 sound.region?.(g.ch);
 switch(g.stage){
 case 'personal':return personal();case 'introZone':return introduction();case 'brief':return daybreak();case 'debrief':return debrief();
 case 'map':return map();
 case 'intro':return dialogue(intro,'Posljednji posao','map');
 case 'gate':return dialogue(gates[g.ch],chapter().goal,'brief');
 case 'aftermath':return dialogue(afterGate[g.ch],['Svjetla luke','Peti ciklus','Cijena proljeća','Dlan na prstenu'][g.ch],g.ch===3?'choice':'reward');
 case 'event':return encounterPage();
 case 'result':return resultPage();
 case 'battle':return fight();
 case 'reward':return reward();
 case 'choice':return choice();
 case 'lost':return lost();
 }
}
function portrait(who){
 return who==null?'':'<div class="portrait" style="background-image:url('+img('face',who)+')"></div>'
}
function scene({who,title,tag,text,buttons='',sub='',stats=false,src=null,spectacle=false}){
 page('scene',src||bg(),'<div class="scenePage '+(spectacle?'spectacle ':'')+(who!=null?'hasportrait':'')+'">'+portrait(who)+'<div class="sceneNav">'+round('gameMenu','menu','Meni')+'</div><div class="sceneContent pop">'+eye(tag)+'<h1>'+title+'</h1>'+(sub?'<div class="narrator">'+sub+'</div>':'')+'<p class="prose">'+text+'</p>'+(stats?'<div class="sceneStats">'+['hp','parts','fuel','crew','morale','trust'].map(k=>stat(k,g[k])).join('')+'</div>':'')+buttons+'</div></div>','story')
}
function dialogue(arr,title,next){
 g.part=clip(g.part,0,arr.length-1);let [who,line]=arr[g.part],last=g.part===arr.length-1;
 let label=!last?'Dalje':({map:'Otvori kartu',brief:'Pripremi se',battle:'U borbu',choice:'Donesi odluku',reward:'Preuzmi nagradu'}[next]);
 scene({who,title:who===2&&g.ch===0?'Starac':names[who],tag:title,text:line,buttons:'<div class="row dialogRow">'+b(last?'go:'+next:'next',label,'action')+'<div class="pager">'+arr.map((_,n)=>'<i class="'+(n<=g.part?'on':'')+'"></i>').join('')+'</div>'+(g.stage==='intro'&&!last?b('go:map','Preskoči','skip'):'')+(g.part>0?b('prior','Nazad','skip'):'')+'</div>'})
}
function cap(k){return ({hp:g.maxHp,armor:3,attack:3,reactor:3,morale:5,crew:6,trust:5,fuel:12})[k]??9999}
const format=d=>Object.entries(d).filter(([k,v])=>v).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ');
function allowed(d){return Object.entries(d).every(([k,v])=>v>=0?(!['attack','armor','reactor'].includes(k)||g[k]<3):g[k]+v>=(k==='hp'?1:0))}
function adjust(d){
 let real={};for(let [k,v] of Object.entries(d)){let n=clip(g[k]+v,k==='hp'?1:0,cap(k));real[k]=n-g[k];g[k]=n}return format(real)
}
function choices(e){
 if(e.kind==='relic')return [O('Sačuvaj zapis',{morale:1},chapter().lore),O('Rastavi uređaj',{parts:6,fuel:1},'Tišina. Ispod stakla ostalo je samo klupko bakra.')];
 if(e.kind==='battle')return [O('Prihvati borbu',{},''),O('Zaobiđi sukob',{},'Gasimo svjetla i prolazimo u tišini. Signal iza nas polako nestaje.')];
 return e.options
}
function encounterPage(){
 let e=current();let opts=choices(e);
 scene({who:e.who,title:e.name,tag:kinds[e.kind]+' / '+factions[e.faction],sub:e.who===2&&g.ch<2?'Starac':names[e.who],text:e.body,stats:true,buttons:opts.map((o,i)=>btn('option:'+i,o.label,(e.kind==='battle'&&!i?'Dijelovi +6':e.kind==='relic'&&!i?'Zapis · moral +1':format(o.delta)),!allowed(o.delta))).join('')+(!opts.some(o=>allowed(o.delta))?btn('skip','Vrati se na brod','Bez razmjene'):'')})
}
function reputation(id){
 let n=++g.rep[id];
 if(n>=2){adjust({parts:2});return ' · Savez +2'}return ''
}
function pick(i){
 let e=current(),o=choices(e)[i];
 if(!o)return go('map');
 if(!allowed(o.delta))return;
 if(e.kind==='battle'&&!i)return go('battle');
 let msg=adjust(o.delta);
 if(e.kind==='relic'&&!i){g.lore.push(g.ch);if(!meta.lore.includes(g.ch))meta.lore.push(g.ch);msg='Zapis '+g.lore.length+' / 4'+(msg?' · '+msg:'');sfx('reveal')}
 if(e.kind!=='battle')msg=(msg+reputation(e.faction)).replace(/^ · /,'');
 outcome(o.label,o.line,msg)
}
function outcome(title,text,note){
 g.result={title,text,note};log(title+'. '+text+(note?' ('+note+')':''));go('result')
}
function resultPage(){
 let r=g.result;
 scene({who:r.who,title:r.title,text:r.text,tag:r.tag||current().name,src:current().kind==='relic'&&g.lore.includes(g.ch)&&r.who==null?img('memory',g.ch):bg(),buttons:(r.note?'<div class="delta">'+r.note+'</div>':'')+b('go:map','Na kartu','action')})
}
const verticalMap=()=>matchMedia('(max-aspect-ratio:4/5), (max-width:580px) and (orientation:portrait)').matches;
let portraitMap=false;
const column=n=>Math.ceil(n/2);
const active=n=>column(n)===g.step+1;
function map(redrawOnly=false){
 let z=chapter(),ev=events();portraitMap=verticalMap();
 let points=routes(ev,portraitMap);
 let lines='',nodes='';
 for(let i=0;i<ev.length;i++){
  let e=ev[i],is=g.node===i,past=g.route.includes(i),open=active(i),skipped=!past&&column(i)<=g.step,klass=is?'here':open?'avail':past?'done':skipped?'skipnode':'future';
  let [x,y]=points[i];
  points.forEach(([xx,yy],n)=>{
   if(column(n)!==column(i)+1)return;
   let state=(!is&&past&&g.route.includes(n))?'flown':is?'active':'';
   lines+='<line class="'+state+'" x1="'+x+'" y1="'+y+'" x2="'+xx+'" y2="'+yy+'"/>'
  });
  nodes+=b('node:'+i,'<i>'+I(is?'ship':past?'check':e.kind)+'</i><span>'+(is?vessel().name:i===gateIndex()?z.boss:e.name)+'</span>','node '+klass+' '+e.kind,false,'style="left:'+x+'%;top:'+y+'%" aria-label="'+(is?'Brodogradilište · '+vessel().name:e.name+' · '+kinds[e.kind]+(open?' · Dostupno':''))+'"');
 }
 let hud=['fuel','parts','crew','morale','relic'].map(k=>'<span class="'+(k==='fuel'&&g.fuel<2?'warn':'')+'" title="'+labels[k]+'">'+I(k)+'<span class="hudTxt">'+labels[k]+'</span><b>'+(k==='relic'?g.lore.length:g[k])+'</b></span>').join('');
 let head='<div class="mapHead"><div class="row">'+round('gameMenu','menu','Meni')+'<div>'+eye('Poglavlje '+pad(g.ch+1)+' / 04')+'<h2>'+z.name+'</h2></div></div><button class="hud" data-act="status" aria-label="Stanje broda">'+hud+'</button></div>';
 let graph='<div class="plot '+(ev.length===10?'extended':'')+'"><svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" class="paths">'+lines+'</svg>'+nodes+'</div>';
 if(redrawOnly){const old=$('.plot');if(old)old.outerHTML=graph;return}
 let dock='<div class="mapFooter"><div class="shipStrip"><img src="'+thumb('ship',g.ship)+'" alt=""><div class="grow"><div class="between"><h3>'+vessel().name+'</h3><small>'+g.hp+' / '+g.maxHp+'</small></div><div class="hpbar"><i style="width:'+g.hp/g.maxHp*100+'%;background:'+(g.hp<35?'var(--a)':'var(--b)')+'"></i></div></div></div><div class="navItems">'+mapButton('personal','talk','Mira',g.mira.includes(g.ch))+mapButton('signal','radio','Signal',g.scans.includes(g.ch))+mapButton('journal','log','Dnevnik')+mapButton('dock','armor','Brod')+'</div></div>';
 page('map',bg(),'<section class="map fill">'+head+graph+'<div class="mapHint">'+(g.step===column(gateIndex())-1?'Izazovi čuvara':'Odaberi stanicu')+'<span>·</span>'+(g.fuel>0?'Gorivo −1':'Rezervni pogon · trup −10')+'</div>'+dock+'</section>','map')
}
function inspect(i){
 if(i===g.node)return dock();
 let e=events()[i],boss=e.kind==='boss',possible=active(i),past=g.route.includes(i),lock=column(i)<=g.step;
 let details=(boss?chapter().boss+' drži prilaz oltaru. Pobjeda otvara '+(g.ch===3?'posljednji izbor.':'sljedeće poglavlje.'):e.body||'Početna stanica.');
 if(boss)details+='<br><br><b class="orange">'+bosses[g.ch][0]+'</b><br>'+bosses[g.ch][1];
 let canFly=g.fuel>0||g.hp>10;
 sheet(e.name,(boss?'<img alt="" class="storyArt" src="'+img('guardian',g.ch)+'">':'')+eye(kinds[e.kind]+(e.faction!=null?' / '+factions[e.faction]:''))+'<p style="margin-top:14px">'+details+'</p>'+(possible?'<h3>'+(g.fuel?'Trošak leta · gorivo −1':'Rezervni pogon · trup −10')+'</h3>'+(canFly?'':'<p>Premalo trupa za let. U brodogradilištu možeš zatražiti pomoć.</p>')+'<div class="buttons">'+b('close','Nazad')+(canFly?b('fly:'+i,'Poleti','action'):b('dock','Brodogradilište','action'))+'</div>':'<h3>'+(past?'Posjećeno':lock?'Put zatvoren':'Van dometa')+'</h3>'))
}
function fly(i){
 if(!active(i)||g.stage!=='map')return;
 if(g.fuel<=0&&g.hp<=10)return dock();
 hide();sfx(i===gateIndex()?'guardian':'travel');
 if(g.fuel)g.fuel--;else g.hp-=10;
 g.step++;g.node=i;g.route.push(i);
 g.stage=i===gateIndex()?'gate':'event';g.part=0;save();
 let from=$('.node.here'),to=$('.node[data-act="node:'+i+'"]');
 if(!prefs.motion||!from||!to||!from.animate)return render();
 scr.inert=true;
 from.animate([{left:from.style.left,top:from.style.top},{left:to.style.left,top:to.style.top}],{duration:pocket?370:610,fill:'forwards',easing:'ease-in-out'});
 routeTimer=setTimeout(()=>{scr.inert=false;render()},pocket?395:650)
}
function runSignal(){
 if(!g||g.scans.includes(g.ch)||g.stage!=='map'||puzzle)return;
 const el=$('#signal');scr.hidden=true;el.hidden=false;app.dataset.page='puzzle';sound.mode('story');
 puzzle=window.signalPuzzle(el,{chapter:g.ch+1,seed:g.seed,easy:g.easy,bg:bg(),motion:prefs.motion},r=>{
  puzzle?.destroy();puzzle=null;el.innerHTML='';el.hidden=true;scr.hidden=false;
  let msg='';
  if(!r.aborted){
   g.scans.push(g.ch);if(r.won){meta.scans++;msg=adjust({parts:4,fuel:2});log('Signal obnovljen. '+msg+'. Preostali potezi · '+r.score)}
   else log('Veza prekinuta. Novo presretanje moguće je u sljedećoj oblasti.');
   save()
  }
  map();if(msg)notify(msg)
 })
}
function personal(){
 if(!g||g.mira.includes(g.ch))return go('map');
 const ex=personalExchange(g.ch,g.trust);
 scene({who:1,tag:'Na palubi · povjerenje '+g.trust+' / 5',title:'Mira',text:ex.intro,buttons:ex.replies.map((t,i)=>btn('speak:'+i,t.label,format(t.delta),!allowed(t.delta))).join('')+b('go:map','Razgovaraj kasnije','skip')})
}
function speak(n){
 if(!g||g.mira.includes(g.ch))return;
 const ex=personalExchange(g.ch,g.trust).replies[n];if(!ex||!allowed(ex.delta))return;
 g.mira.push(g.ch);const msg=adjust(ex.delta);
 g.result={title:'Mira',who:1,tag:'Na palubi',text:ex.answer,note:msg};log('Na palubi · '+ex.label+' — '+ex.answer);sfx('page');go('result')
}
function afterBattle(r,boss){
 let {time=0,sent=0,kills=0}=r;
 g.sent+=sent;g.duration+=time;g.lastBattle={time,sent,kills,boss,enemy:boss?chapter().boss:chapter().foe,hp:r.hp};g.history.push(g.lastBattle)
}
function debrief(){
 let r=g.lastBattle,z=chapter();
 const loot=g.loot||'';
 const msg= r.boss?'Savladao si čuvara. '+(g.newTech?'Za sljedeći pohod otključan je modul „'+tech[g.newTech].name+'“.':'Prilaz oltaru je slobodan.'):'Posada se vraća po napušteni teret.';
 const stats=statusBadge('Trajanje',hms(r.time))+statusBadge('Uništeno',r.kills)+statusBadge('Poslano',r.sent)+statusBadge('Trup',r.hp);
 page('results',r.boss?img('guardian',g.ch):bg(),'<div class="resultwrap fill"><div class="resultbody">'+eye(r.enemy+' · '+z.name)+'<h1>'+ (r.boss?'Čuvar je pao':'Prolaz je slobodan')+'</h1><p>'+msg+'</p><div class="readouts">'+stats+'</div><div class="loot">'+loot+'</div>'+b('go:'+(r.boss?'aftermath':'map'),r.boss?'Priđi oltaru':'Na kartu','action')+'</div></div>','end')
}
function reward(){
 const pool=shuffle(Object.keys(tech).filter(k=>!g.upgrades.includes(k)),g.seed+65).slice(0,2);
 let items=pool.map(k=>btn('reward:'+k,'<span class="row">'+I(tech[k].icon)+tech[k].name+'</span>',tech[k].info)).join('');
 scene({title:'Izaberi dar oltara',tag:chapter().name+' · pobjeda',text:(g.ch===1?'Brod Zora dostupan je u novim pohodima. ':'')+'Odabrani modul ostaje na tvom brodu do kraja pohoda.',buttons:items+btn('reward:parts','Dopuni zalihe','Dijelovi +5 · trup +25')})
}
function takeReward(k){
 if(k==='parts')adjust({parts:5,hp:25});else if(tech[k]&&!g.upgrades.includes(k))g.upgrades.push(k);else return;
 log(k==='parts'?'Dopunjene zalihe.':'Na oltaru je pronađen modul „'+tech[k].name+'“.');g.ch++;gen();sfx('reward');go('introZone')
}
function storyCard(n){
 const d=g.history[n];
 if(!d)return;
 sheet(d.enemy,'<div class="readouts">'+statusBadge('Trajanje',hms(d.time))+statusBadge('Poslano',d.sent)+statusBadge('Uništeno',d.kills)+statusBadge('Trup',d.hp)+'</div><div class="buttons">'+b('journal:2','Nazad u dnevnik','action')+'</div>',false,()=>journal(2))
}
function journal(t=0){
 let items='';
 if(!t)items=(g.log.length?g.log.map(([x,l])=>'<div class="log"><small>'+x+'</small><p>'+l+'</p></div>').join(''):'<p>Ukrcali smo dvoje putnika. Kurs prema dnu Jadrana.</p>');
 if(t===1)items='<p>Od drugog uspješnog susreta s istom frakcijom dobijaš još dva dijela po susretu.</p>'+factions.map((f,i)=>'<div class="between log"><b>'+f+'</b><span class="mono '+(g.rep[i]>1?'cyan':'dim')+'">'+(g.rep[i]>1?'Savez · ':g.rep[i]?'Kontakt · ':'')+g.rep[i]+'</span></div>').join('')+'<h3>Mirino povjerenje</h3><div class="trustrow">'+[1,2,3,4,5].map(i=>'<span class="'+(i<=g.trust?'bright':'')+'">'+I('trust')+'</span>').join('')+'</div><p class="dim">Razgovaraj s Mirom na palubi. Sa tri boda povjerenja i četiri zapisa otvara se treći put.</p>';
 if(t===2)items='<div class="readouts">'+statusBadge('Pobjede',g.wins)+statusBadge('Uništeno',g.kills)+statusBadge('Poslano',g.sent)+statusBadge('Vrijeme',hms(g.duration))+'</div>'+g.history.map((v,i)=>btn('history:'+i,v.enemy,hms(v.time))).join('')+'<h3>Aktivni moduli</h3>'+g.upgrades.map(k=>'<div class="log"><b>'+tech[k].name+'</b><p>'+tech[k].info+'</p></div>').join('')+(g.upgrades.length?'':'<p>Modul ćeš moći odabrati kod oltara.</p>');
 if(t===3)items=zones.map((z,i)=>'<div class="log"><b>'+z.name+'</b><p>'+(g.lore.includes(i)?z.lore:'Zapis nije pronađen u ovom pohodu.')+'</p></div>').join('');
 sheet('Dnevnik leta','<div class="tabs">'+['Putovanje','Odnosi','Bitke','Zapisi'].map((s,i)=>tab('journal:'+i,s,i===t)).join('')+'</div>'+items)
}

function statusSheet(){
 sheet('Stanje broda',Object.entries({hp:g.hp+' / '+g.maxHp,fuel:g.fuel+' / 12',parts:g.parts,crew:g.crew+' / 6',morale:g.morale+' / 5',trust:g.trust+' / 5',relic:g.lore.length+' / 4'}).map(([k,v])=>'<div class="between log"><div class="row">'+I(k)+labels[k]+'</div><b class="cyan">'+v+'</b></div>').join('')+'<div class="buttons">'+b('dock','Brodogradilište','action')+'</div>')
}
const upgradeInfo={attack:'+15% štete po nivou',armor:'−12% primljene štete po nivou',reactor:'+16% brže punjenje po nivou'};
function shop(){
 return [
 ['Popravi trup','Obnovi 26 bodova',{hp:26},3,g.hp>=g.maxHp],
 ['Dopuni gorivo','3 jedinice goriva',{fuel:3},2,g.fuel>=12],
 ...Object.entries(upgradeInfo).map(([k,desc])=>[labels[k]+' · '+g[k]+' / 3',desc,{[k]:1},4+g[k]*2,g[k]>=3]),
 ['Primi člana posade','Brže punjenje energije',{crew:1},4,g.crew>=6],
 ['Odmori posadu','+1 moral · veća šteta',{morale:1},2,g.morale>=5],
 ...(!g.fuel&&g.hp<=10&&g.parts<2?[['Zatraži pomoć','Gorivo +1 · moral −1',{fuel:1,morale:-Math.min(g.morale,1)},0,false]]:[])
 ]
}
function dock(){
 if(g.stage!=='map')return;
 let stuff=shop().map(([t,h,d,c,full],i)=>btn('buy:'+i,t+'<em>'+h+'</em>',full?'Maksimum':I('parts')+c,full||g.parts<c)).join('');
 sheet('Brodogradilište','<div class="dockgrid"><div><img class="dockImg" alt="" src="'+thumb('ship',g.ship)+'"><h2>'+vessel().name+'</h2><div class="sceneStats">'+['hp','fuel','parts','crew','morale'].map(k=>stat(k,g[k])).join('')+'</div><p>'+vessel().desc+'</p></div><div class="shop">'+stuff+'</div></div><div class="buttons">'+b('close','Vrati se na kartu','action')+'</div>',true)
}
function buy(n){
 const [t,h,d,c,full]=shop()[n];if(full||g.parts<c)return;
 const offset=$('.sheet')?.scrollTop||0;
 g.parts-=c;let effect=adjust(d);sfx('upgrade');save();map();dock();
 if(offset)$('.sheet').scrollTop=offset;
 notify(effect)
}
function fight(){
 let e=current(),z=chapter(),boss=e.kind==='boss';
 hide();scr.hidden=true;field.hidden=false;app.dataset.page='battle';sound.mode(boss?'boss':'battle');
 let opt={upgrades:g.upgrades,motion:prefs.motion,chapter:g.ch+1,boss,enemy:boss?z.boss:z.foe,ship:vessel().name,hp:g.hp,maxHp:g.maxHp,attack:g.attack,armor:g.armor,reactor:g.reactor,crew:g.crew,morale:g.morale,seed:g.seed+g.node,bg:bg(),easy:g.easy,perun:g.ch>0||g.ship===2,playerArt:thumb('ship',g.ship),enemyArt:thumb('ship',boss?3:1)};
 battle=window.startBattle(field,opt,(r)=>{
  battle=null;field.hidden=true;scr.hidden=false;
  if(r.fled){g.hp=r.hp;return outcome('Povlačenje','Ostavljamo protivnika za sobom. Posada provjerava šta je ostalo od oplate.','Trup '+g.hp+' / '+g.maxHp)}
  if(!r.won){sfx('defeat');return go('lost')}
  afterBattle(r,boss);g.hp=r.hp;g.kills+=r.kills;g.wins++;meta.wins++;sfx('victory');
  let loot=adjust({parts:boss?4:6,hp:(boss?20:5)+(g.ship===0?8:0),fuel:boss?3:1,morale:1});
  g.newTech=null;
  if(!boss){loot+=reputation(e.faction);log('Pobjeda · '+z.foe+'. '+loot)}
  else {
   if(meta.best<g.ch+1)g.newTech=Object.keys(tech).find(k=>tech[k].rank===g.ch+1);
   log(z.boss+' je poražen. '+loot);meta.best=Math.max(meta.best,g.ch+1);
  }
  g.loot=loot;go('debrief')
 })
}
function choice(){
 let unlocked=g.lore.length===4&&g.trust>=3;
 scene({title:'Šta ćeš sačuvati?',tag:'Posljednji izbor',text:'Mira mi pruži ruku. Iza nas na radiju još neko traži dozvolu da sleti. Perun čeka.',buttons:btn('end:0','Pokreni šesti ciklus','Prihvati Perunovu žrtvu')+btn('end:1','Ugasi prsten','Ostani s Mirom')+btn('end:2',unlocked?'Posij život među zvijezdama':'Treći put je zaključan',g.lore.length+'/4 zapisa · '+Math.min(g.trust,3)+'/3 povjerenja',!unlocked)})
}
function lost(){
 if(!g.easy)return finish(-1);
 scene({src:img('end',3),title:'Brod je izgubljen',tag:chapter().name,text:'Radio još hvata odjek posljednje naredbe. U režimu Istraživač možeš se vratiti na početak bitke s obnovljenim trupom.',buttons:'<div class="row wrap">'+b('retry','Ponovi bitku','action')+b('end:-1','Završi pohod')+'</div>'})
}
function finish(n){
 if(n===2&&(g.lore.length!==4||g.trust<3))return;
 if(n>=0&&!meta.endings.includes(n))meta.endings.push(n);
 let [title,line]=n<0?['Veza prekinuta','Na frekvenciji za hitne pozive još se čuje Mirin glas. Posljednju koordinatu broda upisali smo u arhivu. Možda neko drugi dovrši put.']:endings[n];
 if(n>=0){meta.finished++;sfx('nova')}
 page('ending',img('end',n<0?3:n),'<div class="ending fill">'+eye(n<0?'Kraj pohoda':'Epilog · '+pad(n+1)+' / 03')+'<h1>'+title+'</h1><p>'+line+'</p>'+(n>=0?'<p class="coda">'+endingCoda(n,g.trust,g.rep)+'</p>':'')+'<div class="log row wrap"><small>'+vessel().name+'</small><small>Pobjede · '+g.wins+'</small><small>Uništene jedinice · '+g.kills+'</small><small>'+g.lore.length+' / 4 zapisa</small></div><div class="row">'+b('hangar','Novi pohod','action')+b('menu','Glavni meni')+'</div></div>','end');
 g=null;save()
}
window.toTitle=()=>{if(battle){battle.destroy();battle=null}goHome()};
function gameMenu(){
 const recapLink=['aftermath','intro','gate'].includes(g.stage)?btn('recap','Razgovor','Pročitaj ponovo'):'';
 sheet('Pauza',btn('close','Nastavi',chapter().name)+recapLink+btn('settings','Postavke','Zvuk i prikaz')+btn('guide','Kako igrati','Priručnik')+btn('menu','Glavni meni',saving?'Sačuvano':'U memoriji'))
}
function act(cmd){
 let [k,v]=cmd.split(':'),n=+v;
 switch(k){
 case 'menu':return window.toTitle();case 'new':return requestNew();case 'resume':return render();case 'guide':return guide(n||0);case 'settings':return settings();case 'archive':return archive();case 'close':return closeOver();
 case 'audio':prefs.sound=!prefs.sound;sound.enable(prefs.sound);started=prefs.sound;write('settings',prefs);
  if(app.dataset.page==='menu'){let open=!over.hidden;menu();if(open)settings()}else settings();break;
 case 'motion':prefs.motion=!prefs.motion;tuning();write('settings',prefs);settings();break;
 case 'full':{let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>notify('Cijeli ekran nije dostupan.'));break}
 case 'hangar':selectShip=0;return hangar();case 'ship':selectShip=n;return hangar();case 'difficulty':return chooseDifficulty();case 'easy':prefs.easy=!!n;write('settings',prefs);return hangar();
 case 'launch':sfx('travel');return newRun();case 'next':sfx('page');g.part++;save();return render();case 'go':return go(v);
 case 'node':return inspect(n);case 'fly':return fly(n);case 'option':return pick(n);case 'skip':return go('map');
 case 'gameMenu':return gameMenu();case 'status':return statusSheet();case 'dock':return dock();case 'journal':return journal(n||0);case 'buy':return buy(n);case 'reward':return takeReward(v);
 case 'retry':g.hp=g.maxHp;return go('battle');case 'end':return finish(n);default:return navAction(k,v,n);
 }
}
document.addEventListener('fullscreenchange',()=>{if(app.dataset.page==='menu'){let open=!over.hidden;menu();if(open)settings()}});
document.addEventListener('click',e=>{
 if(e.target===over){closeOver();return}
 let el=e.target.closest('[data-act]');if(!el||el.disabled||!el.isConnected)return;
 audioOn();sfx('tap');act(el.dataset.act)
});
document.addEventListener('pointerover',e=>{
 let el=e.target.closest('.menu button');if(!el||el.classList.contains('hot'))return;
 hot([...el.parentElement.children].indexOf(el));if(started)sfx('hover')
});
document.addEventListener('focusin',e=>{if(e.target.matches('.menu button'))hot([...e.target.parentElement.children].indexOf(e.target))});
document.addEventListener('keydown',e=>{
 if(puzzle||battle||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){
  if(!over.hidden)closeOver();else if(app.dataset.page==='hangar'||app.dataset.page==='ending'||app.dataset.page==='sim')goHome();else if(app.dataset.page!=='menu'&&!scr.inert)gameMenu();
  return
 }
 if(!over.hidden||scr.inert)return;
 if(app.dataset.page==='menu'&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
  if(e.key==='Enter'&&e.target.closest('button:not(.hot)'))return;
  e.preventDefault();audioOn();
  if(e.key==='Enter')$('.menu .hot').click();else{hot(menuIndex+(e.key==='ArrowDown'?1:-1));$('.menu .hot').focus();sfx('hover')}
 }else if(['Enter',' '].includes(e.key)&&!e.target.closest('button')&&!scr.inert&&['scene','arrival','results'].includes(app.dataset.page)&&$('#screen .action')){e.preventDefault();$('#screen .action').click()}
});
window.addEventListener('resize',()=>{if(app.dataset.page==='map'&&portraitMap!==verticalMap()&&g?.stage==='map')map(true)});
function navAction(k,v,n){
 switch(k){
  case 'sim':simSetup();break;
  case 'target':simulator.ch=n;simPanel();break;
  case 'simBoss':simulator.boss=!!n;simPanel();break;
  case 'simEasy':simulator.easy=!!n;simPanel();break;
  case 'simShip':simulator.ship=n;simPanel();break;
  case 'practice':practice();break;
  case 'modules':modulePanel();break;
  case 'tech':if(tech[v]&&meta.best>=tech[v].rank){initialTech=v;hangar()}break;
  case 'personal':go('personal');break;
  case 'speak':speak(n);break;
  case 'signal':runSignal();break;
  case 'history':storyCard(n);break;
  case 'memory':case 'guardian':galleryCard(k,n);break;
  case 'epilogue':galleryCard('end',n);break;
  case 'zoomguardian':case 'zoommemory':case 'zoomend':galleryCard(k.slice(4),n,true);break;
  case 'slots':slotMenu();break;
  case 'slot':useSlot(n);break;
  case 'replace':slot=n;g=runs[n];selectShip=0;hangar();break;
  case 'prior':if(g.part>0){g.part--;save();render()}break;
  case 'recap':recap();break;
 }
}
function recap(){
 const pages=g.stage==='aftermath'?afterGate[g.ch]:g.stage==='intro'?intro:gates[g.ch];
 sheet('Razgovor',pages.slice(0,g.part+1).map(([who,line])=>'<div class="log"><small class="orange">'+(who===2&&g.ch===0?'Starac':names[who])+'</small><p>'+line+'</p></div>').join('')+'<div class="buttons">'+b('close','Nastavi','action')+'</div>')
}
function routes(ev,vertical){
 let high=ev.length-1,count=column(high);
 return ev.map((e,i)=>{
  let side=i%2?1:-1,edge=i===0||i===high,
    x=4+column(i)*(92/count), y=edge?49:(side===1?22:70)+g.jitter[i-1]*.75;
  if(!edge)x+=g.jitter[high-1-i]*.24;
  return vertical?[edge?50:(side===1?25:75),7+column(i)*(84/count)]:pocket?[5+column(i)*(90/count),edge?44:side===1?16:64]:[x,y]
 })
}
function mapButton(act,icon,text,used=false){
 return b(act,I(used?'check':icon)+'<span>'+text+'</span>','maptool '+(used?'used':''),used,'aria-label="'+text+'"')
}
function gateIndex(){return g.order.length+1}
function introduction(){
 const info=chapter();

 const lines=['Plovimo iznad onoga što je ostalo od Jadrana. Na drugom kraju solane Carinik čuva prolaz prema prvoj stanici.','Korijenje hrasta doseže do kablova pod zemljom. Svaki put kad sijevne, čuje se poznat glas.','Sjeverni arhiv čuva sjećanje na sve što smo izgubili. Za ulaz se ostavlja jedno vlastito sjećanje.','Na vodi je još jedan brod. Kad ugasim svjetla, ugasi ih i on.'];
 page('arrival',bg(),'<div class="arrival fill"><div class="arrivalText">'+eye('Poglavlje '+pad(g.ch+1)+' / 04')+'<h1>'+info.name+'</h1><p>'+lines[g.ch]+'</p>'+b('go:map','Otvori kartu','action')+'</div></div>','map')
}
function daybreak(){
 const z=chapter();
 scene({title:z.boss,tag:'Čuvar · '+bosses[g.ch][0],text:bosses[g.ch][1],buttons:'<div class="row wrap">'+b('go:battle',I('battle')+'U borbu','action')+b('guide:1','Komande','outline')+'</div>',src:img('guardian',g.ch),spectacle:true})
}
function celestial(){
 const sky=$('#dust'),ctx=sky.getContext('2d');
 let last=0;
 let motes=Array.from({length:pocket?46:120},()=>[Math.random(),Math.random(),Math.random(),Math.random()*Math.PI*2]);
 function frame(t){
  if(document.hidden){document.addEventListener('visibilitychange',wake,{once:true});return}
  if(!prefs.motion||battle||puzzle||!over.hidden){
   if(sky.width)sky.width=0;
   setTimeout(wake,220);return
  }
  requestAnimationFrame(frame);if(t-last<(pocket?48:33))return;last=t;
  let w=app.clientWidth||innerWidth,h=app.clientHeight||innerHeight,s=t/1000;
  if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
  const p=app.dataset.page,menu=p==='menu',c=p==='sim'?simulator?.ch:g?.ch;
  ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
  if(menu){
   let mobile=w/h<=.8, W=mobile?h*.63*16/9:Math.max(w,h*16/9),H=W*9/16;
   let x=(w-W)*(mobile?.82:w/h<1.2?.66:.5)+W*.651, y=H*.27+(mobile?0:(h-H)/2),rad=H*.144;
   const glow=ctx.createRadialGradient(x,y,rad*.9,x,y,rad*1.48);
   glow.addColorStop(0,'#ff5d1800');glow.addColorStop(.27,'#ff742353');glow.addColorStop(1,'#d7400900');
   ctx.globalAlpha=.44+.31*Math.sin(1.25*s);ctx.fillStyle=glow;ctx.fillRect(x-rad*1.5,y-rad*1.5,rad*3,rad*3);
   for(let i=0;i<3;i++){
    const a=s*(.07+i*.008)+i*2.09,xx=x+Math.cos(a)*rad*1.11,yy=y+Math.sin(a)*rad*1.07;
    ctx.strokeStyle='#ffc466';ctx.lineWidth=1;ctx.globalAlpha=.4+.3*Math.sin(s+i);
    ctx.beginPath();ctx.moveTo(xx-14,yy);ctx.lineTo(xx+14,yy);ctx.moveTo(xx,yy-5);ctx.lineTo(xx,yy+5);ctx.stroke()
   }
  }
  let snow=!menu&&c===2,rain=!menu&&c===1,dark=p==='map'||p==='sim';
  for(let [x,y,z,o] of motes){
    let px=(x*w+Math.sin(s*.4+o)*z*31+s*(6+z*8)+w)%w,py=(y*h+s*(snow?16+z*20:rain?320+z*50:6+z*12))%h,r=z*z*1.52+.34;
    if(!rain&&!snow)py=h-py;
    ctx.globalAlpha=(.5+.42*Math.sin(s*1.22+o))*(.21+.66*z)*(px<w*.42?.52:1)*(dark?.56:1);
    ctx.fillStyle=rain?'#b8f3ff':snow?'#d4fbff':'#ff9955';ctx.beginPath();ctx.ellipse(px,py,r*(rain?.25:.7),rain?7:r*1.2,rain?-.07:.45,0,Math.PI*2);ctx.fill();
    if(r>1.1&&!rain){ctx.globalAlpha*=.16;ctx.beginPath();ctx.arc(px,py,r*2.3,0,Math.PI*2);ctx.fill()}
  }
 }
 function wake(){requestAnimationFrame(frame)}
 wake()
}

tuning();menu();celestial();
