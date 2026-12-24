/* shared state, sound, animation helpers, login, menu, intro, gift */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const APP=$('#app'),STAGE=$('#stage');
const I=n=>(DB.items[n]&&DB.items[n].img)||(DB.dudes[n]&&DB.dudes[n].img)||'a/'+n+'.png',rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
const NAMES=['fred','ron','john','bob','theron','esbraz','naz','mikel','gustavo'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const allDudes=()=>[...NAMES,...Object.keys(DB.dudes)],dudeName=n=>DB.dudes[n]?DB.dudes[n].name:n;
const HEAD={fred:[376,112,819,547],ron:[279,186,886,570],bob:[335,205,797,648],theron:[346,140,827,596],esbraz:[298,242,905,533],naz:[313,112,745,547],mikel:[290,160,763,559],gustavo:[112,138,987,466],john:[300,80,800,650]};
const D=()=>S.dudes[S.cur];

/* ---- audio ---- */
const cache={};let music=null,musicName='',unlocked=false;
function sfx(n,vol=1,max){try{const a=(cache[n]=cache[n]||new Audio(n.startsWith('data:')?n:'a/'+n+'.mp3')).cloneNode();a.volume=clamp(vol*S.vs,0,1);a.play().catch(()=>{});if(max)setTimeout(()=>a.pause(),max);return a}catch(e){return{pause(){}}}}
function playMusic(n){if(n=='m_home'&&D()&&D().asleep)n='m_sleep';else if(R.xmas&&(n=='m_home'||n=='m_menu'))n='x'+n.slice(1);if(n===musicName&&music)return;music&&music.pause();musicName=n;music=null;if(!n)return;music=new Audio('a/'+n+'.mp3');music.loop=true;music.volume=S.vm*.6;if(unlocked)music.play().catch(()=>{})}
addEventListener('pointerdown',()=>{if(!unlocked){unlocked=true;music&&music.play().catch(()=>{})}},true);
addEventListener('click',e=>{if(e.target.closest('button,.nav>div,header span'))sfx('s_click')},true);
document.addEventListener('visibilitychange',()=>{if(music)document.hidden?music.pause():unlocked&&music.play().catch(()=>{})});

/* ---- animation ---- */
const anim=(e,k,o)=>e&&e.animate(k,typeof o=='number'?{duration:o,easing:'ease-in-out'}:o);
let timers=[];const later=(f,ms)=>{const t=setTimeout(f,ms);timers.push(t);return t},every=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function screen(html){hush();timers.forEach(clearTimeout);timers=[];stopSong();STAGE.innerHTML=`<div class="screen">${html}</div>`;$$('.fx,.toast',APP).forEach(e=>e.remove());save();return STAGE.firstChild}
let wiping=false;
function go(fn){if(wiping)return;wiping=true;const w=$('#wipe');
 anim(w,[{transform:'translateX(120%)'},{transform:'translateX(0)'}],{duration:260,easing:'cubic-bezier(.5,0,.8,.5)',fill:'forwards'}).onfinish=()=>{fn();anim(w,[{transform:'translateX(0)'},{transform:'translateX(-120%)'}],{duration:330,easing:'cubic-bezier(.2,.5,.4,1)',fill:'forwards'}).onfinish=()=>{wiping=false}}}
function toast(t,ms=1800){$$('.toast',APP).forEach(e=>e.remove());const e=el(`<div class="toast">${t}</div>`);APP.append(e);setTimeout(()=>e.remove(),ms)}
function burst(x,y,chars,n=10,spread=120,color){for(let i=0;i<n;i++){const p=el(`<div class="fx" style="left:${x}px;top:${y}px;font-size:${1+Math.random()}em;color:${color||pick(['#000','#f33','#ffa000','#00c3ff'])}">${pick(chars)}</div>`);APP.append(p);
 const a=Math.random()*6.28,d=spread*(.4+Math.random());anim(p,[{transform:'translate(-50%,-50%) scale(.2)'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-40}px) scale(1.2) rotate(${rnd(360)}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+90}px) rotate(${rnd(720)}deg)`,opacity:0}],{duration:900+rnd(500),easing:'ease-out'}).onfinish=()=>p.remove()}}
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
function flyCoins(from,n){const to=$('.coins img');if(!to||!from)return;if(n>0)sfx('s_coin',.8);const[x,y]=mid(from),[tx,ty]=mid(to);for(let i=0;i<Math.min(n,12);i++){const c=el(`<img class="fx" src="${I('coin')}" style="left:${x-15}px;top:${y-15}px;width:30px;z-index:130">`);APP.append(c);
 anim(c,[{transform:'none'},{transform:`translate(${rnd(120)-60}px,${-40-rnd(60)}px) scale(1.3)`,offset:.35},{transform:`translate(${tx-x}px,${ty-y}px) scale(.8)`}],{duration:700,delay:i*60,easing:'cubic-bezier(.5,0,.6,1)',fill:'both'}).onfinish=()=>{c.remove();anim(to,[{scale:1.4},{scale:1}],200)}}}

/* ---- dude ---- */
const faceSrc=(n,m)=>DB.dudes[n]?I(n):I((n=='john'?'j_':n=='bob'?'b_':'f_')+m);
function faceBox(n){if(n=='john')return[455,215,300,320];const[a,b,c,d]=HEAD[n],w=(c-a)*.72,h=(d-b)*.72;return[(a+c-w)/2,(b+d-h)/2,w,h]}
/* what a dude has on: one id (old saves) or a list of them */
const worn=a=>[].concat(a||[]).filter(id=>id&&getItem(id).name);
function accHTML(n,acc){const pc=v=>v/10.8+'%',hb=HEAD[n]||HEAD.john,top=hb[1],cx=n=='john'||!HEAD[n]?540:(hb[0]+hb[2])/2,wh=DB.items[acc]&&DB.items[acc].where;
 if(wh)return`<img src="${I(acc)}" style="left:${wh.x}%;top:${wh.y}%;width:${wh.w}%">`;
 const X={x_scarf:w=>[cx-w*.42,hb[3]-w*.14,w*.84],x_beanie:w=>[cx-w*.55,top-w*.4,w*1.1]}[acc];
 if(X){const[l,t,z]=X(hb[2]-hb[0]);return`<img src="${I(acc)}" style="left:${pc(l)};top:${pc(t)};width:${pc(z)}">`}
 if(acc=='x_mitten')return[-1,1].map(k=>`<img src="${I(acc)}" style="left:${pc(cx+k*200-70)};top:${pc(hb[3]+(1080-hb[3])*.28)};width:${pc(140)};transform:scaleX(${k})">`).join('');
 if(acc=='wings')return'';
 return`<img src="${I(acc)}" style="left:${pc(cx-200)};top:${pc(top-(acc=='mustache'?90:180))};width:${pc(400)};height:${pc(240)};object-position:bottom">`}
function dudeHTML(n,mood='normal',acc=''){const on=worn(acc),pc=v=>v/10.8+'%';
 const face=()=>{if(!HEAD[n])return'';const[x,y,w,h]=faceBox(n);return`<img class="face" src="${faceSrc(n,mood)}" style="left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}">`};
 const W=on.includes('wings')&&!(DB.items.wings&&DB.items.wings.where)?`<img src="${I('wings')}" style="left:2%;top:50%;width:40%"><img src="${I('wings')}" style="right:2%;top:50%;width:40%;transform:scaleX(-1)">`:'';
 return `<div class="dude">${W}<img src="${I(n)}" style="left:0;top:0;width:100%">${face()}${on.map(a=>accHTML(n,a)).join('')}</div>`}

/* ---- login, menu ---- */
function login(msg){playMusic('m_menu');let show=false,mode=Object.keys(DB.accounts).length?'login':'signup';const s=screen(`<img class="bg" src="${I(isPC()?'menu_pc':'menu')}" style="opacity:.35"><div class="col" style="position:relative;width:min(84%,420px);margin:12vh auto 0"><div class="pop" style="font-size:1.8em">NEW TO RaMD?</div>
<div class="pop" style="display:flex;width:100%"><button style="flex:1" id="li">login</button><button style="flex:1" id="su">signup</button></div>
<input type="text" id="u" placeholder="name" maxlength="20"><div style="position:relative;width:100%"><input type="password" id="p" placeholder="password"><img id="eye" class="abs tap" src="${I('eyeclosed')}" style="right:10px;top:50%;translate:0 -50%;width:1.6em;height:1.4em;object-fit:contain"></div>
<button id="ok" class="pop" style="font-size:1.5em;width:50%">OK</button><div id="er" style="color:#f00;text-align:center">${msg||''}</div></div>`);
 const set=m=>{mode=m;$('#li').style.textDecoration=m=='login'?'underline':'';$('#su').style.textDecoration=m=='signup'?'underline':''};set(mode);
 $('#eye',s).onclick=()=>{show=!show;$('#p').type=show?'text':'password';$('#eye').src=I(show?'eyeopen':'eyeclosed');anim($('#eye'),[{scale:'1 .1'},{scale:1}],200)};
 $('#li',s).onclick=()=>set('login');$('#su',s).onclick=()=>set('signup');
 $('#ok',s).onclick=async()=>{const b=$('#ok');if(b.disabled)return;b.disabled=true;$('#er').textContent='...';const e=await(mode=='login'?logon:signup)($('#u').value.trim(),$('#p').value);b.disabled=false;$('#er').textContent='';if(e){$('#er').textContent=e;return anim($('#er'),[{translate:'-10px'},{translate:'10px'},{translate:0}],250)}go(menu)}}
function menu(){playMusic('m_menu');const s=screen(`<img class="bg" src="${I(isPC()?'menu_pc':'menu')}"><img id="title" src="${I('title')}">
<div id="mbtns" class="col"><button id="pl" class="pop">PLAY <img src="${I('i_play')}" style="height:.9em;vertical-align:-.1em"></button><button id="se" class="pop" style="animation-delay:.1s">SETTINGS <img src="${I('i_settings')}" style="height:1em;vertical-align:-.15em"></button><button id="ul" class="pop" style="animation-delay:.2s">Useless button</button></div>`);
 $('#pl',s).onclick=()=>{const on=()=>go(S.dudes.length?home:intro);R.xmas&&!S.xseen?xNotice(on):on()};$('#se',s).onclick=()=>settings();
 $('#ul',s).onclick=()=>anim($('#ul'),[{rotate:'0deg'},{rotate:'360deg'}],500)}

/* ---- intro ---- */
let typer,talker;
const hush=()=>{clearInterval(typer);talker&&talker.pause();talker=null};
function typeOut(box,text,{frames,sound,done}){hush();let i=0;const a=talker=sound?sfx(sound):null;if(a)a.loop=true;const stop=()=>{a&&a.pause();frames&&frames(0)};
 typer=every(()=>{if(!box.isConnected){clearInterval(typer);return stop()}box.textContent=text.slice(0,++i);frames&&frames(i%2);if(i>=text.length){clearInterval(typer);stop();done&&done()}},55);timers.push(setTimeout(()=>a&&a.pause(),text.length*60+200))}
function intro(){playMusic('m_menu');const s=screen(`<div id="m" class="abs" style="left:50%;bottom:30%;translate:-50% 0;width:min(84vw,48vh)"><img class="breath" src="${I('man')}" style="width:100%"></div>
<div id="bb" class="abs" style="left:50%;top:3%;width:min(70vw,34vh);aspect-ratio:1.1;scale:0"><img class="abs" src="${I('bubble')}" style="width:100%;height:100%"><div id="t" class="abs" style="inset:12% 12% 22%;display:flex;align-items:center;justify-content:center;text-align:center;font-size:1.15em"></div></div>
<div id="c" class="abs col" style="bottom:5%;left:50%;translate:-50% 0;width:min(76%,380px)"></div>`);
 const man=$('#m img',s);anim($('#m'),[{transform:'translateY(100vh) scale(.8,1.3)'},{transform:'translateY(-30px) scale(1.1,.9)',offset:.75},{transform:'none'}],{duration:1500,easing:'ease-out'});
 const say=(t,done,snd)=>{$('#c').innerHTML='';const bb=$('#bb');bb.style.scale=1;anim(bb,[{scale:.3},{scale:1.1},{scale:1}],300);if(snd)sfx(snd);typeOut($('#t'),t,{frames:k=>man.src=I(k?'man2':'man'),done})};
 const next=f=>{$('#c').innerHTML='<button class="pop" id="n">next &gt;</button>';$('#n').onclick=f};
 later(()=>say(R.lines.heya,()=>next(ask),'s_heya'),1500);
 function ask(){say(R.lines.adopt,()=>{$('#c').innerHTML='<button class="pop y" style="width:100%">YES</button><button class="pop y" id="no" style="width:100%">NO</button>';
  $$('.y').forEach(b=>b.onclick=()=>{const no=$('#no');if(!no||no.dataset.done)return;no.dataset.done=1;no.textContent='YES';anim(no,[{scale:1},{scale:'1.3 .7'},{scale:1}],300);later(()=>say(R.lines.great,()=>next(()=>go(gift))),700)})})}}

/* ---- gift roll ---- */
/* odds are only compared to each other, so any number typed in the admin panel is safe */
function weighted(pool){const w=pool.map(n=>{const v=Number(R.odds[n]??1);return v>0?Math.min(v,1e12):0}),total=w.reduce((a,b)=>a+b,0);if(!total)return pick(NAMES);let r=Math.random()*total;return pool.find((n,i)=>(r-=w[i])<0)||pick(NAMES)}
function gift(){playMusic('');const s=screen(`<div id="gw" class="abs col" style="inset:0;justify-content:center"><img id="gf" class="tap" src="${I('gift')}" style="width:min(70vw,44vh)"><div id="t" style="text-align:center;margin-top:1.2em">tap the badly wrapped gift</div></div>`);
 const gf=$('#gf',s);anim(gf,[{rotate:'-4deg'},{rotate:'4deg'},{rotate:'-4deg'}],{duration:500,iterations:Infinity});sfx('s_baby');
 let opened=false;const openIt=()=>{if(opened)return;opened=true;s.onpointerdown=s.onclick=null;anim(gf,[{scale:1},{scale:'1.3 .6'},{scale:'.8 1.3'},{scale:1.2}],{duration:600,fill:'forwards'});later(roll,650)};s.onpointerdown=s.onclick=openIt;later(openIt,3000);
 function roll(){const pool=allDudes(),win=weighted(pool),N=30,W=Math.min(innerWidth*.4,innerHeight*.24,240),list=[...Array(N+4)].map((_,i)=>i==N?win:pool[(i*4+rnd(2))%pool.length]);
  $('#gw').innerHTML=`<img class="pop" src="${I('giftopen')}" style="width:${W*1.3}px"><div style="position:relative;width:100%;height:${W*1.4}px;overflow:hidden"><img class="abs" src="${I('spin')}" style="inset:0;width:100%;height:100%"><div id="r" class="abs" style="top:${W*.2}px;left:0;display:flex">${list.map(n=>`<div style="width:${W}px;flex:none">${dudeHTML(n)}</div>`).join('')}</div><div class="abs" style="left:50%;top:0;translate:-50% 0;color:#f00;font-size:1.6em">▼</div></div><div id="t" style="font-size:1.4em;text-align:center;min-height:4em"></div>`;
  const x=innerWidth/2-(N+.5)*W,spin=sfx('s_spin');
  anim($('#r'),[{transform:`translateX(${innerWidth/2-W/2}px)`},{transform:`translateX(${x}px)`}],{duration:4200,easing:'cubic-bezier(.12,.65,.12,1)',fill:'forwards'});later(land,4300);function land(){if(!s.isConnected)return;spin.pause();sfx('s_reveal');
   S.dudes.push({n:win,food:100,happy:80,xp:0,acc:'',ts:Date.now()});S.cur=S.dudes.length-1;save();
   const w=$('#r').children[N];anim(w,[{scale:1},{scale:1.35},{scale:1.2}],{duration:500,fill:'forwards'});burst(innerWidth/2,innerHeight/2,['★','✦','♥','!'],40,Math.min(innerWidth,500)/2);
   $('#t').innerHTML=`<div class="pop">you got ${esc(dudeName(win))}!</div><button class="pop" id="n">next &gt;</button>`;$('#n').onclick=()=>go(home)}}}

const isPC=()=>innerWidth>=760&&innerWidth>innerHeight*1.1;

/* show problems on screen so they can be screenshotted */
addEventListener('error',e=>{if(e.message&&me()&&me().admin)toast('error: '+String(e.message).replace(/[<>&]/g,''),6000)});
addEventListener('unhandledrejection',e=>{const m=e.reason&&(e.reason.code||e.reason.message);if(m&&me()&&me().admin)toast('error: '+String(m).replace(/[<>&]/g,''),6000)});

/* what this player is doing, for the admin panel */
function doingNow(){if(document.hidden)return'app closed';const t=$('.panel>header span');
 if($('.adm'))return'in the admin panel';if(dying||$('.ohno')||$('#ghost'))return'watching their moviedude die';if($('#gw'))return'opening a gift';
 if($('.win'))return'shopping';
 if(t){const n=t.textContent;return n=='snowgift catcher'?'playing snowgift catcher':n.startsWith('vs ')?'playing chess '+n:n=='cup shuffle'?'playing cup shuffle (level '+S.cup+')':n=='chess'?'picking a chess bot':n=='games'?'picking a game':'looking at '+n}
 if($('.bagrow'))return'looking in their bag';if($('.nav'))return D()&&D().asleep?'their moviedude is sleeping':'nothing';
 if($('#mbtns'))return'in the menu';return'meeting the guy'}
function doingText(a,s,n){if(n==S.user)return'now: in the admin panel';return Date.now()-a.last<100000&&s.doing&&s.doing!='app closed'?'now: '+String(s.doing).replace(/[<>&]/g,''):'offline'}
function report(){if(!S.user)return;const x=doingNow();if(x!=S.doing){S.doing=x;save()}}
setInterval(report,2000);document.addEventListener('visibilitychange',report);
