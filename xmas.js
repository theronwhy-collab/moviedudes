/* Christmas event. The admin can switch all of it off in Admin > rules */
const XI={x_hotchoco:{warm:70,cur:'cookie',x:1},x_custard:{warm:50,cur:'cookie',x:1},x_ginger:{warm:35,cur:'cookie',x:1},
 x_cereal:{cur:'cookie',x:1},x_candy:{cur:'cookie',x:1},x_scarf:{cur:'cookie',x:1,cozy:1},x_beanie:{cur:'cookie',x:1,cozy:1},x_mitten:{cur:'cookie',x:1,cozy:1},
 x_globe:{cur:'cookie',x:1},x_fred:{cur:'cookie',x:1},x_tree:{x:1},x_robot:{x:1,hidden:true},x_hpass:{x:1,hidden:true},soup:{warm:40},chili:{warm:40}};
ITEMS.push(['x_hotchoco','Hot choco',5,'food',10],['x_custard','Custard',8,'food',20],['x_ginger','Gingerbread',6,'food',15],['x_cereal','Walter Cereal',7,'food',25],['x_candy','Candy cane',8,'food',10],
 ['x_scarf','Scarf',20,'acc'],['x_beanie','Beanie',25,'acc'],['x_mitten','Mittens',20,'acc'],['x_globe','Snow globe',35,'other'],['x_fred','Fred figurine',30,'other'],
 ['x_tree','Christmas tree',150,'other'],['x_robot','Poop robot',0,'other'],['x_hpass','Hunger pass',0,'other']);
Object.assign(DESC,{x_hotchoco:'Hot choco. So hot it unfreezes ur guy. Do not spill on the floor, the floor is allready cold.',x_custard:'Warm custerd. Walter say it is pure. Walter say alot of things.',
 x_ginger:'A bred man. He is smilling becuase he dont know whats next.',x_cereal:'WALTER CEREAL. FDA aproved (we drawed the stamp ourself).',x_candy:'Candy cain. Lick it untill it is a weapon.',
 x_scarf:'Scarf. Makes you freeze more slowerly.',x_beanie:'A warm hat for the head of you\'re guy. Ears not incluted.',x_mitten:'Mittens. Now ur hands is warm and usless.',
 x_globe:'A house trapped in a ball. It snows wen you shake. He can not leave.',x_fred:'Fred, but small and grey. Big Fred does not know.',x_tree:'A tree for insides. Santa puts the stuffs under it. Stands by the windo.'});
const tabOf=i=>i.cur=='cookie'?'fest':i.type;
const cold=d=>!!d&&R.xmas&&(d.warmth??100)<=0;

/* ---- the room ---- */
function snow(s){for(let k=0;k<28;k++){const f=el(`<i class="flake" style="left:${rnd(100)}%;width:${4+rnd(6)}px;height:${4+rnd(6)}px;animation-duration:${6+rnd(8)}s;animation-delay:-${rnd(14)}s"></i>`);s.append(f)}}
/* where a spot on the 1080x1920 room drawing lands on this screen */
function roomPos(ix,iy,s){const W=s.clientWidth,H=s.clientHeight;const[a,b]=isPC()?[1920,1080]:[1080,1920],k=Math.max(W/a,H/b);return[(W-a*k)/2+ix*k,H-b*k+iy*k,k]}
function xProps(s=$$('#walker').pop()?.parentNode){if(!s)return;$$('.xprop',s).forEach(e=>e.remove());if(!R.xmas)return;
 if(S.tree){const[x,y,k]=(isPC()?roomPos(650,310,s):roomPos(470,500,s)),w=k*(isPC()?260:360);s.append(el(`<img class="abs xprop" src="${I('x_tree')}" style="left:${x}px;top:${y}px;width:${w}px;z-index:2">`));
  if(S.gifts.length){const g=el(`<div class="abs xprop tap pop" style="left:${x+w*.72}px;top:${y+w*1.02}px;width:${w*.42}px;z-index:6"><img src="${I('x_gift')}" style="width:100%">${S.gifts.length>1?`<b>${S.gifts.length}</b>`:''}</div>`);s.append(g);g.onclick=openGift}}}
