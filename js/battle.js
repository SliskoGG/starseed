/* Starseed — taktički susreti */
;(()=>{
'use strict'
const BLUE='#78f5f0', RED='#ff915b', GOLD='#ffde95', WHITE='#f7f5e9'
const types=[
 {name:'Izviđač',cost:2,hp:18,speed:1.02,power:3.7,delay:.72,range:1.18,beats:2,tip:'Brz, efikasan protiv levitatora.'},
 {name:'Oklopnik',cost:4,hp:43,speed:.53,power:8,delay:1.42,range:1.22,beats:0,tip:'Izdržljiv, efikasan protiv izviđača.'},
 {name:'Levitator',cost:3,hp:24,speed:.71,power:4.3,delay:.84,range:1.88,beats:1,tip:'Velik domet, efikasan protiv oklopnika.'},
 {name:'Impuls',cd:16,tip:'Odaberi polje za udar po grupi protivnika.'},
 {name:'Štit',cd:25,tip:'Štiti brod i jedinice od štete na 6 sekundi.'},
 {name:'Perun',cd:35,tip:'Pogodi sve protivničke jedinice gromom.'}
]
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), offset=y=>(y%2)*.5-.25
const ENDS=[-1.54,9.54],R=.577350269,dy=.8660254
const guardians=[
 {name:'Carina',brief:'Carinik isisava energiju iz označenog pravca. Impulsom razbij crveni znak ili uključi štit prije isteka vremena.'},
 {name:'Korijenje',brief:'Čuvar korijena zarobljava jedinice na crvenim poljima. Aktiviraj štit prije udara ili Perunov grom da spali korijenje.'},
 {name:'Ledeni zapis',brief:'Arhivar zamrzava jednu vrstu jedinica. Dok je skenira, pošalji bilo koju drugu vrstu da prekineš skeniranje.'},
 {name:'Odraz',brief:'Narcissus kopira tvoju flotu. Pogodi odraz impulsom prije nego što oživi. Ispod 55% trupa otvara dva ogledala odjednom.'}
]
function encounter(o,fx=()=>{}){
 let r=o.seed>>>0 || 7
 const rnd=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296)
 const {chapter:j,boss,easy}=o, final=boss&&j===4, rank=(j-1)+(boss?.55:0)
 const mods=new Set(o.upgrades||[]), cool=mods.has('echo')?.75:1
 const gain=.58*(1+.16*o.reactor+.035*(o.crew-1))*(easy?1.17:1)
 const mult=[(1+.15*o.attack)*(1+(o.morale-2)*.045)*(easy?(boss?1.07:1.18):1),(.86+rank*.065)*(easy?(boss?.92:.78):1)]
 const armor=(1-.12*o.armor)*(easy?(boss?.94:.82):1), maxEnemy=boss?[78,88,104,132][j-1]:Math.round(72+rank*14), units=[],tiles=[]
 const S={t:0,hp:[o.hp,maxEnemy],max:[o.maxHp,maxEnemy],flash:[0,0],kills:0,energy:mods.has("flux")?9:7,cd:[0,0,0,0,0,12*cool],phase:1,ward:mods.has("ward"),frozen:0,rootTime:0,rootLanes:[],frozenType:-1,shield:0,units,tiles,won:false,end:false,warning:null,enemy:0,launched:0,gain}
 const cell=(x,y)=>tiles[y*9+x]
 for(let row=0;row<5;row++)for(let c=0;c<9;c++)tiles.push({row,c,x:c+offset(row),y:(row-2)*dy,kind:0})
 const lanePool=[0,1,2,3,4];for(let a=0;a<4;a++){
  const row=lanePool.splice(Math.floor(rnd()*lanePool.length),1)[0]
  cell(3+Math.floor(rnd()*3),row).kind=a%2?-1:1
 }
 let nextWave=5.7, nextBlast=boss?[8.4,10,8,7][j-1]:17, id=0, wave=0, baseCD=[0,0]
 const interval=(boss?5.85:6.25)-.51*(j-1)+(easy?.65:0)
 function spawn(side,type,row){
  let d=types[type],m=side?1+rank*.055:1
  const p=cell(side?8:0,row), dir=side?-1:1
  let x=p.x
  for(let u of units)if(u.side===side&&u.row===row&&(u.x-x)*dir<.74)x=u.x-.74*dir
  let u={id:++id,side,type,row,x,y:p.y,dir,hp:d.hp*m,max:d.hp*m,flash:0,shot:0,used:false,reload:.4,boost:0}
  units.push(u)
  if(!side)S.launched++
  fx('spawn',u)
  return u
 }
 function scheduleWave(){
  const active=units.filter(u=>!u.side&&u.x<7.4)
  let threat=active[Math.floor(rnd()*active.length)], row=Math.floor(rnd()*5), k=Math.floor(rnd()*3)
  if(threat && rnd()<.52+rank*.06){
   row=threat.row
   if(rnd()<.18+.12*rank)k=(threat.type+1)%3
  }
  if(wave===0&&j===1)k=2
  spawn(1,k,row);wave++
 }
 scheduleWave()
 function damage(u,v) {
  if(u.hp<=0)return
  if(!u.side)v*=armor*(S.shield>0?.14:1)
  if(u.ghost)v*=1.15
  u.hp-=v;u.flash=.18
  if(u.hp<=0){
   if(u.side){
    S.kills++;hitBase(1,5,u);S.energy=Math.min(10,S.energy+.45)
    if(mods.has('heart')&&S.hp[0]>0&&S.hp[0]<S.max[0]){
     const n=Math.min(S.max[0]-S.hp[0],2);S.hp[0]+=n;fx('heal',{x:ENDS[0],y:0,n})
    }
   }
   fx('boom',u)
  }
 }
 function hitBase(i,v,p){
  if(!i)v*=armor*(S.shield>0?.08:1)
  S.hp[i]=Math.max(0,S.hp[i]-v);S.flash[i]=.24
  fx('base',{x:ENDS[i],y:0,side:i,from:p,n:v})
  protect()
 }
 function protect(){
  if(S.ward&&S.hp[0]>0&&S.hp[0]<S.max[0]*.4){
   S.ward=false;S.shield=Math.max(7,S.shield)
   fx('ward',{x:ENDS[0],y:0})
  }
 }
 function checkFinished(){
  if(!S.end && Math.min(...S.hp)<=0){S.end=true;S.won=S.hp[0]>0;fx('finish',{side:S.won?1:0,x:ENDS[S.won?1:0],y:0})}
 }
 // Guardians each issue their own visibly telegraphed order. All targets are board cells.
 function prepare(){
  const live=units.filter(u=>!u.side&&u.hp>0)
  if(!boss){
   let best=-1,tile
   for(let p of tiles){
    let score=rnd()*.4
    for(let u of live)if(dist(p,u)<1.5)score++
    if(score>best){best=score;tile=p}
   }
   if(best>=1)S.warning={...tile,time:3.3,total:3.3,kind:0}
  }else{
   const density=[0,1,2,3,4].map(row=>({row,n:live.filter(u=>u.row===row).length+rnd()*.5})).sort((a,b)=>b.n-a.n)
   const picks=density.slice(0,j===2?2:1).map(d=>d.row)
   const total=(j===3?5.6:4.2)+(easy?.7:0)
   const w={...cell(4,picks[0]),time:total,total,kind:j,rows:picks,marks:[]}
   if(j===1)w.marks=[cell(4,picks[0])]
   if(j===3){
    const pick=live.slice().sort((a,b)=>b.hp-a.hp)[0]
    w.type=pick?pick.type:0
   }
   if(j===4){
    const copies=live.slice().reverse()
    for(let k=0;k<S.phase;k++){
     let twin=copies[k],row=twin?4-twin.row:Math.floor(5*rnd())
     if(w.marks.some(m=>m.row===row))row=(row+2)%5
     w.marks.push({...cell(7,row),type:twin?twin.type:Math.floor(rnd()*3)})
    }
   }
   S.warning=w
  }
  if(S.warning)fx('warn',S.warning)
 }
 function interrupt(){
  if(!S.warning)return
  const w=S.warning;S.warning=null;S.energy=Math.min(10,S.energy+1)
  hitBase(1,4,w);fx('interrupt',w)
 }
 function resolve(){
  const w=S.warning
  S.warning=null
  const protectedByField=S.shield>0
  if(w.kind===0){
   for(const u of units)if(!u.side&&dist(w,u)<1.57)damage(u,(13+rank*3)*mult[1])
   fx('pulse',{...w,side:1})
  }
  if(w.kind===1){
   if(!protectedByField)S.energy=Math.max(0,S.energy-2)
   for(const u of units)if(!u.side&&u.row===w.row)damage(u,14*mult[1])
   hitBase(0,6,w)
   fx('toll',{...w,blocked:protectedByField})
  }
  if(w.kind===2){
   if(!protectedByField){S.rootLanes=w.rows;S.rootTime=4.6}
   for(const u of units)if(!u.side&&w.rows.includes(u.row))damage(u,10*mult[1])
   hitBase(0,5,w)
   fx('roots',{...w,blocked:protectedByField})
  }
  if(w.kind===3){
   S.frozen=5;S.frozenType=w.type
   hitBase(0,7,w)
   fx('freeze',w)
  }
  if(w.kind===4){
   for(const m of w.marks){
    const ghost=spawn(1,m.type,m.row)
    ghost.ghost=true;ghost.max*=.88;ghost.hp=ghost.max
   }
   fx('mirror',w)
  }
 }
 function locked(u){
  return !u.side&&((S.rootTime>0&&S.rootLanes.includes(u.row))||(S.frozen>0&&u.type===S.frozenType))
 }
 function canPulse(p){
  const targets=S.warning?.marks||[]
  return targets.some(m=>dist(m,p)<1.57)||S.units.some(u=>u.hp>0&&u.side&&dist(p,u)<1.57)
 }
 function order(k,p){
  if(S.end||S.cd[k]>.001)return false
  if(k<3){
   if(!p||S.energy<types[k].cost)return false
   if(units.some(u=>!u.side&&u.row===p.row&&u.x<offset(p.row)-.1))return false
   spawn(0,k,p.row);S.energy-=types[k].cost
   if(S.warning?.kind===3&&k!==S.warning.type){interrupt();checkFinished()}
   return true
  }
  if(k===3){
   if(!p||!canPulse(p))return false
   fx('pulse',p)
   if(S.warning?.marks?.length){
    S.warning.marks=S.warning.marks.filter(m=>dist(m,p)>=1.57)
    if(!S.warning.marks.length)interrupt()
   }
   for(let u of units)if(u.side&&dist(u,p)<1.57)damage(u,23*mult[0]*(mods.has('salvo')?1.55:1))
  } else if(k===4){S.shield=Math.max(S.shield,6);fx('shield',{})}
  else if(k===5&&o.perun){
   if(!units.some(u=>u.hp>0&&u.side)&&S.warning?.kind!==2&&!S.rootTime)return false
   for(let u of units)if(u.side&&u.hp>0){fx('bolt',u);damage(u,26*mult[0])}
   fx('perun',{})
   if(S.warning?.kind===2)interrupt()
   if(S.rootTime>0){S.rootTime=0;fx('unroot',{})}
  }
  else return false
  S.cd[k]=types[k].cd*cool;checkFinished();return true
 }
 function tick(dt){
  if(S.end)return
  S.t+=dt;S.energy=Math.min(10,S.energy+dt*gain)
  S.shield=Math.max(0,S.shield-dt)
  S.frozen=Math.max(0,S.frozen-dt)
  S.rootTime=Math.max(0,S.rootTime-dt)
  protect()
  if(final&&S.phase===1&&S.hp[1]/S.max[1]<=.55){
   S.phase=2;nextBlast=S.t+2.4;S.warning=null;fx('phase',{x:ENDS[1],y:0})
  }
  for(let i=3;i<6;i++)S.cd[i]=Math.max(0,S.cd[i]-dt)
  if(S.t>=nextWave){
   scheduleWave()
   nextWave=S.t+Math.max(2.6,interval-.008*S.t)*(.84+.32*rnd())
  }
  if(S.t>=nextBlast){
   prepare();nextBlast=S.t+(boss?[17.5,19,15,S.phase===1?13:10][j-1]:20)
  }
  if(S.warning&&(S.warning.time-=dt)<=0)resolve()
  for(const u of units){
   if(u.hp<=0)continue
   const {dir,row,side,type}=u, d=types[type], aim=1-side
   u.flash=Math.max(0,u.flash-dt);u.shot=Math.max(0,u.shot-dt);u.reload-=dt;u.boost=Math.max(0,u.boost-dt)
   if(locked(u))continue
   let enemy=null,bd=Infinity
   for(let v of units){
    if(v.side===side||v.hp<=0)continue
    const sep=dist(v,u)
    if(sep>d.range+.01)continue
    let w=sep+(v.row===row?0:.35)+(d.beats===v.type?-.27:0)
    if(w<bd){enemy=v;bd=w}
   }
   const reach=(cell(aim?8:0,row).x-u.x)*dir
   if(enemy||reach<=d.range-1.16){
    if(u.reload<=0){
     u.reload=d.delay;u.shot=.16
     let dmg=d.power*mult[side]*(u.boost>0?1.4:1)
     if(!side&&type===0&&mods.has('swarm'))dmg*=1.3
     if(side&&boss)dmg*=[1.3,1.7,1.96,1.28][j-1]
     if(side&&final&&S.phase===2)dmg*=1.14
     if(enemy){
      fx('shot',{from:u,to:enemy,side,type})
      damage(enemy,dmg*(enemy.type===type?1:d.beats===enemy.type?1.85:.67))
     }else{
      // Boss hull resists individual direct strikes. Destroy escorts and interrupt for full damage.
      hitBase(aim,dmg*(boss&&aim?.16:1),u)
     }
    }
   }else{
    let step=dt*d.speed*(u.boost>0?1.18:1)
    for(let v of units)if(v.side===side&&v.row===row&&v.hp>0&&v!==u){
     let dx=(v.x-u.x)*dir
     if(dx>0)step=Math.min(step,Math.max(0,dx-.76))
    }
    u.x+=step*dir
    if(!u.used){
     let t=cell(clamp(Math.round(u.x-offset(row)),0,8),row)
     if(t.kind&&Math.abs(t.x-u.x)<.3){
      u.used=true;fx('terrain',{...u,kind:t.kind})
      if(t.kind>0){u.boost=8;u.hp=Math.min(u.max,u.hp+6)}
      else damage(u,7)
     }
    }
   }
  }
  for(let i=0;i<=1;i++){
   S.flash[i]=Math.max(0,S.flash[i]-dt);baseCD[i]-=dt
   if(baseCD[i]>0)continue
   let v=null,b=2.3
   for(let u of units)if(i!==u.side&&u.hp>0){
    let a=Math.abs(u.x-(i?8:0))
    if(a<b){b=a;v=u}
   }
   if(v){
    fx('shot',{from:{x:ENDS[i],y:0},to:v,side:i,type:3})
    damage(v,(i?3.8+rank*.23:4.2)*mult[i]);baseCD[i]=i?1.5:1.35
   }
  }
  for(let n=units.length-1;n>=0;n--)if(units[n].hp<=0)units.splice(n,1)
  checkFinished()
 }
 return Object.assign(S,{order,tick,cell,canPulse,locked})
}
function paintVessel(ctx, side, chapter, boss, time, hpFraction, shieldFraction, damageFlash, ship='Vidra') {
  const end = side && chapter===4 && boss;
  const zora=!side && ship==='Zora', sokol=!side && ship==='Soko';
  const t = Number(time)||0, hp=Math.max(0,hpFraction), tau=Math.PI*2;
  const bright = end?'#ffe3a1':side?'#ff915a':'#79efff', hot=end?'#ffba38':side?'#fa471a':'#16a6da';
  const rim = end?'#ffcf7a':side?'#bd6d50':'#8db2bb';
  const armor=end?['#fff3cd','#eaae56','#7c481d','#31222a']:side?
    (chapter===3?['#d9c5bb','#ac8173','#623738','#302328']:['#eeaa78','#b75b3d','#6a3331','#371f2c']):
    zora?['#fff6d3','#edca84','#a37d4e','#544439']:sokol?['#b7e7ed','#829db1','#445268','#283548']:['#e5f4eb','#9bbac3','#597186','#27384c'];
  const dark=['#607483','#324452','#192538','#0b1322'], near='#07101c';
  // Cache the layered hull, leaving the engine plumes, rotating rings and damage response live.
  let c=ctx;
  function line(p,stroke,w=1){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.strokeStyle=stroke;c.lineWidth=w;c.stroke();
  }
  function poly(p,fill,edge=near,w=1.25){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
    c.fillStyle=fill;c.fill();if(edge&&w){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
  }
  function arc(x,y,r,fill,edge,w=1,a=0,b=tau) {
    c.beginPath();c.arc(x,y,r,a,b);
    if(fill){c.fillStyle=fill;c.fill()} if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  }
  function grad(x,y,X,Y,stops){
    const g=c.createLinearGradient(x,y,X,Y);stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g
  }
  function glow(x,y,r,col,opacity=1) {
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.29,col+'7d');g.addColorStop(1,col+'00');
    c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function both(fn){
    for(const s of [1,-1]){c.save();c.scale(1,s);fn(s);c.restore()}
  }
  function slit(x,y,X,Y,w=1.6){
    line([x,y,X,Y],hot+'60',w*3);line([x,y,X,Y],bright,w);
  }
  function drive(x,y,l,h){
    c.save();c.translate(x,y);c.scale(l/40,h/16);
    poly([0,-7,10,-7,15,-9,34,-7,40,0,34,7,15,9,10,7,0,7],grad(0,-8,0,8,dark));
    poly([8,-8,13,-9,36,-7,42,0,34,6,11,8,8,4],grad(0,-8,0,9,armor));
    poly([11,-3,31,-3,36,0,30,3,11,3],near);
    for(let i=0;i<4;i++)line([13+i*4,-2,15+i*4,2],i<2?bright:rim,1.7);
    line([13,-8,35,-6],armor[0],1.1);
    slit(0,-5,0,5,2.6);line([4,-5,4,5],near,2);
    c.restore();
  }
  const plumes=end?[]:side?[[-57,0,11],[-40,32,6],[-40,-32,6]]:[[-68,0,8],[-73,33,8],[-73,-33,8],[-59,71,4],[-59,-71,4]];
  function hull(){
    c.save();c.lineJoin='round';c.lineCap='round';
    if(!side) {
      if(zora){
        arc(-15,0,68,null,near,11);
        arc(-15,0,68,null,armor[1],7);
        arc(-15,0,68,null,bright,3);
        for(let k=0;k<12;k++){
          c.save();c.translate(-15,0);c.rotate(k*tau/12);
          poly([61,0,67,-5,76,0,67,5],armor[2],armor[0],1);
          c.restore();
        }
      }
      // Split, swept outriggers and a long porcelain spine.
      both(()=>{
        poly([-64,2,36,2,33,18,12,32,3,44,-8,47,-27,75,-44,85,-60,75,-42,44,-57,38],near,'#060e19',5);
        poly([-54,45,-29,25,16,28,8,39,-8,44,-21,62,-46,86,-55,86,-38,58],grad(-41,33,-20,58,dark),rim,.85);
        poly([-48,64,-37,38,1,39,-17,65,-48,87,-55,86],grad(-27,40,-46,78,armor));
        poly([-44,69,-32,54,-13,48,-20,58,-43,76],armor[3]);
        line([-41,75,-21,56,-10,53],armor[0],1.1);
        poly([-45,81,-14,59,-23,69,-46,85],hot,null);
        poly([-61,60,-51,57,-34,54,-39,70,-55,78,-65,74],near);
        drive(-59,71,24,10);
        poly([-50,66,-33,56,-23,56,-42,65],armor[0]);
        line([-54,87,-46,87,-62,92,-55,85],armor[1],1.7);
        poly([-47,13,-27,10,42,15,23,28,-28,46,-53,39],grad(0,12,2,44,dark));
        for(let j=0;j<5;j++)line([-39+j*5,16,-33+j*5,24],j===4?hot:'#608496',2.8);
        drive(-73,33,65,21);
        poly([-43,23,-8,22,4,29,4,37,-3,42,-26,42,-16,35,-12,29],grad(0,22,0,43,armor));
        poly([-18,26,-6,25,1,30,-3,34,-11,30],armor[3]);
        slit(-44,40,-26,40);
        line([-28,47,-4,43,8,38,22,38],armor[1],1.9);
        poly([-17,11,7,4,54,9,31,21,1,31,-8,26],grad(30,6,32,27,armor));
        poly([-9,14,6,12,3,17,-3,20],hot);
        line([40,15,16,22,8,22],armor[0],1.2);
        line([6,27,31,19,59,17],near,4.5);line([7,26,31,18,59,17],armor[1],2);
        slit(47,17,52,17);
        if(!sokol && !zora){
          poly([-55,24,-28,21,42,20,67,26,56,48,18,56,-22,57,-50,48],grad(0,20,0,57,armor),near,3);
          poly([-45,29,-7,28,-1,36,-6,49,-33,47,-45,43],grad(0,27,0,50,dark),armor[3],2);
          for(let k=0;k<6;k++)line([-39+k*5,31,-34+k*5,44],k===4?hot:armor[1],2);
          poly([0,25,42,25,58,30,53,40,31,43,17,39,4,43],grad(0,22,0,44,armor),near,2);
          line([44,25,40,44,35,51],'#a25846',6);
          slit(6,49,27,48,2.1);slit(61,27,54,42,3);
        }
        if(zora){
          poly([-42,23,41,20,66,29,23,43,-32,41],grad(0,21,0,41,armor),near,2);
          line([-31,33,29,31,51,29],near,5);
          slit(-24,33,24,31,2.6);
          arc(4,31,9,near,armor[0],1.6); arc(4,31,5,hot,bright,1.5);
        }
      });
      poly([-69,-12,-40,-19,6,-15,49,-11,81,-2,81,2,49,11,6,15,-40,19,-69,12],grad(0,-18,0,18,dark),near,3);
      drive(-68,0,45,23);
      both(()=>{
        poly([-36,8,-17,4,36,0,80,2,48,10,23,11,3,15,-25,16],grad(1,1,1,16,armor));
        line([79,2,47,8,23,9],armor[0],1.2);
        poly([44,1,68,1,57,5,43,6],hot,null);
        line([4,11,0,4,-7,5],near,1.45);
        slit(-13,12,-5,12);
      });
      poly([-40,-6,-26,-11,-9,-9,19,-8,36,0,19,8,-9,9,-26,11,-40,6],grad(0,-10,0,10,armor));
      poly([-16,-5,-7,-7,19,-5,29,0,19,5,-7,7,-16,5],grad(-4,-6,1,6,['#56bdcd','#184158','#0a203b']),near,2.6);
      line([3,-5,18,-4,24,-1],bright,1.65);
      line([-1,-6,2,0,-1,6],near,2.25);
      poly([-40,-3,-29,-7,-19,-4,-12,0,-19,4,-29,7,-40,3],dark[2]);
      slit(-36,0,-23,0,2.4);
    } else if(!end) {
      // A pair of inward curving, segmented mandibles around a furnace.
      both(()=>{
        poly([-48,4,-40,32,-12,73,23,78,55,61,77,25,43,43,26,42,12,23,22,6],near,near,5);
        poly([-44,12,-41,41,-15,75,12,81,39,69,7,60,-10,30,-15,8],grad(-48,50,-5,22,dark),rim,1);
        drive(-40,32,34,15);
        poly([-30,42,-9,25,15,40,37,50,61,39,51,65,21,77,-4,72],grad(-12,36,20,72,armor));
        poly([-26,51,-3,64,17,70,3,71,-13,65],armor[3]);
        poly([-31,19,-23,47,-9,51,-3,35,-8,9],grad(-35,22,3,19,armor));
        for(let j=0;j<4;j++)line([-23+j*3,34+j*3,-16+j*3,30+j*3],j===2?bright:near,2.1);
        line([-7,31,13,56,34,56,49,50],near,6);
        slit(-5,32,13,54);slit(15,55,33,55);slit(37,55,48,50);
        poly([9,60,42,56,77,26,62,56,37,76,14,79],grad(36,50,52,70,armor));
        poly([37,69,62,49,78,25,60,60,37,76],armor[0],null);
        line([16,62,35,61,53,53],armor[3],2);
        poly([-2,27,13,19,33,45,24,42],grad(2,36,16,25,armor));
        slit(15,25,27,40);
        if(boss){
          poly([-34,39,-21,47,-2,79,20,90,-16,84,-37,67],grad(-36,71,-6,64,armor));
          line([-34,59,-11,81,5,85],bright,1.2);
          poly([-28,12,-48,31,-56,66,-56,19],grad(-53,13,-38,27,dark),rim);
        }
        if(chapter>1){
          poly([4,10,21,14,53,27,31,28,8,23],grad(13,10,23,31,armor));
          slit(21,21,35,24);
        }
      });
      drive(-57,0,55,28);
      arc(-8,0,27,grad(-24,-25,15,25,armor),near,3);
      arc(-8,0,21,near,armor[3],3);
      arc(-8,0,16,armor[3],bright,1.4);
      both(()=>poly([-43,8,-25,21,1,29,-23,33,-37,29],grad(-29,12,-37,30,armor)));
    } else {
      // Narcissus — black mirror set within a broken solar crown.
      arc(0,0,74,'#291d2c',near,4);
      arc(0,0,73,null,armor[2],5);
      arc(0,0,68,null,bright,1.3);
      for(let i=0;i<12;i++){
        c.save();c.rotate(i*tau/12);
        let r=(i===3||i===9)?94:i%2?82:76;
        poly([35,-8,59,-15,71,-13,r,0,71,13,59,15,35,8],grad(48,-11,70,10,armor),near,3);
        poly([46,-6,62,-9,r-3,0,67,3,56,6],grad(43,0,82,0,['#211725','#592620','#290e19']),near,1);
        slit(62,0,72,0);
        poly([44,-5,57,-7,65,0,56,7,44,5],grad(60,-4,51,6,armor));
        line([51,0,59,0],near,1.5);
        c.restore();
      }
      arc(0,0,50,near,armor[2],4);arc(0,0,48,null,bright,1.3);
      arc(0,0,39,grad(-20,-30,23,36,armor));arc(0,0,35,'#140c19');
    }
    c.restore();
  }
  const key=side?(end?'n':chapter+(boss?'b':'e')):('p'+ship);
  const atlas=paintVessel.atlas||(paintVessel.atlas={});
  if(!atlas[key] && typeof OffscreenCanvas!=='undefined'){
    const img=new OffscreenCanvas(600,600);
    c=img.getContext('2d');
    if(c){c.scale(3,3);c.translate(100,100);hull();atlas[key]=img;}
    c=ctx;
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  glow(0,0,108,'#000510',.76);
  c.save();c.globalCompositeOperation='lighter';
  for(const [x,y,h] of plumes){
    let l=h*(3.3+.38*Math.cos(19*t+y)+.19*Math.sin(37*t-y))*(hp>.2?1:.64);
    poly([x,y-h,x-l*1.3,y,x,y+h],grad(x,y,x-l,y,[bright+'ce',hot+'66',hot+'00']),null);
    glow(x-3,y,h*2.8,hot,.65);
    poly([x,y-h*.56,x-l*.85,y,x,y+h*.56],grad(x,y,x-l,y,['#ffffff',bright+'9d',hot+'00']),null);
  }
  c.restore();
  if(atlas[key])c.drawImage(atlas[key],-100,-100,200,200);else hull();
  if(side) {
    c.save();if(!end)c.translate(-8,0);
    const r=end?33:14;
    if(end) {
      c.save();c.rotate(-t*.19);
      for(let i=0;i<30;i++){
        arc(0,0,44,null,i%5===0?'#fffde6':bright,i%5===0?4.6:1.35,0,.105);c.rotate(tau/30)
      }
      c.restore();
      c.save();c.rotate(t*.13);
      for(let i=0;i<8;i++){
        arc(0,0,88,null,bright,.95,0,.58);
        arc(88,0,2.1,bright);
        glow(88,0,9,hot,.84);
        c.rotate(tau/8)
      }
      c.restore();
    }
    arc(0,0,r,'#090615',bright,1.3);
    c.save(); c.rotate(t*.65);
    for(let i=0;i<3;i++){
      arc(0,0,r*.8,null,hot,1.9,0,1.5);c.rotate(tau/3)
    }
    c.restore();
    glow(0,0,r*1.6,hot,.7+.22*Math.sin(2.95*t));
    c.save();c.scale(.81+.12*Math.sin(t*3),1);
    poly([-r*.41,0,0,-r*.76,r*.41,0,0,r*.76],bright,hot,1.5);
    poly([-r*.18,0,0,-r*.6,r*.18,0,0,r*.6],near,null);
    arc(1,-2,r*.13,'#fffdec');c.restore();c.restore();
  } else {
    glow(8,0,18,hot,.42+.18*Math.sin(t*3));
    both(()=>{glow(-43,40,10,bright,.5+.4*Math.sin(t*4));});
  }
  if(hp<.55){
    for(let j=0;j<(hp<.22?4:2);j++){
      const x=[-39,14,-6,-29][j],y=[-28,13,29,-5][j];
      glow(x,y,13+5*Math.sin(j+18*t),'#fe591d',.88);
      for(let i=0;i<5;i++){
        const f=(t*1.45+j*.56+i/5)%1;
        arc(x-f*45,y+f*11*Math.sin(i*7+j),1.6*(1-f),'#ffdb75');
      }
    }
  }
  if(zora) {
    for(let k=0;k<6;k++){
      let start=t*.35+k*tau/6;
      arc(-15,0,79,null,bright,1.7,start,start+.32);
    }
    glow(-8,0,22,hot,.4);
  }
  if(shieldFraction>0) {
    const q=Math.min(1,shieldFraction);
    c.save();c.globalAlpha*=.46+.5*q;
    arc(0,0,111,hot+'24',bright,1.5);
    for(let i=0;i<6;i++){arc(0,0,107,null,bright,2.2,t*.37+i*tau/6,t*.37+i*tau/6+.85*q)}
    c.restore();
  }
  if(damageFlash>0) {
    c.save();c.globalAlpha*=Math.min(1,damageFlash);
    c.globalCompositeOperation='lighter';
    glow(0,0,98,'#ff6f43',.89);glow(16,0,55,'#fff1e8',.85);
    c.restore();
  }
  c.restore();
}

const iconPaths=[
'M3 14 24 7 17 14 24 21Z M6 8 14 8 6 11Z M6 20 14 20 6 17Z',
'M4 6H18L23 10H4ZM4 22H18L23 18H4ZM7 12H17V16H7ZM17 14H26',
'M3 14 8 6 13 9 9 14 13 19 8 22ZM15 14 20 8 25 14 20 20Z',
'M2 14H8 M20 14H26 M14 2V8 M14 20V26 M14 5A9 9 0 1 0 14.1 5 M14 12A2 2 0 1 0 14.1 12',
'M14 3 23 7V13Q23 20 14 25Q5 20 5 13V7ZM14 7V20',
'M18 2 6 16H13L10 26 23 11H15Z',
'M8 4 23 14 8 24Z','M8 5V23M20 5V23','M4 7H24M4 14H24M4 21H24','M8 8C8 1 21 1 21 8C21 14 14 13 14 18M14 23V24'
]
const ico=k=>'<svg viewBox="0 0 28 28" fill="'+(k===6?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k===7?4:2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+iconPaths[k]+'"/></svg>'
const hudStyle=[
'#sb-ui{--ally:#78f5f0;--foe:#ff915b;--bone:#f7f5e9;--gold:#ffde95;--ink:#070f1b;--frame:#647e8c66;--wide:1.4rem;--small:.875rem;--space:clamp(7px,1.2vw,18px);--body:"DM",Arial,sans-serif;--big:"Barlow","Arial Narrow",sans-serif;--tiny:"Mono",monospace;position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;isolation:isolate;overflow:hidden;user-select:none;background:#061321;color:var(--bone);font:400 1rem var(--body);letter-spacing:normal;text-transform:none;line-height:1.3;text-align:left}',
'#sb-ui *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
'#sb-ui [hidden]{display:none!important}',
'#sb-ui button{background:#0a1926;border:1px solid var(--frame);display:flex;align-items:center;justify-content:center;gap:6px;padding:0;margin:0;min-width:0;min-height:0;width:auto;height:auto;color:inherit;font:inherit;letter-spacing:inherit;border-radius:2px;cursor:pointer;touch-action:manipulation;transition:color .16s,background .16s,border-color .16s;text-transform:none;box-shadow:none}',
'#sb-ui button:is(:hover,:focus-visible){border-color:var(--ally);background-color:#143346}#sb-ui button:active{filter:brightness(1.3)}',
'#sb-ui svg{width:23px;height:23px;flex-shrink:0}',
'#sb-ui .sb-back{position:absolute;inset:0;background-size:cover;background-position:center;z-index:-2;filter:saturate(.65)}',
'#sb-ui:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#060f1bfa,#060f1b7d 27%,#030d1c90 68%,#060f1bfa),linear-gradient(90deg,#032c3f80,#040d1a70 30% 70%,#42170980)}',
'#sb-ui .sb-top{display:grid;grid-template-columns:2.8rem 1fr auto 1fr 2.8rem;align-items:center;gap:var(--space);padding:max(10px,env(safe-area-inset-top,0px)) max(var(--space),env(safe-area-inset-right,0px)) 10px max(var(--space),env(safe-area-inset-left,0px));background:linear-gradient(#040d14e8,#091724d4);border-bottom:1px solid var(--frame)}',
'#sb-ui .sb-portrait{display:flex;align-items:center;gap:var(--space);min-width:0;color:var(--ally)}#sb-ui .sb-portrait.red{color:var(--foe);flex-direction:row-reverse}',
'#sb-ui .sb-art{width:clamp(60px,9vw,155px);height:auto;aspect-ratio:1.9;object-fit:contain;flex-shrink:0;mix-blend-mode:screen}#sb-ui .red .sb-art{transform:scaleX(-1)}',
'#sb-ui .sb-stats{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;flex:1 1 0;min-width:0;gap:4px;overflow:hidden}',
'#sb-ui .red .sb-stats{flex-direction:row-reverse}',
'#sb-ui .sb-name{font:700 var(--wide)/1.2 var(--big);letter-spacing:.055em;text-transform:uppercase;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;flex:1 0 1px}#sb-ui .red .sb-name{text-align:right}',
'#sb-ui .sb-hp{font:400 var(--small)/1 var(--tiny);color:var(--bone);white-space:nowrap}',
'#sb-ui .sb-bar{flex:0 0 100%;position:relative;height:9px;background:#8399ab2e;mask-image:repeating-linear-gradient(90deg,black 0 calc(5% - 1px),transparent calc(5% - 1px) 5%)}',
'#sb-ui .sb-bar i{background:currentColor;display:block;height:100%;width:100%;transition:transform .2s;transform-origin:left}#sb-ui .red .sb-bar i{transform-origin:right}',
'#sb-ui .sb-clock{display:flex;flex-direction:column;align-items:center;gap:4px;color:#b7ceda;font:400 .8125rem/1 var(--tiny);letter-spacing:.05em}',
'#sb-ui .sb-pause{width:9rem;height:40px;color:var(--bone);font:700 1.125rem var(--big);text-transform:uppercase;letter-spacing:.05em}#sb-ui .sb-pause.go{background:var(--gold);color:#162335;border:1px solid var(--gold)}',
'#sb-ui .sb-pause svg{width:17px;height:17px}#sb-ui .sb-menu{width:100%;aspect-ratio:1;justify-self:center}',
'#sb-ui .sb-canvas{width:100%;height:100%;display:block;cursor:crosshair;touch-action:none;min-width:0;min-height:0}',
'#sb-ui .sb-foot{background:linear-gradient(#06142280,#040c17f7 30%);padding:0 max(12px,env(safe-area-inset-right,0px)) max(clamp(10px,1.6vh,28px),env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));text-align:center}',
'#sb-ui .sb-guide{font:400 1rem/1.28 var(--body);padding:6px 4px 10px;min-height:2.35em;color:var(--bone);text-shadow:0 1px 6px #030814}',
'#sb-ui .sb-console{display:flex;max-width:1100px;margin:0 auto;gap:clamp(5px,1vw,15px);align-items:stretch}',
'#sb-ui .sb-supply{display:flex;flex-direction:column;justify-content:center;gap:7px;width:16%;font:400 var(--small) var(--tiny);text-transform:uppercase;color:var(--ally)}',
'#sb-ui .sb-supply>div{display:flex;justify-content:space-between;gap:3px;align-items:baseline}',
'#sb-ui .sb-supply strong{font:700 1.45rem/1 var(--big);color:var(--bone)}',
'#sb-ui .sb-supply .sb-bar{flex:0 0 12px;mask-image:repeating-linear-gradient(90deg,black 0 calc(10% - 2px),transparent calc(10% - 2px) 10%)}',
'#sb-ui .sb-tray{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;flex:1;min-width:0}#sb-ui .sb-tray.power{flex:.88}',
'#sb-ui .sb-slot{position:relative;overflow:hidden;flex-direction:column;align-items:center;gap:3px;padding:8px 0;background:linear-gradient(155deg,#162c3bde,#091621f0);font:700 1.19rem/1.06 var(--big);letter-spacing:.04em;text-transform:uppercase}',
'#sb-ui .sb-slot svg{height:34px;width:34px;color:var(--ally)}#sb-ui .power svg{color:var(--gold)}',
'#sb-ui .sb-slot.active{border:1px solid var(--ally);background:linear-gradient(160deg,#144353,#0d2739);box-shadow:inset 0 -3px var(--ally)}#sb-ui .power .active{border-color:var(--gold);box-shadow:inset 0 -3px var(--gold)}',
'#sb-ui .sb-slot>i{position:absolute;top:8px;left:9px;color:#95aebe;font:400 .75rem var(--tiny)}',
'#sb-ui .sb-cost{position:absolute;top:7px;right:9px;color:var(--ally);font:700 1.05rem var(--body)}',
'#sb-ui .sb-slot.defer{color:#97a6b1}#sb-ui .sb-slot.defer svg{opacity:.43}#sb-ui .sb-slot.defer .sb-cost{color:#eab38c}',
'#sb-ui .sb-slot .sb-cool{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;color:var(--bone);font:400 1rem var(--tiny);letter-spacing:0;background:linear-gradient(0deg,#08111bb0,#08111b77);padding-bottom:1.5rem}',
'#sb-ui .sb-overlay{position:absolute;z-index:5;inset:0;background:#030b14d9;display:grid;place-items:center;padding:15px;overflow:auto;overscroll-behavior:contain}',
'#sb-ui .sb-dialog{width:min(100%,460px);border:1px solid #739eac70;box-shadow:0 22px 95px #0009;background:linear-gradient(145deg,#112b38,#09131e 62%);padding:clamp(17px,3vw,32px)}',
'#sb-ui .sb-dialog p{color:#c4d7da;margin:0 0 1em;font:400 1rem/1.42 var(--body)}#sb-ui .sb-dialog b{color:var(--ally)}',
'#sb-ui .sb-dialog strong{display:block;margin:0 0 15px;color:var(--bone);font:700 2rem/1 var(--big);letter-spacing:.04em;text-transform:uppercase}',
'#sb-ui .sb-dialog button{width:100%;padding:11px;font:700 1rem var(--body);margin-top:10px}#sb-ui .sb-dialog button.first{background:var(--ally);color:var(--ink)}',
'@media(max-width:920px){#sb-ui .sb-art{display:none}#sb-ui .sb-top{grid-template-columns:40px 1fr auto 1fr 40px}#sb-ui .sb-supply{width:18%}#sb-ui .sb-slot>i{display:none}#sb-ui .sb-pause{width:7rem}#sb-ui .sb-cost{font-size:.88rem;right:6px}}',
'@media(max-width:730px){#sb-ui{--wide:1.125rem;--small:.8rem}#sb-ui .sb-console{display:grid;grid-template-columns:1fr 1fr;gap:8px}#sb-ui .sb-supply{grid-column:1/-1;flex-direction:row;align-items:center;width:100%;gap:12px}#sb-ui .sb-supply .sb-bar{flex:1 0 auto;height:7px}#sb-ui .sb-supply>div{gap:9px}#sb-ui .sb-supply strong{font:400 .875rem var(--tiny)}#sb-ui .sb-tray{gap:3px}#sb-ui .sb-slot{font-size:.98rem;letter-spacing:.01em}#sb-ui .sb-slot svg{height:26px;width:26px}#sb-ui .sb-top{grid-template-columns:34px 1fr auto 1fr 34px}#sb-ui .sb-pause{width:6.1rem;font-size:1rem;gap:3px}#sb-ui .sb-guide{font-size:.92rem}#sb-ui .sb-slot .sb-cool{font-size:.9rem;padding-bottom:1.1rem}}',
'@media(max-width:580px){#sb-ui{--space:6px}#sb-ui .sb-stats{display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:3px}#sb-ui .red .sb-stats{justify-items:end}#sb-ui .sb-name{max-width:100%}#sb-ui .sb-bar{order:1;width:100%;height:5px}#sb-ui .sb-hp{order:2}#sb-ui .sb-clock{font-size:.75rem}#sb-ui .sb-pause{width:5.6rem;font-size:.96rem}#sb-ui .sb-foot{padding-left:6px;padding-right:6px}#sb-ui .sb-slot{font-size:clamp(.75rem,3.6vw,1rem);letter-spacing:0;padding:8px 0}#sb-ui .sb-guide{height:3.4em;padding:5px 2px 7px;display:flex;align-items:center;justify-content:center;font-size:.875rem}#sb-ui .sb-cost{font-size:.81rem;top:3px;right:4px}#sb-ui .sb-tray:not(.power) svg{margin-right:9px}}',
'@media(max-height:550px){#sb-ui{--wide:1.12rem;--small:.78rem;--space:7px}#sb-ui .sb-top{padding-top:4px;padding-bottom:4px;grid-template-columns:34px 1fr auto 1fr 34px}#sb-ui .sb-menu svg{width:18px;height:18px}#sb-ui .sb-pause{height:34px;font-size:1rem}#sb-ui .sb-clock{flex-direction:row;gap:9px}#sb-ui .sb-art{display:none}#sb-ui .sb-bar{height:5px}#sb-ui .sb-foot{padding-bottom:max(5px,env(safe-area-inset-bottom,0px))}#sb-ui .sb-guide{font-size:.84rem;min-height:0;padding:2px 3px 4px}#sb-ui .sb-slot{padding:5px 0;font-size:.93rem;gap:0}#sb-ui .sb-slot svg{width:22px;height:22px}#sb-ui .sb-slot>i{display:none}#sb-ui .sb-supply{gap:3px}#sb-ui .sb-slot .sb-cool{font-size:.84rem;padding-bottom:1rem}#sb-ui .sb-cost{font-size:.8rem;top:3px;right:5px}}',
'@media(max-height:550px) and (max-width:730px){#sb-ui .sb-clock span{display:none}#sb-ui .sb-console{display:flex}#sb-ui .sb-supply{display:flex;flex-direction:column;width:16%;justify-content:center}#sb-ui .sb-supply span{display:none}#sb-ui .sb-supply .sb-bar{flex:0 0 7px;width:100%}#sb-ui .sb-slot{font-size:.82rem}}'
].join('')+`
#sb-ui .sb-clock>div{display:flex;align-items:center;gap:10px}
#sb-ui .sb-clock .sb-speed{width:48px;min-height:26px;color:#d8eef0;font:400 .9rem var(--tiny);letter-spacing:0;border-color:#7bb8c955;position:relative}
#sb-ui .sb-speed[aria-pressed=true]{color:var(--gold);border-color:#ffde9580;background:#483625}
#sb-ui .sb-hp{font-variant-numeric:tabular-nums}
#sb-ui .sb-hp.critical{color:#ff9875}
#sb-ui .sb-stats:has(.critical) .sb-bar{color:#fc805f}
#sb-ui .sb-bar i{transition:transform .15s linear}
#sb-ui .sb-supply .sb-bar{height:11px;flex-basis:11px}
#sb-ui .sb-supply .sb-bar i{transition:none;background:linear-gradient(90deg,#37bcdb,#8af9ee)}
#sb-ui .sb-slot{border-radius:3px;background:linear-gradient(160deg,#152938f0,#071421fa);overflow:hidden}
#sb-ui .sb-slot.defer:not(.active){color:#bdc8cc}
#sb-ui .sb-slot .sb-cool{background:linear-gradient(to top,#05111bd4,#05101acd);color:#ffe7bd}
#sb-ui .sb-slot .sb-cool:after{content:"";position:absolute;left:0;bottom:0;right:0;height:3px;background:var(--gold);transform-origin:left;transform:scaleX(var(--fill,0))}
#sb-ui .sb-slot.counter{border-color:#ffde95;box-shadow:inset 0 0 18px #ffd18240,inset 0 3px var(--gold)}
#sb-ui .sb-slot.powered{background:#1c4054}
#sb-ui .sb-slot.iced{border-color:#96cdf6;background:#142842}
#sb-ui .sb-guidance{width:min(100%,1100px);margin:0 auto 3px;position:relative;isolation:isolate}
#sb-ui .sb-telegraph{position:absolute;top:0;left:0;right:0;height:3px;z-index:-1;transform-origin:center;transform:scaleX(0);background:var(--foe);box-shadow:0 1px 12px #ff561cdb}
#sb-ui .sb-guidance.warning{background:linear-gradient(90deg,transparent,#482119d9 20%,#482119d9 80%,transparent)}
#sb-ui .sb-guide{display:flex;justify-content:center;align-items:center;padding:7px 3px}
#sb-ui .sb-slot svg{filter:drop-shadow(0 0 5px #7edff12b)}
#sb-ui .sb-slot.active svg{filter:drop-shadow(0 0 5px #42c6e980)}
#sb-ui .sb-dialog{margin:auto}
#sb-ui .sb-overlay{align-items:safe center;justify-items:center}
@media(max-width:730px) and (min-height:551px){
 #sb-ui .sb-clock>div{gap:6px}
 #sb-ui .sb-clock .sb-speed{width:43px;min-height:28px}
 #sb-ui .sb-supply .sb-bar{height:9px;flex:1 1 0;min-width:0;width:auto}
 #sb-ui .sb-supply>div:first-child{flex:0 0 auto;white-space:nowrap}
 #sb-ui .sb-guide{font-size:clamp(.805rem,3.5vw,.93rem);min-height:3.4em}
}
@media(max-width:350px){
 #sb-ui .sb-top{grid-template-columns:30px 1fr auto 1fr 30px;gap:4px}
 #sb-ui .sb-pause{width:5rem}
 #sb-ui .sb-name{font-size:1rem}
 #sb-ui .sb-hp{font-size:.72rem}
}
@media(max-height:550px){
 #sb-ui .sb-clock .sb-speed{height:34px;width:40px}
 #sb-ui .sb-clock span{display:none}
 #sb-ui .sb-guide{padding:4px 2px 1px;font-size:.835rem;line-height:1.2}
 #sb-ui .sb-supply .sb-bar{flex:0 0 7px}
 #sb-ui .sb-dialog{padding:14px 20px}
 #sb-ui .sb-dialog p{font-size:.95rem}
 #sb-ui .sb-dialog button{padding:9px}
}
@media(max-height:550px) and (max-width:730px){
 #sb-ui .sb-clock{gap:4px}
 #sb-ui .sb-supply .sb-bar{height:7px;flex:1 1 0;min-width:0;width:auto}
 #sb-ui .sb-supply>div:first-child{flex:0 0 auto;white-space:nowrap}
 #sb-ui .sb-clock .sb-speed{width:34px}
 #sb-ui .sb-slot{font-size:clamp(.67rem,2.09vw,.88rem)}
 #sb-ui .sb-stats{flex-wrap:nowrap;flex-direction:column!important;align-items:stretch}
 #sb-ui .red .sb-hp{text-align:right}
 #sb-ui .sb-stats .sb-name{flex:none}
 #sb-ui .sb-stats .sb-bar{flex:none;height:5px}
 #sb-ui .sb-stats .sb-hp{font-size:.72rem}
}
/* Compact fleet dashboard. Keep targets thumb-sized and the board stable as notices change. */
#sb-ui .sb-slot[data-slot="0"],#sb-ui .sb-slot[data-slot="1"],#sb-ui .sb-slot[data-slot="2"],#sb-ui .sb-slot[data-slot="3"]{touch-action:none;-webkit-touch-callout:none}
#sb-ui .sb-slot .sb-cool{bottom:auto;height:calc(100% - 1.45rem);padding:0;background:#05101bf2}
#sb-ui .sb-slot .sb-cool:after{height:2px}
#sb-ui .sb-slot .sb-cost{font-variant-numeric:tabular-nums}
#sb-ui .sb-overlay{padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}
#sb-ui .sb-dialog button{min-height:44px}
#sb-ui .sb-canvas{-webkit-touch-callout:none;align-self:stretch;justify-self:stretch}
@media(max-width:730px), (max-height:550px){
 #sb-ui .sb-top{padding-top:max(4px,env(safe-area-inset-top));padding-bottom:5px;gap:5px;grid-template-columns:42px minmax(0,1fr) auto minmax(0,1fr) 42px}
 #sb-ui .sb-menu,#sb-ui .sb-pause,#sb-ui .sb-clock .sb-speed{height:42px}
 #sb-ui .sb-clock .sb-speed{width:44px;font-size:1rem}
 #sb-ui .sb-menu svg{width:21px;height:21px}
 #sb-ui .sb-slot{min-height:50px}
 #sb-ui .sb-slot .sb-cool{font-size:.88rem;padding:0}
 #sb-ui .sb-tray.power .sb-slot.defer svg{visibility:hidden}
 #sb-ui .sb-tray.power .sb-slot .sb-cool{height:1.72em;inset:calc(50% - .72em) 0 auto;transform:translateY(-50%);background:transparent}
 #sb-ui .sb-tray.power .sb-slot .sb-cool:after{left:9%;right:9%;bottom:0}
 #sb-ui .sb-slot:not(.power) .sb-cost{line-height:1;top:4px;right:4px}
 #sb-ui .sb-guide{line-height:1.19}
 #sb-ui .sb-foot{padding-left:max(6px,env(safe-area-inset-left));padding-right:max(6px,env(safe-area-inset-right));padding-bottom:max(6px,env(safe-area-inset-bottom))}
 #sb-ui .sb-supply strong{font:400 .9rem var(--tiny);text-align:right;min-width:7ch;white-space:nowrap}
 #sb-ui .sb-supply .sb-bar{height:9px}
 #sb-ui .sb-slot svg{filter:none}
}
@media(max-width:730px) and (orientation:portrait){
 #sb-ui .sb-top{grid-template-columns:44px repeat(4,minmax(0,1fr)) 44px;row-gap:5px;padding-bottom:7px}
 #sb-ui .sb-clock{grid-column:2/6;grid-row:1;flex-direction:row;gap:7px}
 #sb-ui .sb-clock>div{gap:8px}
 #sb-ui .sb-clock span{display:inline;font-size:clamp(12px,3.6vw,15px);letter-spacing:0}
 #sb-ui .sb-pause{flex:1;letter-spacing:.025em;font-size:1.05rem}
 #sb-ui .sb-menu{width:44px}
 #sb-ui .sb-menu:first-child{grid-column:1;grid-row:1}
 #sb-ui .sb-menu:last-child{grid-column:6;grid-row:1}
 #sb-ui .sb-portrait{grid-row:2;grid-column:1/4;padding-right:3px}
 #sb-ui .sb-portrait.red{grid-column:4/7;padding:0 0 0 3px}
 #sb-ui .sb-portrait .sb-stats{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 4px;align-items:baseline;justify-items:stretch}
 #sb-ui .sb-portrait .sb-name{font-size:clamp(15px,4.5vw,19px);line-height:1.04;letter-spacing:.02em;grid-row:1}
 #sb-ui .sb-portrait .sb-stats .sb-hp{font:400 clamp(12px,3.3vw,14px)/1 var(--tiny);grid-row:1;order:0;letter-spacing:-.025em}
 #sb-ui .red .sb-stats{grid-template-columns:auto minmax(0,1fr)}
 #sb-ui .red .sb-name{grid-column:2}
 #sb-ui .red .sb-hp{grid-column:1}
 #sb-ui .sb-portrait .sb-stats .sb-bar{grid-column:1/-1;grid-row:2;height:7px}
 #sb-ui .sb-console{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #sb-ui .sb-console .sb-supply{grid-column:1/-1;flex-direction:row;align-items:center;width:100%;gap:9px;font-size:.8rem}
 #sb-ui .sb-console .sb-supply span{display:inline}
 #sb-ui .sb-console .sb-supply .sb-bar{flex:1 1 0;min-width:0;width:auto}
 #sb-ui .sb-guide{height:3.2em;min-height:0;padding:4px 0 2px;font-size:clamp(13px,3.6vw,15px)}
 #sb-ui .sb-slot{padding:5px 0;gap:3px;min-height:clamp(54px,8vh,68px);font-size:clamp(12px,3.7vw,16px);letter-spacing:0}
 #sb-ui .sb-slot svg{width:clamp(23px,6.8vw,30px);height:clamp(23px,6.8vw,30px)}
 #sb-ui .sb-tray:not(.power) svg{margin-right:10px}
 #sb-ui .sb-slot .sb-cost{font-size:14px}
 #sb-ui .sb-slot[data-slot="2"]>span{letter-spacing:-.022em}
}
@media(orientation:landscape) and (max-height:550px){
 #sb-ui .sb-top{padding-top:max(3px,env(safe-area-inset-top));padding-bottom:3px}
 #sb-ui .sb-clock{gap:5px}
 #sb-ui .sb-pause{width:clamp(82px,16vw,108px)}
 #sb-ui .sb-console{display:flex;gap:6px}
 #sb-ui .sb-console .sb-supply{flex-direction:column;align-items:stretch;width:clamp(76px,15vw,146px);gap:5px}
 #sb-ui .sb-supply>div:first-child{justify-content:center}
 #sb-ui .sb-console .sb-supply .sb-bar{flex:0 0 8px;width:100%}
 #sb-ui .sb-console .sb-supply span{display:none}
 #sb-ui .sb-supply strong{min-width:0}
 #sb-ui .sb-portrait .sb-stats{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:2px 3px}
 #sb-ui .sb-portrait .sb-stats .sb-name{font-size:clamp(15px,2.6vw,18px);letter-spacing:.02em;max-width:100%;grid-row:1}
 #sb-ui .sb-portrait .sb-stats .sb-hp{font-size:12px;grid-row:1;letter-spacing:-.035em}
 #sb-ui .red .sb-stats{grid-template-columns:auto minmax(0,1fr)}
 #sb-ui .red .sb-name{grid-column:2}
 #sb-ui .red .sb-hp{grid-column:1}
 #sb-ui .sb-portrait .sb-stats .sb-bar{grid-column:1/-1;height:7px}
 #sb-ui .sb-guide{height:25px;min-height:0;font-size:clamp(12px,2.25vw,14px);padding:4px 0 0}
 #sb-ui .sb-slot{min-height:48px;padding:4px 0;font-size:clamp(13px,2.2vw,16px)}
 #sb-ui .sb-tray:not(.power) svg{margin-right:8px}
 #sb-ui .sb-slot .sb-cool{height:calc(100% - 1.25rem)}
}
@media(orientation:landscape) and (max-height:550px) and (max-width:650px){
 #sb-ui .sb-portrait .sb-stats,#sb-ui .red .sb-stats{grid-template-columns:minmax(0,1fr);justify-items:stretch;gap:2px}
 #sb-ui .sb-portrait .sb-stats .sb-name{grid-column:1;line-height:1.05}
 #sb-ui .sb-portrait .sb-stats .sb-hp{grid-row:3;grid-column:1}
 #sb-ui .sb-portrait .sb-stats .sb-bar{grid-row:2;height:5px}
}
`
function markup(o){
 const badge=i=>'<div class="sb-portrait '+(i?'red':'')+'"><img class="sb-art" alt=""><div class="sb-stats"><span class="sb-name"></span><span class="sb-hp"></span><div class="sb-bar"><i></i></div></div></div>'
 const tray=i=>'<div class="sb-tray '+(i?'power':'')+'">'+types.slice(i,i+3).map((v,n)=>'<button data-slot="'+(i+n)+'" class="sb-slot" title="'+v.name+' · '+v.tip+'"><i>'+(n+i+1)+'</i>'+ico(i+n)+'<span>'+v.name+'</span>'+(i?'<span class="sb-cool"></span>':'<span class="sb-cost">'+v.cost+'</span>')+'</button>').join('')+'</div>'
 return '<div id="sb-ui"><style>'+hudStyle+'</style><div class="sb-back"></div><div class="sb-top"><button class="sb-menu" aria-label="Meni bitke">'+ico(8)+'</button>'+badge(0)+'<div class="sb-clock"><button class="sb-pause"></button><div><span></span><button type="button" class="sb-speed">1×</button></div></div>'+badge(1)+'<button class="sb-menu" aria-label="Uputstvo">'+ico(9)+'</button></div><canvas class="sb-canvas" aria-label="Taktička mreža. Izaberi jedinicu pa dodirni polje za slanje."></canvas><div class="sb-foot"><div class="sb-guidance"><i class="sb-telegraph"></i><div class="sb-guide" role="status"></div></div><div class="sb-console"><div class="sb-supply"><div><span>Energija</span><strong></strong></div><div class="sb-bar"><i></i></div></div>'+tray(0)+tray(3)+'</div></div><div class="sb-overlay" hidden><div class="sb-dialog" role="dialog" aria-modal="true"></div></div></div>'
}


window.startBattle=function(el,opts,onEnd) {
 const o=Object.assign({chapter:1,boss:false,enemy:'Stražar',ship:'Vidra',hp:100,maxHp:100,attack:0,armor:0,reactor:0,crew:3,morale:3,seed:7,easy:false,perun:false},opts)
 el.innerHTML=markup(o)
 const $=s=>el.querySelector(s), $$=s=>Array.from(el.querySelectorAll(s))
 const root=$('#sb-ui'),view=$('.sb-canvas'),c=view.getContext('2d'),slots=$$('.sb-slot'),guide=$('.sb-guide'),clock=$('.sb-clock span'),button=$('.sb-pause'),power=$('.sb-supply strong'),bar=$('.sb-supply i'),health=$$('.sb-hp'),hbars=$$('.sb-portrait .sb-bar i'),menus=$$('.sb-menu'),overlay=$('.sb-overlay'),box=$('.sb-dialog')
 const sfx=(name)=>{if(window.sfx)window.sfx(name)}
 const reduce=o.motion===false||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 if(o.bg)$('.sb-back').style.backgroundImage='url("'+o.bg+'")'
 $$('.sb-name').forEach((e,i)=>{e.textContent=i?o.enemy:o.ship;e.title=e.textContent})
 $$('.sb-art').forEach((e,i)=>{let src=i?o.enemyArt:o.playerArt;if(src)e.src=src;else e.hidden=true})
 const effects=[],pi=Math.PI,tau=pi*2
 const speed=$('.sb-speed'),foe=$('.sb-portrait.red .sb-name'),telegraph=$('.sb-telegraph'),guideWrap=$('.sb-guidance')
 const guardian=o.boss?guardians[o.chapter-1]:null
 let rate=1
 function changeSpeed(){
  if(!overlay.hidden||S.end)return
  switchRate(rate===1?2:1);sfx('tap')
 }
 function switchRate(n){
  rate=n;speed.textContent=rate+'×'
  speed.setAttribute('aria-pressed',String(rate===2))
  speed.title=rate===1?'Ubrzaj bitku · X':'Vrati normalnu brzinu · X'
  speed.setAttribute('aria-label',speed.title)
 }
 switchRate(1);speed.onclick=changeSpeed
 let W,H,D,L,Y,vertical,raf,last=0,zoom=0,alive=true,paused=true,resumeMenu=false,selected=0,hover=null,age=0,shake=0,label='',noteTime=0,ending=0
 function note(txt,seconds=2){dirty=true;label=txt;noteTime=age+seconds}
 function event(k,p){
  let col=p.side?RED:BLUE
  function effect(kind,life,data={}){effects.push({kind,life,d:0,x:p.x,y:p.y,col,...data})}
  function bursts(n,rad){
   if(reduce)return
   for(let a=0;a<n;a++){
    let angle=Math.random()*tau,length=(.2+Math.random())*rad
    effect('spark',.26+Math.random()*.5,{dx:Math.cos(angle)*length,dy:Math.sin(angle)*length,col:a%3?col:GOLD})
   }
  }
  if(k==='spawn'){
   if(!p.side)sfx('deploy')
   effect('spawn',.55)
  }else if(k==='shot'||k==='base'){
   const point=k==='base'?p:p.to
   if(k==='base')col=p.side?BLUE:RED
   if(p.from){
    const kind=p.type??p.from.type??3
    effect('line',kind===2?.36:kind===0?.18:.28,{x:p.from.x,y:p.from.y,X:point.x,Y:point.y,heavy:k==='base'||kind===1||kind===3,mode:kind})
   }
   if(k==='base'){
    sfx('hit');shake=Math.max(shake,.053);bursts(7,.65)
    if(p.n>=3)effect('label',.74,{n:'−'+Math.round(p.n),y:-.74,col:p.side?GOLD:RED})
   }
   else sfx('shoot')
  }else if(k==='boom'){
   effect('flare',.43,{size:.78});bursts(15,.85);sfx('blast')
  }else if(k==='finish'){
   shake=.15;effect('flare',1.08,{size:3.5});bursts(72,3.5);sfx('blast')
  }else if(k==='pulse'){
   effect('flare',.58,{size:1.75,col:p.side?RED:GOLD});bursts(24,1.55);shake=.1;sfx('blast')
  }else if(k==='bolt'){
   const points=[]
   for(let i=0;i<=13;i++)points.push({x:p.x+(i>0&&i<13?(Math.random()-.5)*.6:0),y:p.y-(4+p.y)*i/13})
   effect('bolt',.55,{points,col:GOLD})
  }else if(k==='perun'){
   shake=.09;sfx('thunder');note('Perunov grom pogodio je sve protivničke jedinice.')
  }else if(k==='shield'||k==='ward'){
   sfx('charge');note(k==='ward'?'Rezervni štit se uključio na 7 sekundi.':'Štit je aktivan 6 sekundi.')
   for(const u of S.units)if(!u.side)effect('spawn',.55,{x:u.x,y:u.y})
   effect('flare',.55,{x:ENDS[0],y:0,col:BLUE,size:1.22})
  }
  else if(k==='warn'){sfx('alert')}
  else if(k==='heal'){effect('label',.76,{n:'+'+Math.ceil(p.n),y:.74,col:BLUE})}
  else if(k==='roots'||k==='toll'){
   if(k==='roots')sfx('thunder');else sfx('blast')
   for(const row of p.rows){
    const y=(row-2)*dy
    effect('beam',.65,{x:8.5,y:y,X:-.5,Y:y,col:p.blocked?BLUE:RED})
   }
   note(p.blocked?'Štit je odbio udar.':k==='roots'?'Korijenje je zarobilo jedinice na ružičastim poljima.':'Carinik je iscrpio energiju broda.')
  }
  else if(k==='unroot'){note('Perun je oslobodio tvoje jedinice.')}
  else if(k==='freeze'){
   sfx('charge')
   for(const u of S.units)if(!u.side&&u.type===p.type)effect('flare',.52,{x:u.x,y:u.y,size:.53,col:'#b1dbff'})
  }
  else if(k==='mirror'){
   for(const m of p.marks)effect('flare',.72,{x:m.x,y:m.y,col:GOLD,size:.72})
   note(p.marks.length===1?'Odraz je oživio.':'Oba odraza su oživjela.');sfx('reveal')
  }
  else if(k==='phase'){
   shake=.12;effect('flare',1.4,{size:2.3,col:GOLD});bursts(22,1.9)
   note('Narcissus · Druga faza. Dva ogledala, jači udari.',2.4)
   sfx('thunder')
  }
  else if(k==='interrupt'){
   effect('flare',.6,{x:ENDS[1],y:0,size:1.3,col:BLUE})
   note('Prekid · Energija +1, protivnički trup −4.');sfx('charge')
  }
  else if(k==='terrain'){effect('flare',.28,{size:.55,col:p.kind>0?BLUE:RED});bursts(8,.4)}
 }
 const S=encounter(o,event)
 if(!o.perun)slots[5].title='Perun se otključava u drugom poglavlju.'
 let dirty=true,drag=null,held=null,compact=false,painted=0
 const coarse=window.matchMedia?.('(pointer: coarse)')?.matches
 function fit(){
  const w=view.clientWidth,h=view.clientHeight
  compact=!!coarse||w<=730||h<=300
  const ratio=Math.min(window.devicePixelRatio||1,compact?1.65:2)
  if(w===W&&h===H&&D===ratio)return
  W=w;H=h;D=ratio;dirty=true;hover=drag=held=null
  if(!W||!H)return
  view.width=Math.round(W*D);view.height=Math.round(H*D);vertical=H>W*(compact?.84:1.06)
  const long=vertical?H:W,short=vertical?W:H
  L=Math.max(1,Math.min(long/(vertical?13.15:13.5),short/4.98))
  Y=Math.min(short/5.02,L*(vertical?(compact?2.18:1.19):1.055))
  zoom=L*D
 }
 const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(fit):null
 resize?.observe(view);window.addEventListener('resize',fit);fit()
 function write(e,str){if(e.textContent!==str)e.textContent=str}
 function counter(i){
  const w=S.warning
  if(!w)return false
  if(w.kind===3)return i<3&&i!==w.type
  if(w.kind===4)return i===3
  if(S.shield>=w.time)return false
  return i===4||i===5&&w.kind===2||i===3&&w.kind===1
 }
 function situation(){
  if(S.end)return S.won?'Pobjeda. Protivnički brod je pao.':'Veza s komandnim brodom je prekinuta.'
  if(S.warning){
   let w=S.warning,when=Math.ceil(w.time)+' s · ',guarded=S.shield>=w.time
   if(w.kind===3)return when+'Arhivar skenira tip „'+types[w.type].name+'“. Pošalji drugi tip.'
   if(w.kind===4){
    let m=w.marks[0],tip=types[(m.type+1)%3].name
    return when+(w.marks.length===1?'Odraz · '+types[m.type].name:'Dva odraza')+(S.cd[3]<=0?' · Impulsom pogodi ogledalo!':' · Pošalji pojačanje. '+tip+' ima prednost.')
   }
   if(guarded)return when+'Štit je aktivan. Jedinice su zaštićene.'
   if(w.kind===1)return when+'Carina · '+(S.cd[3]<=0?'Pogodi crveni znak impulsom.':S.cd[4]<=0?'Uključi štit da zadržiš energiju.':'Prijeti gubitak energije. Promijeni pravac.')
   if(w.kind===2)return when+'Korijenje · '+(o.perun&&S.cd[5]<=0?'Aktiviraj Peruna.':S.cd[4]<=0?'Uključi štit.':'Izbjegni crvena polja.')
   return when+(S.cd[4]<=0?'Udar na crvena polja. Aktiviraj štit.':'Jedinice na crvenim poljima su u opasnosti.')
  }
  if(noteTime>age)return label
  if(S.rootTime>0)return 'Korijenje · '+Math.ceil(S.rootTime)+' s. '+(o.perun&&S.cd[5]<=0?'Aktiviraj Peruna.':'Šalji jedinice drugim pravcem.')
  if(S.frozen>0)return types[S.frozenType].name+' miruje još '+Math.ceil(S.frozen)+' s. Pošalji drugi tip jedinice.'
  if(hover&&!drag?.active){
   let u=S.units.find(v=>v.side&&v.hp>0&&dist(v,hover)<.64)
   if(u&&selected!==3)return types[u.type].name+' · '+Math.ceil(u.hp)+' / '+Math.ceil(u.max)+'  ·  Najbolji odgovor je '+types[(u.type+1)%3].name.toLowerCase()+'.'
  }
  if(hover&&drag?.active)return selected===3?(S.canPulse(hover)?'Pusti za udar impulsom.':'Pomjeri prst bliže protivniku.'):'Pusti za slanje · '+types[selected].name+' · '+(vertical?'Kolona ':'Red ')+(hover.row+1)
  if(selected===3)return 'Dodirni polje da pogodiš sve protivnike u blizini.'
  if(paused&&!S.launched&&!S.t)return compact?'Povuci jedinicu na polje ili dodirni polje. Zatim pokreni bitku.':'Izaberi jedinicu, dodirni polje za slanje i pritisni „Pokreni“.'
  if(paused)return !S.t?'Izaberi još jedinica ili pritisni „Pokreni“.':'Taktička pauza. Rasporedi jedinice ili pritisni „Nastavi“.'
  if(S.shield>0)return 'Štit štiti brod i jedinice još '+Math.ceil(S.shield)+' s.'
  if(S.energy<types[selected].cost)return 'Još '+Math.ceil((types[selected].cost-S.energy)/S.gain)+' s do slanja · '+types[selected].name+'. '+(S.energy>=2?'Možeš poslati izviđača.':'Energija se obnavlja.')
  if(guardian&&S.t<6)return ['Carinik krade energiju. Sačuvaj impuls ili štit.','Sačuvaj Perunov grom za korijenje.','Pošalji različite tipove da spriječiš zamrzavanje.','Sačuvaj impuls za ogledala.'][o.chapter-1]
  if(o.training&&S.t<20)return compact?'Povuci impuls na grupu protivnika. Brzinu biraš na vrhu.':'Probaj impuls na grupi protivnika. Tipka X mijenja brzinu.'
  if(guardian&&S.t>14&&S.t%18<6)return 'Svaka uništena jedinica u pratnji košta čuvara 5 bodova trupa.'
  if(S.t<10)return 'Zaustavi vrijeme dugmetom „Pauza“ i izdaj nove naredbe.'
  if(S.t>22&&S.t%24<6)return 'Plava polja ubrzavaju jedinice, a narandžasta ih oštećuju.'
  return types[selected].name+' · '+types[selected].tip+' Dodirni polje za slanje.'
 }
 function hud(){
  for(let i=0;i<2;i++){
   write(health[i],Math.ceil(S.hp[i])+' / '+S.max[i])
   health[i].classList.toggle('critical',S.hp[i]/S.max[i]<.25)
   hbars[i].style.transform='scaleX('+clamp(S.hp[i]/S.max[i],0,1)+')'
  }
  const warning=S.warning
  telegraph.style.transform='scaleX('+(warning?warning.time/warning.total:0)+')'
  guideWrap.classList.toggle('warning',!!warning)
  if(S.phase===2)write(foe,o.enemy+' II')
  const state=paused?(S.t>0?'Nastavi':'Pokreni'):'Pauza'
  if(button.dataset.mode!==state){button.dataset.mode=state;button.innerHTML=ico(paused?6:7)+state;button.classList.toggle('go',paused)}
  write(clock,String(Math.floor(S.t/60)).padStart(2,'0')+':'+String(Math.floor(S.t%60)).padStart(2,'0'))
  write(power,Math.floor(S.energy)+' / 10')
  bar.style.transform='scaleX('+(S.energy/10)+')'
  slots.forEach((b,i)=>{
   const off=(i===5&&!o.perun)||S.cd[i]>0||(i<3&&S.energy<types[i].cost)
   b.classList.toggle('defer',!!off)
   b.classList.toggle('active',i===selected)
   b.classList.toggle('counter',counter(i)&&!off)
   b.classList.toggle('iced',S.frozen>0&&S.frozenType===i)
   b.classList.toggle('powered',i===4&&S.shield>0)
   if(b.sbPressed!==(i===selected)){b.sbPressed=i===selected;b.setAttribute('aria-pressed',String(b.sbPressed))}
   if(i>=3){
    const cool=b.lastElementChild
    cool.hidden=!off
    const locked=i===5&&!o.perun
    write(cool,locked?'II':Math.ceil(S.cd[i])+' s')
    if(off)cool.style.setProperty('--fill',locked?'0':String(Math.max(0,1-S.cd[i]/(types[i].cd*(o.upgrades?.includes('echo')?.75:1)))))
   }
  })
  guide.style.color=S.warning?GOLD:(paused?GOLD:WHITE)
  write(guide,situation())
 }
 function pause(){if(!alive||S.end)return;dirty=true;drag=held=hover=null;paused=true;resumeMenu=false;noteTime=0;hud()}
 function resume(){if(!alive||S.end||!overlay.hidden||document.hidden)return;paused=false;noteTime=0;last=0;hud()}
 function toggle(){
  if(!overlay.hidden||S.end)return
  if(paused)resume();else pause()
  sfx('pause')
 }
 function select(i){
  dirty=true
  if(!alive||S.end||!overlay.hidden)return
  if(i===5&&!o.perun){note('Perunova moć otključava se u drugom poglavlju.');return}
  if(S.cd[i]>0){note('Još '+Math.ceil(S.cd[i])+' s do ponovne upotrebe.');return}
  if(i===5&&!S.rootTime&&S.warning?.kind!==2&&!S.units.some(u=>u.hp>0&&u.side)){note('Sačekaj da se pojavi protivnik.');return}
  if(i>=4){S.order(i);hud();return}
  selected=i;hover=null;sfx('tap');noteTime=0
  if(i<3)note(S.energy<types[i].cost?'Nedostaje energije. '+(paused?'Pokreni vrijeme.':'Sačekaj '+Math.ceil((types[i].cost-S.energy)/S.gain)+' s.'):types[i].tip+' Dodirni polje za slanje.',2.3)
  hud()
 }
 function deploy(p){
  dirty=true
  if(S.end||!p||!overlay.hidden)return
  if(selected===3&&!S.canPulse(p)){
   note('Nema protivnika u dometu. Dodirni polje bliže protivniku.');return
  }
  if(!S.order(selected,p)){
   if(S.energy<types[selected].cost)note(paused?'Nastavi bitku da se energija obnovi.':'Premalo energije. Sačekaj ili izaberi jeftiniju jedinicu.')
   else note('Ulaz je zauzet. Izaberi drugi pravac.')
  }else{
   if(selected===3)selected=0
   else if(paused&&!S.t)note(types[selected].name+' je spreman. Pritisni „Pokreni“ za početak bitke.',5)
   else if(noteTime<=age||!label.startsWith('Prekid'))note(types[selected].name+' · '+(vertical?'Kolona ':'Red ')+(p.row+1)+' · Energija −'+types[selected].cost,1.25)
   hover=null
  }
  hud()
 }
 function lookup(e){
  dirty=true
  keyAim=false
  let r=view.getBoundingClientRect(),dx=e.clientX-r.left-W/2,dy=e.clientY-r.top-H/2
  let p={x:(vertical?-dy:dx)/L+4,y:(vertical?dx:dy)/Y}
  if(!W||!H||Math.abs(dx)>W*.5||Math.abs(dy)>H*.5)return null
  if(Math.abs(p.y)>(e.pointerType==='touch'?3.45:2.9)||Math.abs(p.x-4)>6.7)return null
  // A continuous lane, even where the two neighbouring hex columns interlock.
  if(selected!==3&&e.pointerType==='touch'){
   const row=clamp(Math.round(p.y/.8660254)+2,0,4)
   return S.cell(clamp(Math.round(p.x-offset(row)),0,8),row)
  }
  let pick=null,d=Infinity
  for(let v of S.tiles){let ds=dist(p,v);if(ds<d){d=ds;pick=v}}
  return pick
 }
 function cancelAim(){drag=held=hover=null;dirty=true}
 view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  held=e.pointerId;hover=lookup(e);view.setPointerCapture?.(e.pointerId)
 }
 view.onpointermove=e=>{if(e.isPrimary&&!drag&&(e.pointerType!=='touch'||held===e.pointerId))hover=lookup(e)}
 view.onpointerleave=()=>{if(held===null&&!drag){dirty=true;hover=null}}
 view.onpointercancel=cancelAim
 view.onpointerup=e=>{
  if(!e.isPrimary||e.button!==0||e.pointerId!==held)return
  held=null;deploy(lookup(e));if(e.pointerType!=='mouse')hover=null
 }
 // Tap a command then tap the board, or slide it onto a lane in one gesture.
 slots.forEach((b,i)=>{
  b.onclick=()=>select(i)
  if(i>3)return
  b.onpointerdown=e=>{
   if(!e.isPrimary||e.pointerType!=='touch'||!overlay.hidden||S.end||S.cd[i]>0)return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false}
   b.setPointerCapture?.(e.pointerId)
  }
  b.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   if(!drag.active&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>9){
    drag.active=true;select(i);noteTime=0
   }
   if(drag.active)hover=lookup(e)
  }
  b.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const active=drag.active;drag=null
   if(!active)return
   // A captured pointer still synthesizes one click on the source button.
   const ignore=ev=>{if(ev.detail!==0){ev.preventDefault();ev.stopImmediatePropagation()}}
   b.addEventListener('click',ignore,{capture:true,once:true})
   setTimeout(()=>b.removeEventListener('click',ignore,true),350)
   const p=lookup(e)
   if(p)deploy(p)
   hover=null
  }
  b.onpointercancel=cancelAim
 })
 button.onclick=toggle
 function closeMenu(){
  dirty=true
  overlay.hidden=true
  if(resumeMenu)resume()
  resumeMenu=false
 }
 function menu(which='menu'){
  cancelAim()
  if(S.end)return
  if(overlay.hidden){resumeMenu=!paused;paused=true;noteTime=0;hud()}
  const loss=Math.min(Math.max(0,Math.ceil(S.hp[0])-1),12)
  const help=(guardian?'<p><b>'+guardian.name+'</b> · '+guardian.brief+' Oklop čuvara ublažava direktne udare za 84%. Svaka uništena jedinica u pratnji oduzima mu 5 bodova trupa. Prekid oduzima još 4 i vraća ti jednu jedinicu energije.</p>':'')+'<p>Uništi narandžasti brod. Dodirni jedinicu pa polje u željenom pravcu. Na ekranu osjetljivom na dodir možeš je i povući. Flota polijeće s tirkizne strane, napreduje i napada sama.</p><p><b>Izviđač</b> nadjačava levitatora, <b>levitator</b> oklopnika, a <b>oklopnik</b> izviđača. Svaki uništeni protivnik oduzima 5 bodova njegovom brodu.</p><p>Plava polja liječe i ubrzavaju, narandžasta oštećuju. <b>Impuls</b> pogađa područje. <b>Štit</b> aktiviraj prije udara.'+(o.perun?' <b>Perun</b> pogađa sve protivničke jedinice.':'')+'</p><p>'+(compact?'Pauza zaustavlja vrijeme i dopušta slanje jedinica. Dodirni 1× ili 2× za promjenu brzine. Impuls možeš povući direktno na metu.':'Razmaknica za pauzu, X za brzinu 1× ili 2×, brojevi od 1 do 6 za komande. Strelicama izaberi polje i potvrdi tasterom Enter.')+'</p>'
  let title='Taktička pauza',body='<p>Poslano jedinica · '+S.launched+' &nbsp; / &nbsp; Uništeno · '+S.kills+'</p>',commands=[['Nazad u bitku',closeMenu],['Kako igrati',()=>menu('help')]]
  if(!o.boss&&!o.training)commands.push(['Povlačenje',()=>menu('flee')])
  commands.push(['Glavni meni',()=>menu('leave')])
  if(which==='help'){title='Komande';body=help;commands=[['Nazad u bitku',closeMenu]]}
  if(which==='flee'&&!o.boss){title='Povući flotu?';body='<p>Izgubićeš još '+loss+' bodova trupa i ostati bez nagrade.</p>';commands=[['Nazad u bitku',closeMenu],['Povuci flotu',()=>finish(true,loss)]]}
  if(which==='leave'){title='Napustiti bitku?';body=o.training?'<p>Izlaziš iz vježbe. Pohod ostaje sačuvan.</p>':'<p>Vratićeš se na početak bitke kada nastaviš pohod.</p>';commands=[['Nazad u bitku',closeMenu],['Glavni meni',()=>{destroy();window.toTitle()}]]}
  box.innerHTML='<strong>'+title+'</strong>'+body
  commands.forEach(([label,fn],i)=>{let b=document.createElement('button');b.className=i?'':'first';b.textContent=label;b.onclick=()=>{sfx('tap');fn()};box.appendChild(b)})
  overlay.hidden=false;overlay.scrollTop=0;box.querySelector('button').focus({preventScroll:true})
 }
 menus[0].onclick=()=>menu();menus[1].onclick=()=>menu('help')
 let keyAim=false
 function key(e){
  dirty=true
  if(!alive||S.end||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Escape'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){if(overlay.hidden)menu();else closeMenu()}return
  }
  if(!overlay.hidden)return
  if(e.code==='KeyX'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)changeSpeed()
   return
  }
  if(e.key.startsWith('Arrow')){
   e.preventDefault();e.stopImmediatePropagation()
   let h=hover||S.cell(selected===3?4:0,2),dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp')
   hover=S.cell(clamp(h.c+(vertical?-dy:dx),0,8),clamp(h.row+(vertical?dx:dy),0,4))
   noteTime=0;keyAim=true;hud();return
  }
  if(e.key==='Enter'&&hover&&keyAim){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){let h=hover;deploy(h);hover=h}
   return
  }
  if(e.key==='Tab'){keyAim=false;hover=null}
  if(e.code==='Space'||/^[1-6]$/.test(e.key)){
   e.preventDefault();e.stopImmediatePropagation()
   if(e.repeat)return
   if(e.code==='Space')toggle();else select(+e.key-1)
  }
 }
 const rotation=window.matchMedia?.('(orientation: portrait)')
 function onRotate(){
  if(!alive||S.end||(!compact&&!coarse))return
  if(!paused||resumeMenu){
   pause()
   note('Telefon je okrenut. Dodirni „Nastavi“ kad budeš spreman.',4)
  }
  cancelAim();last=0
 }
 rotation?.addEventListener?.('change',onRotate)
 function visibility(){if(document.hidden)pause();last=0}
 window.addEventListener('keydown',key,true)
 document.addEventListener('visibilitychange',visibility)
 function destroy(){
  if(!alive)return
  alive=false;cancelAnimationFrame(raf)
  rotation?.removeEventListener?.('change',onRotate)
  resize?.disconnect();window.removeEventListener('resize',fit)
  window.removeEventListener('keydown',key,true);document.removeEventListener('visibilitychange',visibility)
  root.remove()
 }
 function finish(fled=false,loss=0){
  if(!alive)return
  const result={won:!fled&&S.won,hp:Math.max(fled?1:0,Math.ceil(S.hp[0])-loss),kills:S.kills,fled,time:Math.round(S.t),sent:S.launched}
  destroy();onEnd(result)
 }


 const line=(a,b,x,y,col,w=.021)=>{
  c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function path(pts,fill,edge,w=.02){
  c.beginPath();c.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function circle(x,y,r,fill,edge,w=.02,from=0,to=tau){
  c.beginPath();c.arc(x,y,r,from,to)
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function halo(x,y,r,col,a=1){
  if(r<.001)return
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,col);grad.addColorStop(.43,col+'66');grad.addColorStop(1,col+'00')
  let alpha=c.globalAlpha;c.globalAlpha=alpha*a;c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=alpha
 }
 function hex(r,fill,edge,w=.02){
  let h=.8660254*r
  path([0,-r,h,-r/2,h,r/2,0,r,-h,r/2,-h,-r/2],fill,edge,w)
 }
 function terrain(p,col){
  c.save()
  if(vertical&&compact)c.scale(1.12,1.12*L/Y)
  c.rotate(vertical?pi/2:0)
  if(p.kind>0){
   halo(0,0,.41,BLUE,.25)
   for(let dy of [-.075,.075]){
    line(-.14,.04+dy,0,-.06+dy,BLUE,.043)
    line(0,-.06+dy,.14,.04+dy,BLUE,.043)
   }
  }else{
   halo(0,0,.38,RED,.18)
   path([-.18,.14,0,-.18,.18,.14],'#2f2123',col,.026)
   line(0,-.06,0,.02,col,.035);circle(0,.081,.018,col)
  }
  c.restore()
 }
 function flagged(p,w){
  if(!w)return false
  if(w.kind===1||w.kind===2)return w.rows.includes(p.row)
  if(w.kind===3)return S.units.some(u=>!u.side&&u.type===w.type&&p.row===u.row&&Math.abs(u.x-p.x)<.5)
  if(w.kind===4)return w.marks.some(m=>m.c===p.c&&m.row===p.row)
  return dist(w,p)<1.57
 }
 function mark(x,y,r,progress,col,t){
  c.save();c.translate(x,y)
  if(vertical&&compact)c.scale(1.11,1.11*L/Y)
  c.rotate(vertical?pi/2:0)
  circle(0,0,r,null,'#000715',.075)
  circle(0,0,r,null,col+'66',.04)
  circle(0,0,r,null,col,.042,-pi/2,progress*tau-pi/2)
  c.rotate(t*.8)
  for(let n=0;n<4;n++){
   line(r-.07,0,r+.065,0,col,.026)
   c.rotate(pi/2)
  }
  c.restore()
 }
 function warningField(t){
  let w=S.warning
  if(!w)return
  let k=w.kind,progress=w.time/w.total,col=k===4?GOLD:k===3?'#b0daff':RED
  if(k===0){
   circle(w.x,w.y,1.56,'#ff45161b','#ff9869ae',.018)
   mark(w.x,w.y,.37,progress,col,t)
  }
  if(k===1||k===2){
   for(const n of w.rows){
    let y=(n-2)*dy
    for(const d of [-1,1])line(-.36,y+d*.34,8.36,y+d*.34,'#fc7c4a99',.02)
    if(!reduce)for(let i=0;i<10;i++){
     let x=8-((t*2+i*.81)%8)
     path([x+.08,y-.07,x-.055,y,x+.08,y+.07],null,'#ffb28cbe',.026)
    }
    let x=4+offset(n)
    circle(x,y,.38,'#421419cf',null)
    mark(x,y,.38,progress,RED,t)
    c.save();c.translate(x,y)
    if(vertical&&compact)c.scale(1.11,1.11*L/Y)
    if(vertical)c.rotate(pi/2)
    if(k===1){
     path([0,-.26,.23,0,0,.26,-.23,0],'#ff4938c2','#ffb89d',.027)
     line(0,-.13,0,.02,WHITE,.044);circle(0,.115,.028,WHITE)
    }else{
     path([-.1,-.21,.1,-.21,.01,-.04,.16,-.04,-.1,.26,-.03,.04,-.17,.04],WHITE,RED,.025)
    }
    c.restore()
   }
  }
  if(k===3){
   for(const u of S.units)if(u.type===w.type&&!u.side){
    line(ENDS[1],0,u.x,u.y,'#a0d9ff69',.018)
    mark(u.x,u.y,.4,progress,col,t)
   }
  }
  if(k===4)for(const m of w.marks){
   // A warm hologram shows exactly which class will emerge.
   halo(m.x,m.y,.72,GOLD,.28)
   c.save()
   c.globalAlpha=.46
   token({...m,id:0,side:1,dir:-1,hp:1,max:1,shot:0,boost:0,preview:true},t)
   c.restore()
   mark(m.x,m.y,.416,progress,GOLD,t)
   if(!reduce){
    let off=Math.sin(4*t)*.25
    line(m.x-.32,m.y+off,m.x+.32,m.y+off,'#ffe0a6e6',.025)
   }
  }
 }
 function cursorPath(t){
  if(!hover||S.end)return
  if(selected===3){
   let ok=S.canPulse(hover)
   circle(hover.x,hover.y,1.57,ok?'#ffda5714':'#fc431310',ok?GOLD:RED,.024)
   mark(hover.x,hover.y,.21,1,ok?GOLD:RED,t)
  }else{
   const y=hover.y
   let accepted=S.energy>=types[selected].cost&&!S.units.some(u=>!u.side&&u.row===hover.row&&u.x<offset(u.row)-.1)
   const color=accepted?BLUE:'#ff915b'
   line(offset(hover.row),y,offset(hover.row)+8,y,color+'77',.025)
   for(let n=0;n<8;n++){
    let x=offset(hover.row)+n+(t*1.6)%1
    path([x-.045,y-.07,x+.07,y,x-.045,y+.07],null,color,.026)
   }
   circle(offset(hover.row),y,.32,null,color,.03)
  }
 }
 function field(t){
  const pulse=.5+.5*Math.sin(t*3.2)
  for(let side=0;side<=1;side++){
   const X=ENDS[side],col=side?RED:BLUE
   halo(X,0,2.7,col,.13)
   c.save();c.translate(X,0);if(side)c.rotate(pi);c.rotate(t*.045)
   for(let n=0;n<8;n++){
    const a=n*pi/4
    circle(0,0,1.25,null,col+'55',.012,a,a+.58)
    circle(0,0,1.32,null,col+'aa',.017,a,a+.069)
   }
   for(let n=0;n<48;n++){
    let a=n*tau/48,x=Math.cos(a),y=Math.sin(a),size=n%4?1.386:1.44
    line(x*1.35,y*1.35,x*size,y*size,col+'78',.014)
   }
   c.restore()
  }
  // Forty-five cells, with launch points on the edges.
  for(let p of S.tiles){
   const left=p.c===0,right=p.c===8,aim=hover&&(selected===3?dist(p,hover)<=1.57:p.row===hover.row)
   const warn=flagged(p,S.warning),rooted=S.rootTime>0&&S.rootLanes.includes(p.row)
   c.save();c.translate(p.x,p.y)
   let fill=left?'#0c3341dd':right?'#361f1be0':'#071627ce',edge=left?'#56c1cdaa':right?'#e78a5a88':'#91c0d361',weight=.014
   if(p.kind){fill=p.kind>0?'#0d343de0':'#352224e0';edge=p.kind>0?'#48cbce99':'#e2875f91'}
   if(aim){
    edge=selected===3?GOLD:BLUE;weight=.02
    fill=selected===3?'#765933bf':'#154c5ad9'
   }
   if(rooted){fill='#402339df';edge='#da71b6a6'}
   if(warn){
    const kind=S.warning.kind
    edge=kind===3?'#b0deff':kind===4?GOLD:'#ff744c'
    fill=kind===3?'#1b557aca':kind===4?'#684d1aca':'#6d2924cc'
    weight=.024+.013*pulse
   }
   hex(R*.955,fill,edge,Math.max(weight,.78/L))
   if(rooted){
    for(const sign of [-1,1]){
     path([-.46,sign*.1,-.22,sign*.28,-.16,sign*.075,.08,sign*.16,.17,sign*.35,.28,sign*.19,.46,sign*.1],null,'#fca1b4bc',.038)
    }
   }else if(!warn){
    line(-.053,-.515,0,-.545,'#bcdddd5c',.019);line(0,-.545,.053,-.515,'#bcdddd5c',.019)
    if(p.kind)terrain(p,p.kind>0?BLUE:RED)
    else if(left||right){
     let col=left?BLUE:RED
     if(right)c.scale(-1,1)
     c.globalAlpha=left&&selected<3?.6+.35*pulse:.42
     const a=left?-.12:-.24
     line(a-.05,-.14,a+.06,0,col,.039);line(a+.06,0,a-.05,.14,col,.039)
     if(left){line(a+.06,-.14,a+.17,0,col,.039);line(a+.17,0,a+.06,.14,col,.039)}
    } else circle(0,0,.019,'#afcee54a')
   }else{
    c.save();c.rotate(vertical?pi/2:0)
    for(let jj=-3;jj<=3;jj++){
     let q=Math.abs(jj)*.06
     line(-.36+q,jj*.12+.08,.36-q,jj*.12-.08,edge+'66',.028)
    }
    c.restore()
   }
   if(p===hover)hex(.47,null,WHITE,.024)
   c.restore()
  }
  cursorPath(t)
  warningField(t)
 }
 function vessel(i,t){
  if(i&&o.boss){
   c.save();c.translate(ENDS[i],0)
   for(let a=0;a<6;a++){
    c.rotate(pi/3)
    circle(0,0,1.025,null,RED+'8f',.023,-.377,.377)
    circle(0,0,1.09,null,RED+'99',.065,-.186,.186)
    if(S.flash[1]>.04)circle(0,0,1.05,null,GOLD+'80',.048,-.457,.457)
   }
   c.restore()
  }
  if(i&&S.phase===2){
   halo(ENDS[i],0,1.82,'#ffb533',.32)
   for(let k=0;k<12;k++){
    const a=t*.5+k*tau/12
    circle(ENDS[i],0,1.06,null,GOLD,.029,a,a+.28)
   }
  }
  const motion=reduce?0:.028*Math.sin(t*1.7+i)
  const scale=.0104+(S.flash[i]>.11?-.00023:0)
  c.save();c.translate(ENDS[i]+motion,motion*.5)
  c.scale(i?-scale:scale,scale*L/Y)
  if(S.hp[i]<=0)c.globalAlpha=Math.max(0,1-ending*2)
  paintVessel(c,i,o.chapter,o.boss,t,S.hp[i]/S.max[i],i?0:Math.min(1,S.shield*.7),S.flash[i]*3.3,o.ship)
  c.restore()
 }
 function token(u,t){
  const col=u.side?RED:BLUE,metal=u.side?'#f7ad80':'#aaddf2',mid=u.side?'#ca5d3c':'#357b9e',dark=u.side?'#612a21':'#0a2c47'
  const hot=u.side?'#ff5f22':'#1afffb',rim='#010c17'
  c.save();c.translate(u.x,u.y)
  if(vertical&&compact){const size=Math.min(1.13,Y/L);c.scale(size,size*L/Y)}
  if(!u.side&&S.shield>0){circle(0,0,.398,'#32d9f519','#9df8ffb0',.02);circle(0,0,.43,null,BLUE,.013,t*2,t*2+1.9)}
  if(u.ghost)circle(0,0,.383,'#ffcf5d18',GOLD,.018)
  if(!reduce&&!u.shot&&!S.locked(u)&&!u.preview){
   // Short fading thruster wakes.
   for(let sign of [-1,1]){
    let x=-u.dir*(.51+.052*Math.sin(8*t+u.id)),y=sign*.113
    line(-u.dir*.19,y,x,y,hot+'55',.035)
    line(-u.dir*.28,y,x-u.dir*.17,y,hot+'22',.016)
   }
  }
  if(u.boost>0)circle(0,0,.365,null,GOLD,.024,t*3,t*3+3.67)
  c.save();c.scale(u.dir,1);c.translate(-u.shot*.18,0)
  const pl=.16+.044*Math.sin(t*15+u.id*2)
  circle(0,0,.327,'#04101bc9',col+'77',.013)
  halo(-.18,0,.4,col,.23)
  function thruster(x,y,b){
   path([x,y-b,x-pl,y,x,y+b],hot+'ce')
   line(x,y,x-.1,y,WHITE,.015)
   halo(x,y,.103,hot,.63)
  }
  if(u.type===0){
   for(let n of [-1,1]){
    c.save();c.scale(1,n)
    thruster(-.18,.117,.043)
    path([-.28,.245,-.18,.042,.16,.033,-.004,.151],mid,rim,.027)
    path([-.246,.202,-.177,.099,.047,.081,-.065,.135],metal)
    c.restore()
   }
   path([-.243,-.078,.072,-.107,.333,0,.072,.107,-.243,.078,-.18,0],metal,rim,.024)
   path([-.158,-.055,.125,-.055,.298,0,-.18,0],WHITE)
   path([-.17,0,.28,0,.044,.093,-.16,.049],mid)
   path([-.066,-.053,.139,0,-.066,.053,-.131,0],dark,rim,.016)
   line(-.037,0,.054,0,hot,.027)
  }else if(u.type===1){
   for(let n of [1,-1]){
    c.save();c.scale(1,n);thruster(-.27,.16,.061)
    path([-.286,.074,-.284,.204,-.238,.255,.169,.255,.25,.182,.25,.077],mid,rim,.026)
    path([-.25,.117,-.25,.17,.18,.213,.23,.13],metal)
    for(let i=0;i<4;i++)line(-.18+i*.083,.107,-.212+i*.083,.219,dark,.02)
    c.restore()
   }
   path([-.23,-.143,.23,-.143,.23,.143,-.23,.143],dark,rim)
   line(.03,0,.32,0,rim,.12);line(.03,0,.325,0,metal,.071)
   path([-.155,-.14,.069,-.14,.157,-.062,.157,.062,.069,.14,-.155,.14],metal,rim,.023)
   path([-.12,-.066,.063,-.066,.101,0,.063,.066,-.12,.066],mid)
   line(-.095,0,.046,0,hot,.046)
  }else{
   let b=reduce?0:.027*Math.cos(t*4+u.id);c.translate(0,b)
   for(let n of [1,-1]){
    c.save();c.scale(1,n);thruster(-.21,.12,.055)
    path([.089,0,.263,.18,.059,.32,-.27,.195,-.26,.106,-.047,0],dark,rim,.025)
    path([.041,.132,.239,.166,.092,.281,-.181,.169],metal)
    line(-.156,.134,.168,.176,hot,.028)
    c.restore()
   }
   path([-.198,0,.043,-.157,.294,0,.043,.157],metal,rim,.026)
   path([-.128,0,.043,-.107,.21,0,.043,.107],dark)
   circle(.03,0,.061,col);halo(.03,0,.12,hot,.51)
  }
  if(u.shot>.08)halo(.33,0,.19,WHITE,.8)
  if(u.flash>0)halo(0,0,.43,'#fff3bb',u.flash*4)
  c.restore()
  c.rotate(vertical?pi/2:0)
  if(u.preview){c.restore();return}
  if(S.locked(u)){
   let frost=S.frozen>0&&u.type===S.frozenType
   hex(.355,frost?'#90cdf577':'#9c325866',frost?'#ecfbff':'#ff99a6',.025)
   if(frost)for(let a=0;a<3;a++){line(-.21,0,.21,0,WHITE,.026);c.rotate(pi/3)}
   if(frost)c.rotate(-pi)
  }
  c.fillStyle='#000914';c.fillRect(-.293,-.447,.586,.088)
  c.fillStyle=col;c.fillRect(-.271,-.429,.542*Math.max(0,u.hp/u.max),.052)
  c.restore()
 }
 function drawFX(dt){
  c.save()
  c.globalCompositeOperation='lighter'
  for(let i=effects.length-1;i>=0;i--){
   let q=effects[i],f=q.d/q.life
   q.d+=dt
   if(f>=1){effects.splice(i,1);continue}
   c.globalAlpha=1-f
   let {x,y,col}=q
   if(reduce&&(q.kind==='label'||q.kind==='spawn'))continue
   if(q.kind==='spawn'){circle(x,y,.2+f*.48,null,col,.031);halo(x,y,.5,col,.4)}
   else if(q.kind==='label'){
    c.save();c.translate(x,y);if(vertical)c.rotate(pi/2)
    const px=clamp(L*.22,12,21)
    c.scale(1/L,1/Y);c.translate(0,-px*(.6+f*1.6))
    c.font='bold '+px+'px Mono, monospace';c.textAlign='center';c.textBaseline='middle'
    c.globalCompositeOperation='source-over';c.strokeStyle='#06101af5';c.lineWidth=3
    c.strokeText(q.n,0,0);c.fillStyle=col;c.fillText(q.n,0,0)
    c.restore()
   }else if(q.kind==='beam'){
    line(x,y,q.X,q.Y,col+'65',.46)
    line(x,y,q.X,q.Y,col,.14)
    line(x,y,q.X,q.Y,WHITE,.045)
   }else if(q.kind==='line'){
    const a=Math.min(1,f*2.25+.12),b=Math.max(0,f*1.72-.42)
    let xa=x+(q.X-x)*a,ya=y+(q.Y-y)*a,xb=x+(q.X-x)*b,yb=y+(q.Y-y)*b
    if(q.mode===2){
     // Coupled arcs from levitators.
     for(const d of [-1,1]){
      const bend=Math.sin(a*pi)*.16*d
      line(xb,yb,(xb+xa)/2,(yb+ya)/2+bend,col,.027)
      line((xb+xa)/2,(yb+ya)/2+bend,xa,ya,col,.027)
     }
     circle(xa,ya,.1,null,WHITE,.023)
    }else if(q.mode===1){
     circle(xa,ya,.062,WHITE,col,.027)
     line(xb,yb,xa,ya,col+'99',.054)
    }else if(q.mode===3){
     line(x,y,q.X,q.Y,col+'66',.123)
     line(x,y,q.X,q.Y,WHITE,.032)
    }else{
     for(const d of [-.036,.036])line(xb,yb+d,xa,ya+d,col,.021)
    }
    halo(xa,ya,q.heavy?.22:.115,col,.82)
    if(a===1){
     circle(q.X,q.Y,.07+.18*(f-.38),null,col,.023)
     halo(q.X,q.Y,.22,WHITE,.65)
    }
   }else if(q.kind==='flare'){
    let r=.06+Math.sqrt(f)*q.size
    circle(x,y,r,null,col,.041)
    circle(x,y,r*.75,null,col+'ad',.019)
    halo(x,y,r,WHITE,.78);halo(x,y,r*1.2,col,.91)
   }else if(q.kind==='spark'){
    let a=1-(1-f)*(1-f),b=a*.88
    line(x+a*q.dx,y+a*q.dy,x+b*q.dx,y+b*q.dy,col,.023)
   }else if(q.kind==='bolt'){
    for(let j=1;j<q.points.length;j++){
     let a=q.points[j-1],b=q.points[j]
     line(a.x,a.y,b.x,b.y,col+'b0',.108)
     line(a.x,a.y,b.x,b.y,WHITE,.031)
    }
   }
  }
  c.restore()
 }
 function draw(dt){
  if(!W||!H||!zoom)return
  let t=reduce?0:age
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,view.width,view.height)
  c.setTransform(D,0,0,D,W/2,H/2)
  if(vertical)c.rotate(-pi/2)
  c.scale(L,Y);c.translate(-4,0)
  c.lineCap='round';c.lineJoin='round'
  if(shake>0&&!reduce)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake)
  shake=Math.max(0,shake-.45*dt)
  for(let a=0;a<56;a++){
   let x=-4+((a*5.37+t*.089)%17),y=-5+((a*1.391)%10)
   circle(x,y,.006+(a%4)*.003,a%4?'#d6f6ff67':'#ffc3796c')
  }
  field(t)
  vessel(0,t);vessel(1,t)
  for(let u of S.units)if(u.hp>0)token(u,t)
  drawFX(dt)
 }
 function frame(now){
  if(!alive)return
  if(!root.isConnected && root.isConnected!==undefined){destroy();return}
  if(document.hidden||!overlay.hidden||!W||!H){last=0;raf=requestAnimationFrame(frame);return}
  if(paused&&!S.end&&!dirty&&!effects.length&&(!hover||reduce)){
   if(noteTime>age){age+=last?Math.min(.1,(now-last)*.001):0;if(age>=noteTime)hud()}
   last=now;raf=requestAnimationFrame(frame);return
  }
  let dt=last?Math.min(.09,(now-last)*.001):0
  last=now
  if(!document.hidden&&W>0&&H>0){
   age+=dt
   if(!paused&&!S.end){
    const simdt=dt*rate,steps=Math.max(1,Math.ceil(simdt*40))
    for(let j=0;j<steps;j++)S.tick(simdt/steps)
   }
   if(S.end){
    ending+=dt
    if(ending>1.06){finish();return}
   }
   // Keep simulation at the native cadence. Only cap painting on compact screens.
   if(dirty||(!compact&&now-painted>=15.5)||now-painted>=31){
    hud();draw(painted?Math.min(.1,(now-painted)*.001):dt);painted=now;dirty=false
   }
  }
  raf=requestAnimationFrame(frame)
 }
 hud();draw(0);raf=requestAnimationFrame(frame)
 return {destroy,pause,resume}
}
})()

