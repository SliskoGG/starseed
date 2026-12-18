/* Iskra • Bridge scanner. Source and receiver are fixed to the two side rails. */
;(() => {
 'use strict';
 const dirs=[1,2,4,8], opposite=d=>d===1?4:d===2?8:d===4?1:2;
 const rotate=m=>((m<<1)|(m>>>3))&15;
 const nextIndex=(i,d,n)=>d===1?i-n:d===4?i+n:d===2?(i%n===n-1?-1:i+1):(i%n===0?-1:i-1);
 const between=(from,to)=>to-from===1?2:to-from===-1?8:to>from?4:1;
 const fixed=v=>String(v).padStart(2,'0');
 // Search simple paths, so a hint always accounts for the player's latest turns.
 function solve(board){
  const {n,start,end,cells}=board, seen=new Uint8Array(n*n), route=[];
  let best={cost:Infinity,route:[]};
  function walk(i,inlet,cost){
   if(i<0||i>=n*n||seen[i]||!cells[i]||cost>=best.cost)return;
   seen[i]=1;
   const mask=cells[i], count=(mask===5||mask===10)?2:4;
   let m=mask;
   for(let turns=0;turns<count;turns++,m=rotate(m)){
    if(!(m&inlet)||cost+turns>=best.cost)continue;
    let outlet=m^inlet;
    route.push({i,turns});
    if(i===end){
     if(outlet===2)best={cost:cost+turns,route:route.slice()};
    }else walk(nextIndex(i,outlet,n),opposite(outlet),cost+turns);
    route.pop();
   }
   seen[i]=0;
  }
  walk(start,8,0);
  return best;
 }
 function live(board){
  const {n,start,end,cells}=board,stream=new Map();
  let i=start,inlet=8;
  while(i>=0&&i<cells.length&&(cells[i]&inlet)&&!stream.has(i)){
   const outlet=cells[i]^inlet;
   stream.set(i,{inlet,outlet});
   if(i===end&&outlet===2)return {stream,won:true};
   i=nextIndex(i,outlet,n);
   inlet=opposite(outlet);
  }
  return {stream,won:false};
 }
 function generate({chapter=1,seed=1,easy=true}){
  let state=(seed^Math.imul(chapter,0x9e3779b9))>>>0;
  const rand=limit=>{
   let z=state=(state+0x6d2b79f5)>>>0;
   z=Math.imul(z^(z>>>15),z|1);
   z^=z+Math.imul(z^(z>>>7),z|61);
   return Math.floor(((z^(z>>>14))>>>0)/4294967296*limit);
  };
  const n=chapter<3?4:5;
  let board;
  // A guaranteed left-to-right solution is built before the pieces are scrambled.
  for(let trial=0;trial<75;trial++){
   let y=rand(n),path=[n*y];
   for(let x=1;x<n;x++){
    const target=(x<=1&&chapter===1)?y:rand(n);
    path.push(n*y+x);
    while(y!==target){
     y+=Math.sign(target-y);
     path.push(n*y+x);
    }
   }
   if(trial<55&&(path.length<5+chapter||path.length>7+chapter))continue;
   const cells=Array.from({length:n*n},()=>[0,0,3,6,9,12,5,10][rand(8)]);
   const start=path[0],end=path[path.length-1];
   path.forEach((i,k)=>{
    const entry=k?between(i,path[k-1]):8;
    const exit=k===path.length-1?2:between(i,path[k+1]);
    let m=entry|exit;
    let turns=k===0?0:rand(4);
    if(k===1&&turns%2===0)turns=1;
    if(k===2&&trial>=55)turns=3;
    while(turns-->0)m=rotate(m);
    if(k===1&&(m&8))m=rotate(rotate(m));
    cells[i]=m;
   });
   board={n,cells,start,end};
   const {cost}=solve(board);
   if(trial<55&&(cost<3+chapter||cost>8+chapter))continue;
   // The tile next to the source is deliberately never aligned.
   if(!cost||!Number.isFinite(cost))continue;
   board.allowance=cost+(easy?9:5);
   board.hints=easy?3:2;
   return board;
  }
  throw new Error('Slagalica se ne može pokrenuti.');
 }
 const css=`
.sg-console{--aqua:#89f8ee;--fire:#ffad70;--pale:#f4f5ed;--grid:min(50vw,73vh,660px);--topgap:max(4vh,env(safe-area-inset-top));--btmgap:max(4vh,env(safe-area-inset-bottom));position:absolute;inset:0;color:var(--pale);font:400 1rem/1.45 DM,sans-serif;isolation:isolate;overflow:auto;overflow-x:hidden;overscroll-behavior:contain;background-position:center;background-size:cover;background-color:#05121b;scrollbar-width:thin;outline:0}
.sg-console:before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background:linear-gradient(95deg,#061017f7,#061723c7 46%,#021424a1 78%,#06121ed9),linear-gradient(0deg,#040b15d9,transparent 80%)}
.sg-shell{margin:auto;padding:var(--topgap) max(5vw,env(safe-area-inset-right)) var(--btmgap) max(5vw,env(safe-area-inset-left));width:min(100%,1780px);min-height:100%;display:flex;align-items:center;justify-content:center;gap:clamp(24px,6vw,120px)}
.sg-sidebar{flex:1 1 auto;max-width:460px;min-width:0;display:flex;flex-direction:column;gap:clamp(14px,2.7vh,32px)}
.sg-header{display:flex;align-items:center;gap:16px;color:var(--aqua)}
.sg-header>svg{width:38px;height:38px}
.sg-console .sg-kicker{font:400 .83rem/1.4 Mono,monospace;text-transform:uppercase;letter-spacing:.13em;color:var(--aqua)}
.sg-console h2{font:700 clamp(2.4rem,4vw,4.45rem)/.98 Barlow,sans-serif;color:var(--pale);text-transform:uppercase;letter-spacing:.025em;margin:0}
.sg-console .sg-desc{font:400 clamp(1rem,1.28vw,1.25rem)/1.45 DM,sans-serif;color:#d7e3e8;max-width:38ch;margin:0}
.sg-console .sg-desc b{color:var(--aqua)}.sg-console .sg-desc em{font-style:normal;font-weight:700;color:var(--fire)}
.sg-buttons{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.sg-console button{font-family:DM,sans-serif;letter-spacing:normal;cursor:pointer;touch-action:manipulation}
.sg-console button:disabled{opacity:.55;cursor:default}
.sg-console .sg-hint,.sg-console .sg-icon{min-height:44px;display:flex;align-items:center;justify-content:center;border:1px solid #91cdd366;background:#091e2dbf;color:#e8fbfc;font-weight:700}
.sg-console .sg-icon{width:44px;flex:none;border-radius:50%}
.sg-console .sg-icon svg,.sg-hint svg{width:21px;height:21px}
.sg-console .sg-hint{padding:0 16px;gap:10px}
.sg-console .sg-hint b{color:var(--aqua);font:400 1rem Mono,monospace}
.sg-console .sg-icon:hover,.sg-console .sg-hint:hover:not(:disabled){color:var(--fire);border-color:var(--fire)}
.sg-metrics{position:relative;padding:14px 0 6px;border-top:1px solid #a5cbcf50}
.sg-metrics>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sg-metrics b{font:700 1.65rem Barlow,sans-serif;letter-spacing:.03em;color:var(--aqua)}
.sg-metrics b span{font:400 .9rem Mono,monospace;color:#b5c9d0}
.sg-metrics .sg-meter{height:6px;display:flex;align-items:stretch;gap:3px;margin-top:7px}
.sg-meter i{flex:1;background:#b4d4de29;transform:skew(-16deg);transition:background-color .2s}
.sg-meter i.sg-lit{background:var(--aqua);box-shadow:0 0 10px #6cfff12b}
.sg-metrics.sg-low .sg-meter i.sg-lit{background:var(--fire)}.sg-metrics.sg-low b{color:var(--fire)}
.sg-console .sg-readout{font:400 .82rem/1.4 Mono,monospace;letter-spacing:.025em;color:#c2d8df;min-height:1.4em;margin:0}
.sg-console .sg-readout[data-tip=true]{color:#ffd599}
.sg-display{position:relative;flex:0 0 auto;width:var(--grid);aspect-ratio:1;isolation:isolate}
.sg-dial{position:absolute;inset:-7%;width:114%;height:114%;overflow:visible;z-index:-1;opacity:.77;pointer-events:none}
.sg-dial .sg-rotor{transform-origin:50% 50%;animation:sg-orbit 48s linear infinite}
.sg-board{position:absolute;inset:8%;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-template-rows:repeat(var(--n),minmax(0,1fr));box-shadow:0 10px 56px #000b,0 0 0 5px #061321a6,0 0 0 6px #97c6d861;background:#04111c}
.sg-pad{position:absolute;inset:calc(8% - 11px);pointer-events:none}
.sg-pad i{display:block;position:absolute;border-color:#c1e9e8;border-style:solid;border-width:2px 0 0 2px;width:6%;height:6%}
.sg-pad i:nth-child(1){left:0;top:0}.sg-pad i:nth-child(2){right:0;top:0;transform:rotate(90deg)}.sg-pad i:nth-child(3){left:0;bottom:0;transform:rotate(-90deg)}.sg-pad i:nth-child(4){right:0;bottom:0;transform:rotate(180deg)}
.sg-gridcell{position:relative;min-width:0;min-height:0;display:block;isolation:isolate;overflow:visible;outline:none;background:none;padding:0;box-shadow:none;border:0}
.sg-gridcell:before{content:'';position:absolute;inset:2%;clip-path:polygon(0 0,90% 0,100% 10%,100% 100%,10% 100%,0 90%);background:radial-gradient(ellipse at 54% 44%,#2844558c,transparent 75%),linear-gradient(135deg,#263d4d,#0c1f2c 83%);box-shadow:inset 1px 1px 0 #c9f6ff38,inset -2px -2px 0 #010d1b;z-index:-1}
.sg-gridcell.sg-on:before{background:radial-gradient(#277f83aa,#122b36);box-shadow:inset 0 0 0 1px #86f5e04a,inset 0 0 26px #57f8fa22}
.sg-gridcell.sg-sealed:before{background:repeating-linear-gradient(-45deg,#06131c 0 5px,#101e29 5px 6px)}
.sg-gridcell.sg-sealed svg{color:#546a79}
.sg-console .sg-gridcell:focus-visible,.sg-console .sg-gridcell.sg-focus{z-index:3;outline:2px solid var(--fire);outline-offset:-3px}
.sg-console .sg-gridcell.sg-focus{box-shadow:inset 0 0 22px #ff995985,0 0 10px #ff995938}
@media(hover:hover){.sg-console button.sg-gridcell:hover:before{background-color:#31505c;filter:brightness(1.4)}}
.sg-gridcell svg{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;transform-origin:center;transition:transform .2s cubic-bezier(.2,.62,.32,1)}
.sg-gridcell .sg-clad{stroke:#081724;stroke-width:20;stroke-linecap:butt}
.sg-gridcell .sg-line{stroke:#92aebc;stroke-width:12}
.sg-gridcell .sg-core{stroke:#dbe8ed;stroke-width:3;opacity:.75}
.sg-gridcell .sg-ring{fill:#0a1825;stroke:#b2cbd8;stroke-width:2}
.sg-gridcell .sg-crystal{fill:#8eaabf;stroke:#e6f4fa;stroke-width:1}
.sg-gridcell .sg-light{fill:#243d51}
.sg-gridcell .sg-flow{display:none;stroke:#f1fff7;stroke-width:4;stroke-dasharray:7 26;animation:sg-trace .75s linear infinite}
.sg-gridcell.sg-on .sg-line{stroke:#4be0cf;filter:drop-shadow(0 0 4px #5effebc9)}
.sg-gridcell.sg-on .sg-core{stroke:#eafffb}.sg-gridcell.sg-on .sg-flow{display:block}
.sg-gridcell.sg-on .sg-crystal{fill:#dffef7;stroke:#a0fff5;filter:drop-shadow(0 0 5px #69fff5)}
.sg-gridcell.sg-on .sg-ring{stroke:#97fff5}
.sg-gridcell.sg-on .sg-light{fill:#fafffc}
.sg-gridcell .sg-flow.sg-reversed{animation-direction:reverse}
.sg-port{position:absolute;width:11%;aspect-ratio:1;top:var(--y);transform:translateY(-50%);pointer-events:none}
.sg-origin{left:-2.6%;color:var(--aqua)}.sg-goal{right:-2.6%;color:var(--fire)}
.sg-port svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 5px currentColor)}
.sg-goal svg{transform:rotate(180deg)}
.sg-port .sg-lens{animation:sg-pulse 1.75s ease-in-out infinite}
.sg-console .sg-obscure{position:absolute;inset:0;z-index:7;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;background:#020b14c9;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:max(2vh,calc(env(safe-area-inset-top,0px) + 8px)) max(4vw,env(safe-area-inset-right)) max(2vh,calc(env(safe-area-inset-bottom,0px) + 8px)) max(4vw,env(safe-area-inset-left));overscroll-behavior:contain}
.sg-console .sg-wire{max-height:100%;display:flex;flex-direction:column;overflow:hidden;overscroll-behavior:contain;width:min(510px,100%);padding:clamp(20px,3.4vw,42px);border:1px solid #8fb9c95e;background:linear-gradient(130deg,#122a39,#05121f);box-shadow:0 24px 70px #000c}
.sg-wire h2{font-size:clamp(2rem,3vw,3rem);margin:12px 0 14px}
.sg-wire p{font:400 1rem/1.48 DM,sans-serif;margin:0 0 15px;color:#e3ecf0}
.sg-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;-webkit-overflow-scrolling:touch}.sg-wire .sg-claim{flex:none;font:700 1.16rem Barlow,sans-serif;background:#ff9b5c;color:#0c1822;text-transform:uppercase;letter-spacing:.08em;padding:12px 22px;min-height:46px;margin-top:6px;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%);width:100%}
.sg-wire .sg-claim:hover{background:#ffbe8d}
.sg-wire .sg-claim:focus-visible{box-shadow:inset 0 0 0 3px #fff}
.sg-wire .sg-bounty{display:flex;align-items:center;gap:18px;margin:21px 0;color:var(--aqua);font:700 1.38rem Barlow,sans-serif;letter-spacing:.06em;text-transform:uppercase}
.sg-platform{display:contents}.sg-shell[inert] *{animation-play-state:paused!important}.sg-console.sg-still *{animation:none!important;transition:none!important}
@keyframes sg-trace{to{stroke-dashoffset:-33}}
@keyframes sg-orbit{to{transform:rotate(1turn)}}
@keyframes sg-pulse{0%,100%{opacity:1}50%{opacity:.4}}
@media(max-aspect-ratio:11/10){
 .sg-console{--grid:min(91vw,55vh,590px)}
 .sg-shell{flex-direction:column;gap:1vh;padding-top:max(2.8vh,env(safe-area-inset-top));padding-bottom:max(2vh,env(safe-area-inset-bottom));justify-content:safe center}
 .sg-sidebar{display:contents}
 .sg-header,.sg-console h2,.sg-console .sg-desc,.sg-metrics,.sg-buttons,.sg-console .sg-readout{width:min(100%,520px)}
 .sg-header{order:1;gap:9px}.sg-header>svg{width:24px;height:24px}
 .sg-console .sg-kicker{font-size:.76rem}
 .sg-console h2{order:2;font-size:clamp(1.95rem,4vh,3rem)}
 .sg-console .sg-desc{order:3;font-size:1rem;line-height:1.37}
 .sg-display{order:4}
 .sg-metrics{order:5;border-top:0;padding:0 0 4px}
 .sg-metrics .sg-meter{margin-top:4px}
 .sg-metrics b{font-size:1.28rem}
 .sg-console .sg-readout{order:6;font-size:.8rem;min-height:1.4em}
 .sg-buttons{order:7;gap:8px}
 .sg-buttons .sg-hint{flex:1}
}
@media(max-height:690px) and (max-aspect-ratio:11/10){.sg-console{--grid:min(90vw,48vh)}.sg-console .sg-desc{font-size:.95rem}.sg-shell{gap:4px}.sg-console .sg-kicker{font-size:.72rem}.sg-console .sg-readout{min-height:1.4em}.sg-header>svg{width:20px;height:20px}}
@media(max-height:620px) and (min-aspect-ratio:11/10){
 .sg-console{--grid:min(50vw,82vh)}
 .sg-shell{gap:4vw;padding-left:max(4vw,env(safe-area-inset-left));padding-right:max(4vw,env(safe-area-inset-right))}
 .sg-sidebar{gap:10px}.sg-console h2{font-size:clamp(1.8rem,5.5vh,2.55rem)}
 .sg-header{gap:10px}.sg-header>svg{width:25px;height:25px}
 .sg-console .sg-kicker{font-size:.73rem}.sg-console .sg-desc{font-size:.95rem;line-height:1.34}
 .sg-metrics{padding:0 0 4px;border:0}.sg-metrics b{font-size:1.25rem}
 .sg-console .sg-readout{font-size:.76rem}
 .sg-buttons{gap:7px}.sg-buttons .sg-hint{padding:0 12px;gap:6px}
 .sg-console .sg-icon,.sg-console .sg-hint{min-height:44px}.sg-console .sg-icon{width:44px}
}
@media(max-height:400px) and (min-aspect-ratio:11/10){.sg-header{display:none}.sg-sidebar{gap:8px}.sg-console .sg-readout{min-height:1.4em}}

/* Follow the actual playing surface as the phone toolbar and safe insets change. */
@media (max-aspect-ratio:11/10),(max-height:620px){
 .sg-console{--topgap:max(8px,calc(env(safe-area-inset-top,0px) + 4px));--btmgap:max(9px,calc(env(safe-area-inset-bottom,0px) + 5px))}
 .sg-shell{padding-top:var(--topgap);padding-bottom:var(--btmgap);justify-content:safe center}
 .sg-console .sg-wire{padding:clamp(13px,3.5vw,22px)}
 .sg-wire h2{margin:6px 0 10px;font-size:1.85rem}
 .sg-wire .sg-bounty{font-size:1.16rem;margin:14px 0;flex-wrap:wrap;gap:8px 18px}
 .sg-wire .sg-claim{margin-top:10px}
 .sg-wire p{font-size:.98rem;line-height:1.4;margin-bottom:12px}
 .sg-console .sg-obscure{backdrop-filter:none;-webkit-backdrop-filter:none;background:#020a15e6}
 .sg-display .sg-dial{width:101%;height:101%;inset:-.5%}
 .sg-console .sg-buttons{flex-wrap:nowrap}
 .sg-console .sg-gridcell:active:before{box-shadow:inset 0 0 0 2px #c7ece5,inset 0 0 15px #8bffeb44}
 .sg-platform .sg-gridcell svg{transition-duration:.14s}
}
@supports (container-type:size){
 @media (max-aspect-ratio:11/10),(max-height:620px){
  .sg-shell{height:100%}
  .sg-platform{display:grid;grid-template:100% / 100%;place-items:center;container-type:size}
  .sg-platform .sg-display{width:min(94cqw,calc(100cqh + 8px),610px);height:auto}
 }
 @media (min-aspect-ratio:11/10) and (max-height:620px){
  .sg-shell{gap:clamp(12px,3vw,38px);padding-inline:max(3vw,calc(env(safe-area-inset-left,0px) + 4px)) max(3vw,calc(env(safe-area-inset-right,0px) + 4px))}
  .sg-sidebar{flex:1 0 min(222px,42vw)}
  .sg-platform{flex:0 1 min(54vw,100dvh);min-width:min(280px,44vw);height:100%}
 }
 @media(max-aspect-ratio:11/10){
  .sg-platform{width:min(97vw,650px);flex:1 0 254px;max-height:min(104vw,680px);order:4}
  .sg-shell{gap:clamp(5px,1dvh,15px)}
 }
}
@media (max-aspect-ratio:11/10) and (max-height:620px){
 .sg-header{display:none}
 .sg-shell{gap:4px}
 .sg-console h2{font-size:1.82rem}
 .sg-console .sg-readout{font-size:.77rem;letter-spacing:0}
}
@media (max-height:400px) and (min-aspect-ratio:11/10){
 .sg-sidebar{gap:clamp(5px,2.3vh,9px)}
 .sg-wire .sg-bounty{margin:8px 0}
 .sg-console .sg-wire{padding:12px 16px}
 .sg-console .sg-desc{font-size:.94rem;line-height:1.28}
 .sg-console .sg-readout{font-size:.76rem;letter-spacing:0}
 .sg-console .sg-hint{padding-inline:10px}
 .sg-console .sg-buttons .sg-hint{flex:1}
}
@media (pointer:coarse),(max-aspect-ratio:11/10),(max-height:620px){
 .sg-dial .sg-rotor{animation:none}
 .sg-console .sg-keys{display:none}
 .sg-gridcell.sg-on .sg-flow{animation-duration:1s;animation-timing-function:steps(12,end)}
 .sg-gridcell.sg-on .sg-line,.sg-gridcell.sg-on .sg-crystal{filter:none}
}
@media(prefers-reduced-motion:reduce){.sg-console *{animation:none!important;transition:none!important}}
`;
 const symbols={
  signal:'M9 8 5 12l4 4m6-8 4 4-4 4M6 4l-5 8 5 8M18 4l5 8-5 8M12 9l1.7 3-1.7 3-1.7-3z',
  hint:'M12 2v4m0 12v4M2 12h4m12 0h4M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 5 2 3-2 3-2-3z',
  help:'M5.5 8a6.5 6 0 1 1 10.7 4.6Q12 15 12 17m0 3v1',
  close:'M5 5l14 14M5 19 19 5'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[k]+'"/></svg>';
 const icon=(k,label)=>'<button type="button" data-sg="'+k+'" class="sg-icon" aria-label="'+label+'" title="'+label+'">'+svg(k)+'</button>';
 const port=(k,i,n)=>'<div class="sg-port sg-'+k+'" style="--y:'+(8+84*(Math.floor(i/n)+.5)/n)+'%" aria-hidden="true"><svg fill="none" stroke="currentColor" viewBox="0 0 100 100"><path d="M52 50H100" stroke-width="10"/><circle cx="35" cy="50" r="30" fill="#07131f" stroke-width="3"/><path d="M35 28L53 50 35 72 17 50Z" stroke-width="3"/><path class="sg-lens" d="M35 37L45 50 35 63 25 50Z" fill="currentColor"/></svg></div>';
 function dial(){
   return '<svg class="sg-dial" viewBox="0 0 600 600" fill="none" stroke="#97dadf" aria-hidden="true"><circle cx="300" cy="300" r="282" stroke-opacity=".2"/><circle class="sg-rotor" cx="300" cy="300" r="274" stroke-width="9" stroke-dasharray="1 7.61" stroke-opacity=".43"/><circle cx="300" cy="300" r="253" stroke-opacity=".25"/><circle class="sg-rotor" cx="300" cy="300" r="256" stroke-width="3" stroke-dasharray="54 147" stroke-opacity=".58"/></svg>';
 }
 const coords={1:'50 0',2:'100 50',4:'50 100',8:'0 50'};
 function tile(mask,i){
  if(!mask)return '<div class="sg-gridcell sg-sealed" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2"><path d="M40 40l20 20M40 60l20-20"/><circle cx="50" cy="50" r="19"/></svg></div>';
  const [a,b]=dirs.filter(d=>mask&d);
  const line='M'+coords[a]+' L50 50 L'+coords[b];
  const pipe=['clad','line','core','flow'].map(k=>'<path class="sg-'+k+'" d="'+line+'" stroke-linejoin="round"/>').join('');
  return '<button type="button" class="sg-gridcell" data-turn="'+i+'"><svg viewBox="0 0 100 100" aria-hidden="true" fill="none">'+pipe+'<circle class="sg-ring" cx="50" cy="50" r="18"/><path class="sg-crystal" d="M50 36L60 50 50 64 40 50Z"/><path class="sg-light" d="M50 39L50 61 43 50Z"/><path d="M82 16h5m-72 67h5" stroke="#d4f4ff" stroke-opacity=".45" stroke-width="2"/></svg></button>';
 }
 function markup(board,names,chapter){
  const {n,cells,start,end,hints,allowance}=board;
  return '<style>'+css+'</style><div class="sg-shell"><div class="sg-sidebar">'+
   '<div class="sg-header">'+svg('signal')+'<span class="sg-kicker">Skeniranje · '+names[chapter-1]+'</span></div>'+
   '<h2 id="sg-title">Prekinuti signal</h2>'+
   '<p class="sg-desc">Dodir okreće polje udesno. Spoji <b>tirkizni izvor</b> i <em>narandžasti prijemnik</em>.</p>'+
   '<div class="sg-metrics"><div><span class="sg-kicker">Preostali potezi</span><b><span></span></b></div><div class="sg-meter" aria-hidden="true">'+'<i></i>'.repeat(allowance)+'</div></div>'+
   '<p class="sg-readout" role="status" aria-live="polite"></p>'+
   '<div class="sg-buttons"><button type="button" data-sg="hint" class="sg-hint">'+svg('hint')+'Trag <b>'+hints+'</b></button>'+icon('help','Kako igrati')+icon('close','Izađi bez trošenja pokušaja')+'</div></div>'+
   '<div class="sg-platform"><div class="sg-display">'+dial()+'<div class="sg-pad" aria-hidden="true"><i></i><i></i><i></i><i></i></div>'+
   '<div class="sg-board" role="group" aria-label="Kristalni vodovi" style="--n:'+n+'">'+cells.map(tile).join('')+'</div>'+port('origin',start,n)+port('goal',end,n)+'</div></div></div>'+
   '<div class="sg-obscure" hidden><div class="sg-wire" role="dialog" aria-modal="true" aria-labelledby="sg-wire-title"></div></div>';
 }
 const lore=[
  '„Ako nas neko čuje, u žutom kontejneru ostavili smo zalihe.“ Ispod nas, među solju, zasvijetli crvena lampica.',
  'Poslije trećeg udara groma radio ponovi nekoliko tonova. Stara skladišna vrata pod korijenjem kliznu u stranu.',
  'U šumu prepoznajem svoju staru pozivnu oznaku. Na ledu treperi svjetlo naše izgubljene kapsule.',
  '„Za one koji se vraćaju.“ Glas s druge strane jezera zvuči baš kao moj. Na površinu ispliva sanduk.'
 ];
 const zoneLabels=['Jadran','Šuma','Sjever','Ogledalo'];
 const cardinal=['gore','desno','dolje','lijevo'];
 window.signalPuzzle=function signalPuzzle(element,options,done){
  const chapter=Math.max(1,Math.min(4,options.chapter|0));
  const board=generate({...options,chapter});
  const {n,start,end,cells,allowance}=board;
  const root=document.createElement('section'),prevFocus=document.activeElement;
  root.className='sg-console'+(options.motion===false?' sg-still':'');
  root.tabIndex=-1;
  root.setAttribute('aria-labelledby','sg-title');
  if(options.bg)root.style.backgroundImage='url("'+options.bg+'")';
  root.innerHTML=markup(board,zoneLabels,chapter);
  element.replaceChildren(root);
  const q=s=>root.querySelector(s),sound=k=>window.sfx?.(k);
  const tiles=[...root.querySelectorAll('.sg-gridcell')],meter=[...root.querySelectorAll('.sg-meter i')];
  const shell=q('.sg-shell'),pane=q('.sg-obscure'),wire=q('.sg-wire'),readout=q('.sg-readout');
  const turns=Array(n*n).fill(0),initial=cells.slice();
  let left=allowance,hints=board.hints,tip=null,closed=false,resolved=null,restore=null;
  function destroy(){
   if(closed)return;
   closed=true;
   window.removeEventListener('keydown',key,true);
   root.removeEventListener('click',click);
   root.remove();
   if(prevFocus?.isConnected)prevFocus.focus?.({preventScroll:true});
  }
  function exit(){
   if(closed)return;
   const result=resolved||{won:false,aborted:true,score:0};
   destroy();
   done(result);
  }
  function modal(help=false){
   if(help)restore=document.activeElement;
   const win=resolved?.won;
   const tag=help?'Uputstvo':win?'Veza uspostavljena':'Veza prekinuta';
   const title=help?'Poveži kristale':win?'Paket pronađen':'Signal se izgubio';
   const body=help?
    '<p>Svaki dodir okreće polje za 90° u smjeru kazaljke na satu i troši jedan potez. Svjetlost prati spojene vodove. Tamna polja s krstićem ostaju zatvorena.</p><p>Dovoljan je jedan neprekinuti vod od lijevog izvora do desnog prijemnika. Ostale kristale možeš zanemariti.</p><p>Trag označava sljedeće polje i pokazuje broj okreta.<span class="sg-keys"> Strelicama biraš polje, razmaknicom ili tasterom Enter ga okrećeš.</span></p><p>Ako izađeš prije kraja, možeš pokušati ponovo. Ako potrošiš sve poteze bez uspjeha, gubiš samo priliku za dodatne zalihe iz ovog signala.</p>':
    win?'<p>'+lore[chapter-1]+'</p>':'<p>Potrošili smo sve poteze. Brod i zalihe su na sigurnom. ' + (chapter<4?'Novi pokušaj čeka te u sljedećem poglavlju.':'Na ovom putu nema više signala za skeniranje.')+'</p>';
   const extra=help||win?'<div class="sg-bounty"><span>Dijelovi +4</span><span>Gorivo +2</span></div>':'';
   wire.innerHTML='<div class="sg-scroll"><span class="sg-kicker">'+tag+'</span><h2 id="sg-wire-title">'+title+'</h2>'+body+extra+'</div><button type="button" class="sg-claim" data-sg="confirm">'+(help?'Nastavi skeniranje':win?'Preuzmi zalihe':'Vrati se na kartu')+'</button>';
   pane.hidden=false;shell.inert=true;root.scrollTop=0;root.style.overflow='hidden';wire.scrollTop=0;
   wire.querySelector('button').focus({preventScroll:true});
  }
  function dismiss(){
   if(resolved)return exit();
   pane.hidden=true;shell.inert=false;root.style.overflow='';restore?.focus({preventScroll:true});
  }
  function draw(){
   const {stream,won}=live(board);
   cells.forEach((m,i)=>{
    if(!m)return;
    const el=tiles[i],linked=stream.get(i);
    el.classList.toggle('sg-on',!!linked);
    el.classList.toggle('sg-focus',tip?.i===i);
    el.querySelector('svg').style.transform='rotate('+(turns[i]*90)+'deg)';
    if(linked){
     let inlet=dirs.find(d=>initial[i]&d);
     for(let j=turns[i]%4;j>0;j--)inlet=rotate(inlet);
     el.querySelector('.sg-flow').classList.toggle('sg-reversed',inlet!==linked.inlet);
    }
    el.setAttribute('aria-label','Red '+(Math.floor(i/n)+1)+', kolona '+(i%n+1)+', '+dirs.flatMap((d,j)=>m&d?[cardinal[j]]:[]).join(' i ')+(i===start?', izvor':i===end?', prijemnik':'')+(linked?', aktivno':''));
   });
   q('.sg-metrics b').innerHTML=fixed(left)+'<span> / '+fixed(allowance)+'</span>';
   q('.sg-metrics').classList.toggle('sg-low',left<4);
   meter.forEach((el,i)=>el.classList.toggle('sg-lit',i<left));
   q('.sg-hint b').textContent=hints;
   q('.sg-hint').disabled=!hints||!!tip;
   readout.dataset.tip=String(!!tip);
   let text='Nagrada · dijelovi +4 · gorivo +2';
   if(tip)text='Red '+(Math.floor(tip.i/n)+1)+', kolona '+(tip.i%n+1)+' · '+(tip.turns===1?'još 1 okret':'još '+tip.turns+' okreta')+'.';
   else if(!stream.size)text='Okreni kristal uz izvor.';
   else if(left<allowance)text='Aktivni kristali · '+stream.size;
   readout.textContent=text;
   if(won||left===0){
    resolved={won,aborted:false,score:won?left:0};
    sound(won?'success':'fail');
    modal();
   }
   return stream.size;
  }
  let active=draw();
  function turn(i){
   if(!cells[i]||resolved||!pane.hidden||closed)return;
   if(tip?.i!==i||--tip.turns===0)tip=null;
   cells[i]=rotate(cells[i]);turns[i]++;left--;
   const count=draw();
   if(!resolved)sound(count>active?'charge':'signal');
   active=count;
  }
  function hint(){
   if(!hints||tip||resolved)return;
   const solution=solve(board);
   const pick=solution.route.find(step=>step.turns>0);
   if(!pick)return;
   tip=pick;hints--;sound('signal');draw();
   tiles[pick.i].focus({preventScroll:true});
  }
  function click(e){
   const el=e.target.closest('button');
   if(!el||el.disabled||closed||!root.contains(el))return;
   e.stopPropagation();
   if(el.dataset.turn!=null)return turn(+el.dataset.turn);
   const cmd=el.dataset.sg;
   if(cmd==='hint')return hint();
   sound('tap');
   if(cmd==='help')modal(true);
   if(cmd==='close')exit();
   if(cmd==='confirm')dismiss();
  }
  function key(e){
   if(closed||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape'){
    e.preventDefault();e.stopImmediatePropagation();
    if(!e.repeat){if(pane.hidden)exit();else dismiss()}
    return;
   }
   if(!pane.hidden&&e.key==='Tab'){e.preventDefault();wire.querySelector('button').focus();return}
   if(e.key==='Enter'||e.key===' '){
    if(e.repeat)e.preventDefault();
    e.stopImmediatePropagation();return;
   }
   if(!pane.hidden)return;
   const direction={ArrowUp:1,ArrowRight:2,ArrowDown:4,ArrowLeft:8}[e.key];
   if(!direction)return;
   e.preventDefault();e.stopImmediatePropagation();
   let i=tiles.indexOf(document.activeElement);
   if(i<0)i=start;
   else {
    do{i=nextIndex(i,direction,n)}while(i>=0&&i<n*n&&!cells[i]);
   }
   if(cells[i])tiles[i].focus();
  }
  root.addEventListener('click',click);
  window.addEventListener('keydown',key,true);
  root.focus({preventScroll:true});
  sound('signal');
  return {destroy};
 };
})();