function xHome(s){if(!R.xmas)return;snow(s);xProps(s);
 if(S.robot){const r=el(`<img class="abs" id="robo" src="${I('x_robot')}" style="left:8%;top:80%">`);s.append(r);let working=false;
  every(()=>{const o=S.poop[0];if(working||!o)return;working=true;const x=isPC()?14+o.x*.8:o.x;r.style.left=x+'%';r.style.top=o.y+'%';
   later(()=>{working=false;const k=S.poop.indexOf(o);if(k<0)return;const v=earn(R.poopPay[o.s]);S.coins+=v;S.poop.splice(k,1);poops();flyCoins(r,v);hud()},6000)},2000)}}

/* ---- gifts from santa ---- */
function santaArrive(m){if(!m||!S.user||m.n<=(S.santaSeen||0))return;S.santaSeen=m.n;S.gifts.push(m.what||'');save();
 const f=el(`<img class="fx" src="${I('x_santa')}" style="left:0;top:18%;height:55%;z-index:160">`);APP.append(f);sfx('x_hoho');
 anim(f,[{transform:'translateX(110vw) rotate(-18deg)'},{transform:'translateX(35vw) rotate(-10deg)',offset:.45},{transform:'translateX(-60vw) rotate(-18deg)'}],{duration:1100,easing:'linear',fill:'forwards'}).onfinish=()=>{f.remove();xProps()}}
function giveThing(id){if(id=='coins'){const v=20+rnd(61);S.coins+=v;return[I('coin'),v+' movie coins']}
 if(id=='cookies'){const v=5+rnd(21);S.cookies+=v;return[I('x_cookie'),v+' cookies']}
 if(id=='x_robot'){if(S.robot)return giveThing('cookies');S.robot=true;return[I(id),'a poop robot! it cleans (slowly)']}
 if(id=='x_tree'){S.tree=true;return[I(id),'a tree']}
 const i=getItem(id);if(!i.name)return giveThing('cookies');S.bag[id]=(S.bag[id]||0)+1;return[I(id),i.name]}
function randomThing(){const r=Math.random();if(r<.2)return'coins';if(r<.4)return'cookies';if(r<.5)return'x_hpass';if(r<.58&&!S.robot)return'x_robot';
 return pick(allItems().filter(i=>!i.hidden&&!['gun','gift','x_tree'].includes(i.id))).id}
function openGift(){if(!S.gifts.length||$('.modal'))return;const[img,text]=giveThing(S.gifts.shift()||randomThing());save();sfx('s_reveal');
 const n=el(`<div class="modal"><div class="pop"><p>santa left you</p><img src="${img}" style="width:40%"><p>${esc(text)}</p><button>yay</button></div></div>`);STAGE.firstChild.append(n);
 burst(innerWidth/2,innerHeight/2,['★','✦','♥'],30,200);$('button',n).onclick=()=>{n.remove();if($('#robo')==null&&S.robot)go(home);else{xProps();hud()}}}

/* ---- the update notice ---- */
function xNotice(then){const d=el(`<div class="dlg"><div class="pop" style="width:min(92%,520px)"><div class="tbar"><span>FESTIVE DAYS.exe</span><i>X</i></div><img src="a/x_banner.jpg" style="width:100%;display:block;margin:.4em 0"><button class="w95">OK</button></div></div>`);
 STAGE.firstChild.append(d);const x=()=>{S.xseen=true;save();d.remove();then()};$('i',d).onclick=x;$('button',d).onclick=x}

/* ---- snowgift catcher ---- */
function catcher(){if(!R.xmas)return;const p=panel('snowgift catcher',`<div class="catch"><img class="bg" src="a/x_catch.svg"><div class="chud"></div><div class="me">${dudeHTML(D().n,'normal',D().acc)}</div><button class="go">start</button></div>`);
 const a=$('.catch',p),me_=$('.me',p),hudC=$('.chud',p),btn=$('.go',p);let playing=false,x=.5,grab=null,lives,level,caught,got,frozen,gifts,men,last,nextGift,nextMan;
 const W=()=>a.clientWidth,H=()=>a.clientHeight,place=()=>me_.style.left=x*100+'%';place();
 const show=()=>hudC.innerHTML=`level ${level} &nbsp; ${'♥'.repeat(Math.max(0,lives))} &nbsp; <img src="${I('x_cookie')}">${got}`;
 me_.onpointerdown=e=>{grab={id:e.pointerId,dx:x*W()-e.clientX};try{me_.setPointerCapture(e.pointerId)}catch(_){}};
 me_.onpointermove=e=>{if(grab&&e.pointerId==grab.id&&!(frozen>performance.now())){x=clamp((e.clientX+grab.dx)/W(),.1,.9);place()}};
 me_.onpointerup=me_.onpointercancel=()=>grab=null;
 function snowman(){const side=rnd(2),top=25+rnd(40),warn=el(`<div class="danger small" style="${side?'right':'left'}:2%;top:${top}%"><b>!</b></div>`);a.append(warn);
  const m={t:performance.now()+600,warn,e:null,side,top};men.push(m)}
 function tick(t){if(!a.isConnected||!playing)return;const dt=Math.min(50,t-last);last=t;
  if(t>nextGift){nextGift=t+Math.max(520,1300-level*110);const g={e:el(`<img class="drop" src="${I('x_gift')}">`),x:.12+Math.random()*.76,y:-.1};g.e.style.left=g.x*100+'%';a.append(g.e);gifts.push(g)}
  if(level>=4&&t>nextMan){nextMan=t+Math.max(1400,3800-level*250);snowman()}
  for(const g of gifts.slice()){g.y+=dt*(.00028+level*.000045);g.e.style.top=g.y*100+'%';
   const hit=g.y>.66&&g.y<.84&&Math.abs(g.x-x)<.14;if(hit||g.y>1){gifts.splice(gifts.indexOf(g),1);g.e.remove();
    if(hit){caught++;got++;S.cookies++;sfx('s_coin',.6);const r=me_.getBoundingClientRect();burst(r.left+r.width/2,r.top,['★'],4,50,'#ffd400');if(caught>=8){caught=0;level++;toast(level==4?'level 4! tap the snowmen':'level '+level)}}
    else{lives--;sfx('s_lose',.6)}show()}}
  for(const m of men){if(!m.e&&t>m.t){m.warn.remove();m.t=t+2000;m.e=el(`<img class="man tap" src="${I('x_snowman')}" style="${m.side?'right':'left'}:0;top:${m.top}%">`);a.append(m.e);
     anim(m.e,[{translate:(m.side?'100%':'-100%')+' 0'},{translate:'0 0'}],200);m.e.onpointerdown=()=>{sfx('s_capture');m.e.remove();men.splice(men.indexOf(m),1)}}
   else if(m.e&&t>m.t){m.e.remove();men.splice(men.indexOf(m),1);frozen=t+1500;grab=null;sfx('s_angry')}}
  me_.classList.toggle('iced',frozen>t);
  if(lives<=0){playing=false;gifts.forEach(g=>g.e.remove());men.forEach(m=>{m.warn.remove();m.e&&m.e.remove()});btn.textContent=`you got ${got} cookies! again?`;btn.style.display='';save();return}
  requestAnimationFrame(tick)}
 btn.onclick=()=>{playing=true;btn.style.display='none';lives=3;level=1;caught=got=frozen=0;gifts=[];men=[];last=performance.now();nextGift=last+400;nextMan=last+1500;show();requestAnimationFrame(tick)}}
