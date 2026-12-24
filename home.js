/* home, care, poop, panels, shop, bag, daily, settings */
const ITEMS=[
['bread','Bread',10,'food',20],['pizza','Pizza',25,'food',40],['chili','Chili',15,'food',15],['meat','Mystery meat',8,'food',30],['soup','Soup',5,'food',15],['icecream','Ice cream',20,'food',20],
['cap','Cap',40,'acc'],['crown','Crown',200,'acc'],['mustache','Mustache',35,'acc'],['wings','Wings',250,'acc'],
['weights','Weights',80,'other'],['pencil','Pencil',10,'other'],['trampoline','Trampoline',150,'other'],['guitar','Guitar',110,'other'],['tv','TV',180,'other'],['skateboard','Skateboard',120,'other'],['duck','Rubber duck',15,'other'],['banana','Banana peel',10,'other'],['gun','Toy gun',66,'other'],['gift','Gift',2000,'other']];
const LIKE={john:['weights'],fred:['pencil'],ron:['trampoline'],theron:['guitar']},HATE={john:['banana'],fred:['tv'],ron:['skateboard'],theron:['pencil','skateboard','duck']};
const allItems=()=>[...ITEMS.map(a=>a[0]),...Object.keys(DB.items).filter(k=>DB.items[k].custom)].map(getItem).filter(i=>!i.deleted);
function getItem(id){const b=ITEMS.find(a=>a[0]==id)||[],o=DB.items[id]||{};return Object.assign({id,name:b[1],price:b[2],type:b[3],food:b[4],custom:!b[0]},XI[id],o)}
const likes=(d,i)=>i.likes?i.likes.includes(d):(LIKE[d]||[]).includes(i.id),hates=(d,i)=>i.hates?i.hates.includes(d):(HATE[d]||[]).includes(i.id);
const rowsOf=t=>t.split('\n').filter(x=>x.trim());
let busy=false,pos=50,song=null,lastSong=0,useT=[];
const soon=(f,ms)=>{const t=later(f,ms);useT.push(t);return t},loopT=(f,ms)=>{const t=every(f,ms);useT.push(t);return t};
function stopSong(){if(song){song.pause();song=null;if(music&&unlocked)music.play().catch(()=>{})}}
/* below half energy, hunger and happiness drain twice as fast */
function decay(){const now=Date.now();S.dudes.forEach(d=>{const h=(now-(d.ts||now))/36e5;let e=d.energy??100,tired=0;
 if(!R.on.energy){e=100;d.asleep=false}else if(d.energy==null){}else if(d.asleep)e=Math.min(100,e+h*60*100/R.sleepMin);else{tired=Math.max(0,h-Math.max(0,e-50)*R.awakeH/100);e=Math.max(0,e-h*100/R.awakeH)}
 d.energy=e;const w=h+tired;
 if(!R.xmas||d.warmth==null)d.warmth=100;else{d.warmth=Math.max(0,d.warmth-h*100/R.coldH*(worn(d.acc).some(a=>getItem(a).cozy)?.5:1));if(d.warmth<=0)d.asleep=false}
 const fed=h?Math.min(1,Math.max(0,(now-(d.nohunger||0))/36e5)/h):1;if(R.on.hunger)d.food=Math.max(0,d.food-w*fed*100/R.hungerH);d.happy=Math.max(0,d.happy-w*100/R.sadH);d.ts=now})}
let lastTired=0;
function tired(){const d=D();if(!d||d.asleep||!R.on.energy||d.energy>20||Date.now()-lastTired<45000)return;lastTired=Date.now();toast(esc(dudeName(d.n))+pick([' needs sleep',' is tired']),3000)}
function lights(){const d=D(),s=$('#walker')&&$('#walker').parentNode;if(!d||!s)return;s.classList.toggle('night',!!d.asleep);playMusic('m_home');face('normal')}
function pullCord(){const d=D();if(!d||dying)return;decay();if(cold(d))return toast('frozen solid. warm him up');d.asleep=!d.asleep;sfx('s_click');anim($('#cord'),[{translate:'0 0'},{translate:'0 34px'},{translate:'0 -8px'},{translate:'0 0'}],450);
 useT.forEach(clearTimeout);useT=[];stopSong();$$('#walker [data-prop]').forEach(e=>e.remove());const a=$('#actor');a.getAnimations().forEach(z=>z.cancel());a.style.filter='';busy=false;
 if(d.asleep)sfx('s_snore',.6,4000);lights();hud()}

const NAV=[['i_settings','settings',()=>settings()],['i_home','home',()=>{closePanel();playMusic('m_home')}],['i_shop','shop',()=>shop('food')],['i_bag','bag',()=>$('.bagrow')?closePanel():bag()],['i_games','games',()=>games()]];
function home(){if(!S.dudes.length)return intro();busy=false;pos=50;useT=[];decay();playMusic('m_home');const d=D();
 const s=screen(`<img class="bg${R.xmas?' xroom':''}" src="${R.xmas?(isPC()?'a/x_room_pc.jpg':'a/x_room.jpg'):I(isPC()?'room_pc':'room')}">
<div class="hud"><div style="font-size:1.3em">${esc(dudeName(d.n))}</div><div id="lv"></div><div class="barline"><i id="b1" style="background:#ffa000;width:0"></i></div><div class="barline"><i id="b2" style="background:#00c3ff;width:0"></i></div><div class="barline" id="ebar"><i id="b3" style="background:#9b5cff;width:0"></i></div><div class="barline" id="wbar"><i id="b4" style="background:#27d3a2;width:0"></i></div></div>
<div class="dim"></div><div id="cord" class="tap"><i></i><img src="${I('knob')}"></div>
<div class="coins"><img src="${I('coin')}"><span id="co"></span></div>${R.xmas?`<div class="cookies"><img src="${I('x_cookie')}"><span id="ck"></span></div>`:''}
<button class="abs" id="daily" style="right:3%;top:calc(11% + env(safe-area-inset-top));font-size:.85em;z-index:5">daily</button>
${S.dudes.length>1?`<img id="prev" class="abs tap" src="${I('arrow')}" style="left:${isPC()?'150px':'2%'};top:55%;width:2em;scale:-1 1;z-index:8"><img id="next" class="abs tap" src="${I('arrow')}" style="right:2%;top:55%;width:2em;z-index:8">`:''}
<div id="pp"></div><div id="walker" style="left:50%"><div id="actor"><div class="breath">${dudeHTML(d.n,'normal',d.acc)}</div></div></div>
<div class="nav">${NAV.map(n=>`<div><img src="${I(n[0])}"><span>${n[1]}</span></div>`).join('')}</div>`);
 $$('.nav>div',s).forEach((c,i)=>{c.onclick=NAV[i][2];const f=NAV[i][1];if(f in R.on&&!R.on[f])c.style.display='none'});
 if(!R.on.daily)$('#daily').style.display='none';if(R.mult>1)s.append(el(`<div class="abs pop" style="left:50%;translate:-50% 0;top:17%;color:#f00;z-index:5;white-space:nowrap">x${R.mult} COINS EVENT!</div>`));
 if(DB.msg&&S.seen!=DB.msg.id){const n=el(`<div class="modal"><div class="pop"><p>${esc(DB.msg.text)}</p><button>ok</button></div></div>`);s.append(n);$('button',n).onclick=()=>{S.seen=DB.msg.id;save();n.remove()}}
 $('#daily',s).onclick=dailyBoard;
 if($('#next')){$('#next').onclick=()=>go(()=>{S.cur=(S.cur+1)%S.dudes.length;home()});$('#prev').onclick=()=>go(()=>{S.cur=(S.cur+S.dudes.length-1)%S.dudes.length;home()})}
 const a=$('#actor');let dist=0,lx=null;
 a.onpointerdown=e=>{lx=e.clientX;rub()};a.onpointerup=a.onpointerleave=()=>lx=null;
 a.onpointermove=e=>{if(lx!=null){dist+=Math.abs(e.clientX-lx);lx=e.clientX;if(dist>150){dist=0;rub()}}};
 anim(a,[{transform:'translateY(-60vh) scale(.8,1.2)'},{transform:'scale(1.25,.75)',offset:.6},{transform:'translateY(-30px) scale(.95,1.05)',offset:.8},{transform:'none'}],{duration:800,easing:'ease-in'});
 if(!R.on.energy)$('#cord').style.display=$('#ebar').style.display='none';$('#cord').onclick=pullCord;
 if(!R.xmas)$('#wbar').style.display='none';
 poops();hud();lights();xHome(s);
 every(()=>{decay();hud();tired();if(D().food<=0)die(dudeName(D().n)+' got too hungry')},3000);
 every(idle,2600);every(blink,3400);
 every(()=>{if(R.on.poop&&S.poop.length<R.poopMax)addPoop()},Math.max(5,R.poopMin*60)*1000);
 if(d.doom)die(dudeName(d.n)+' was smited by the admin');else if(d.food<=0)die(dudeName(d.n)+' got too hungry')}
const face=m=>{if(D()&&D().asleep)m='sleep';else if(cold(D()))m='sad';const f=$('#actor .face');if(f)f.src=faceSrc(D().n,m)};
function redraw(){const b=$('#actor .breath');if(b)b.innerHTML=dudeHTML(D().n,'normal',D().acc)}
function blink(){if(!busy){face('sleep');later(()=>!busy&&face('normal'),130)}}
function walkTo(x,ms,hops=true){const w=$('#walker');if(!w)return;anim(w,[{left:pos+'%'},{left:x+'%'}],{duration:ms,fill:'forwards',easing:'ease-in-out'});pos=x;if(hops){const n=Math.max(1,Math.round(ms/300));anim($('#actor'),[{transform:'none'},{transform:'translateY(-26px) rotate(5deg) scale(.95,1.06)'},{transform:'scale(1.08,.92)'},{transform:'translateY(-26px) rotate(-5deg) scale(.95,1.06)'},{transform:'none'}],{duration:ms/n*2,iterations:n/2})}}
const range=()=>isPC()?[30,72]:[30,70];
function idle(){if(busy||$('.panel')||$('.bagrow'))return;const d=D(),r=Math.random();
 if(cold(d)){if(r<.35)toast(esc(dudeName(d.n))+' is frozen. warm food!');return}
 if(d.asleep){const[x,y]=mid($('#actor'));return burst(x+40,y-60,['z','Z'],2,60,'#fff')}
 if(d.food<25){if(r<.5){mood('sad',1600);toast(pick(['i am so hungry','food. please.','my tummy made a noise']))}return}
 if(r<.4){const[a,b]=range();walkTo(a+rnd(b-a),900+rnd(900))}
 else if(r<.52){anim($('#actor'),[{transform:'none'},{transform:'scale(1.15,.8)'},{transform:'translateY(-90px) rotate(360deg)'},{transform:'scale(1.1,.9) rotate(360deg)'},{transform:'rotate(360deg)'}],800);mood('happy',900)}
 else if(r<.6){busy=true;face('sleep');const snd=sfx('s_snore',.6,4000);const z=every(()=>{const f=$('#actor');if(!f||!busy)return clearInterval(z);const[x,y]=mid(f);burst(x+40,y-60,['z','Z'],1,50,'#000')},600);later(()=>{busy=false;snd.pause();clearInterval(z);face('normal')},4200)}
 else if(r<.68)toast(esc(pick(rowsOf(R.lines.idle))),1500)}
function mood(m,ms){busy=true;face(m);later(()=>{busy=false;face('normal')},ms)}
function hud(){const d=D();if(!$('#co')||!d)return;$('#b1').style.width=d.food+'%';$('#b2').style.width=d.happy+'%';$('#b3').style.width=(d.energy??100)+'%';$('#b4').style.width=(d.warmth??100)+'%';if($('#ck'))$('#ck').textContent=S.cookies;
 const ice=cold(d),a=$('#actor');if(a.classList.contains('iced')!=ice){a.classList.toggle('iced',ice);if(ice){a.getAnimations().forEach(z=>z.cancel());toast(esc(dudeName(d.n))+' froze!')}face('normal')}$('#co').textContent=S.coins;$('#lv').textContent='level '+(1+Math.floor(d.xp/20));save()}
let lastRub=0;
function rub(){if(D().asleep||cold(D())||Date.now()-lastRub<650)return;lastRub=Date.now();const d=D(),a=$('#actor'),r=a.getBoundingClientRect(),h=el(`<img class="fx" src="${I('pat')}" style="left:${r.left+r.width*.3}px;top:${r.top+r.height*.05}px;width:${r.width*.4}px">`);APP.append(h);
 anim(h,[{transform:'translate(-30px,-20px)'},{transform:'translate(30px,10px)'},{transform:'translate(-25px,5px)'},{transform:'translate(20px,15px)',opacity:0}],600).onfinish=()=>h.remove();
 anim(a,[{transform:'none'},{transform:'scale(1.08,.9)'},{transform:'none'}],{duration:300,iterations:2});
 burst(r.left+r.width/2,r.top+r.height*.2,['♥'],3,80,'#f33');sfx('s_happy',.7);d.happy=Math.min(100,d.happy+4);d.xp++;if(S.rubs<R.rubCap){S.rubs++;S.coins+=earn(R.rub);flyCoins(a,earn(R.rub))}hud();mood('happy',800)}

/* poop */
function addPoop(){const s=rnd(3);S.poop.push({x:rnd(2)?1+rnd(10):72+rnd(10),y:68+rnd(12),s,hp:R.taps[s]});if($('#pp')){sfx('s_poop');poops(S.poop.length-1)}save()}
function poops(fresh=-1){const p=$('#pp');if(!p)return;p.innerHTML='';S.poop.forEach((o,i)=>{const w=(isPC()?[6,8,11]:[11,15,20])[o.s],e=el(`<img class="abs tap" src="${I('poop')}" style="left:${isPC()?14+o.x*.8:o.x}%;top:${o.y}%;width:${w}%;scale:${.45+.55*Math.min(1,o.hp/R.taps[o.s])};z-index:6">`);
 p.append(e);if(i==fresh)anim(e,[{transform:'translateY(-35vh)'},{transform:'scale(1.4,.5)',offset:.7},{transform:'none'}],500);
 e.onpointerdown=()=>{o.hp--;sfx('s_poop',.6,250);anim(e,[{rotate:'-14deg'},{rotate:'14deg'},{rotate:'0deg'}],160);e.style.scale=.45+.55*Math.min(1,o.hp/R.taps[o.s]);
  if(o.hp<=0&&S.poop.includes(o)){const v=earn(R.poopPay[o.s]);S.coins+=v;S.poop.splice(S.poop.indexOf(o),1);const[x,y]=mid(e);burst(x,y,['✦','●'],14,90,'#8a5a2b');flyCoins(e,v);e.remove();hud()}}})}

let dying=false;
function die(why){if(dying)return;dying=true;decay();const d=D(),name=d?d.n:'';S.grave=d?Object.assign({},d,{doom:false}):null;S.dudes.splice(S.cur,1);S.cur=0;
 if(!S.dudes.length){const k=S;S=Object.assign(fresh(),{user:k.user,vm:k.vm,vs:k.vs,seen:k.seen,grave:k.grave,tree:k.tree,gifts:k.gifts,santaSeen:k.santaSeen,adSeen:k.adSeen,xseen:k.xseen,robot:k.robot,cookies:k.cookies})}
 closePanel(true);screen('');playMusic('');
 const veil=el('<div class="ohno">oh no!</div>');APP.append(veil);let done=false;const boom=()=>{if(done)return;done=true;veil.remove();dying=false;scene()};
 const a=sfx('s_ohno');a.onended=boom;setTimeout(boom,12300);
 function scene(){const s=screen(`<div class="col" style="position:absolute;inset:0;justify-content:center;text-align:center;padding:1em"><div id="ghost" style="width:min(56vw,30vh);opacity:0">${name?dudeHTML(name,'sleep'):''}</div><div class="pop" style="font-size:1.2em">${esc(why)}</div><button class="pop" id="n">next &gt;</button></div>`);
  const snds=[sfx('s_die'),sfx('s_sad')],g=$('#ghost'),gr=g.getBoundingClientRect(),bs=gr.width*1.9||260,bm=el(`<div class="fx" style="left:${gr.left+gr.width/2-bs/2}px;top:${gr.top+gr.height/2-bs/2}px;width:${bs}px;height:${bs}px;background:url(a/boom.png) 0 0/1700% 100%"></div>`);APP.append(bm);
  anim(bm,[{backgroundPositionX:'0%'},{backgroundPositionX:'106.25%'}],{duration:1700,easing:'steps(17)',fill:'forwards'}).onfinish=()=>bm.remove();
  later(()=>{g.style.opacity=.35},800);anim(g,[{transform:'translateY(60px)'},{transform:'translateY(-30px) rotate(6deg)'}],{duration:2000,iterations:Infinity,direction:'alternate'});
  $('#n',s).onclick=()=>{snds.forEach(x=>x.pause());go(S.dudes.length?home:intro)}}}

function closePanel(now){$$('.bagrow').forEach(e=>e.remove());$$('.veil,.panel').forEach(p=>{p.classList.remove('panel','veil');if(now)return p.remove();const side=isPC();anim(p,[{transform:'none'},{transform:p.tagName=='SECTION'?(side?'translateX(105%)':'translateY(105%)'):'none',opacity:p.tagName=='SECTION'?1:0}],{duration:230,easing:'ease-in',fill:'forwards'}).onfinish=()=>p.remove()});$$('.dying').forEach(x=>x.remove())}
function panel(title,body,cls=''){const had=$('.panel');closePanel(true);const v=el('<div class="veil"></div>');const p=el(`<section class="panel ${cls}"><header><span>${title}</span><span>X</span></header><div class="body">${body}</div></section>`);if(had)p.style.animation='none';
 if(!cls)STAGE.firstChild.append(v);STAGE.firstChild.append(p);const x=()=>{closePanel();if($('.nav'))playMusic('m_home')};v.onclick=x;$('header span:last-child',p).onclick=x;return p}

/* bag */
function bag(){if(!$('#actor'))return;closePanel(true);const row=el('<div class="bagrow pop"></div>');STAGE.firstChild.append(row);fillBag()}
function fillBag(){const row=$('.bagrow');if(!row)return;const x=row.scrollLeft,have=allItems().filter(i=>S.bag[i.id]>0);
 row.innerHTML=have.length?have.map(i=>`<div data-i="${i.id}"><img src="${I(i.id)}">${i.type=='food'||i.id=='gun'?`<b>${S.bag[i.id]}</b>`:''}</div>`).join(''):'<p>empty. go shopping</p>';row.scrollLeft=x;
 $$('[data-i]',row).forEach(c=>c.onpointerdown=e=>{const id=c.dataset.i,sx=e.clientX,sy=e.clientY,size=isPC()?190:170;let g=null,moved=false;
  const lift=()=>{g=el(`<img class="fx" src="${I(id)}" style="width:${size}px;height:${size}px;object-fit:contain;left:0;top:0;z-index:150">`);APP.append(g);document.body.classList.add('dragging')};
  const at=(x,y)=>`${x-size/2}px ${y-size*.65}px`;
  const mv=e=>{if(!g){if(Math.hypot(e.clientX-sx,e.clientY-sy)<10)return;moved=true;lift()}g.style.translate=at(e.clientX,e.clientY);g.style.rotate=clamp(e.movementX*2,-25,25)+'deg'};
  const up=e=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);document.body.classList.remove('dragging');
   if(e.type=='pointercancel')return g&&g.remove();
   const r=$('#actor').getBoundingClientRect(),[tx,ty]=mid($('#actor')),hit=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom;
   if(!moved){lift();g.style.translate=at(sx,sy)}
   if(!moved||hit)anim(g,[{translate:g.style.translate},{translate:at(tx,ty),scale:.45}],{duration:moved?150:450,easing:'ease-in'}).onfinish=()=>{g.remove();use(id)};
   else anim(g,[{translate:g.style.translate},{translate:at(sx,sy),scale:.3,opacity:0}],250).onfinish=()=>g.remove()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)})}

/* prop beside the dude, in the walker so it follows him */
function prop(id,css,frames,opt,ms){const w=$('#walker'),e=el(`<img class="abs pop" src="${I(id)}" style="${css}">`);w.append(e);e.dataset.prop=1;if(frames)anim(e,frames,opt);soon(()=>e.remove(),ms);return e}
function use(id){const d=D(),a=$('#actor'),it=getItem(id);if(!a||!d||!(S.bag[id]>0))return;
 if(d.asleep)return toast('shhh. '+esc(dudeName(d.n))+' is sleeping');
 if(cold(d)&&!it.warm)return toast('frozen. only warm food works');
 if(it.warm){d.warmth=Math.min(100,(d.warmth??100)+it.warm);hud()}
 if(id=='x_hpass'){S.bag[id]--;d.nohunger=Date.now()+864e5;save();fillBag();return toast('no hunger for a whole day!')}
 useT.forEach(clearTimeout);useT=[];stopSong();$$('#walker [data-prop]').forEach(e=>e.remove());a.getAnimations().forEach(z=>z.cancel());a.style.filter='';face('normal');
 busy=true;const done=ms=>soon(()=>{busy=false;face('normal')},ms);const[x,y]=mid(a);(it.sounds||[]).length&&sfx(pick(it.sounds),1,15000);
 if(id=='gun'){S.bag.gun--;sfx('s_gun');const f=el('<div class="fx" style="inset:0;background:#fff;display:flex;align-items:center;justify-content:center;font-size:5em;z-index:140">BANG!</div>');APP.append(f);anim(f,[{scale:.2,opacity:0},{scale:1.2,opacity:1,offset:.2},{scale:1,opacity:1}],{duration:1300,fill:'forwards'}).onfinish=()=>{f.remove();const t=`${S.user} just killed their own moviedude! A horrible person they are!!!`;broadcast(t);S.seen=DB.msg.id;die(t)};save();return fillBag()}
 if(it.type=='food'){S.bag[id]--;fillBag();d.food=Math.min(100,d.food+(it.food||0));d.xp+=3;sfx('s_eat');face('eat');
  const f=prop(id,'left:35%;top:45%;width:30%',[{scale:1},{scale:.7},{scale:.4},{scale:0}],{duration:1500,fill:'forwards'},1500);
  anim(a,[{transform:'none'},{transform:'scale(1.08,.9)'},{transform:'none'}],{duration:300,iterations:5});done(1600);hud();
  if(id=='chili'){soon(()=>{toast('HOT HOT HOT');busy=true;face('angry');a.style.filter='sepia(1) saturate(9) hue-rotate(-50deg)';[20,80,25,75,50].forEach((p,i)=>soon(()=>walkTo(p,330),i*340));soon(()=>{a.style.filter='';busy=false;face('normal')},1800)},1500)}
  if(id=='meat'){const r=rnd(3);soon(()=>{if(r==0){toast('uh oh...');addPoop();addPoop()}else if(r==1){toast('SPEED');busy=true;[15,85,15,85,50].forEach((p,i)=>soon(()=>walkTo(p,220),i*230));soon(()=>busy=false,1300)}else{toast('tastes like... yes');d.happy=100;hud()}},1600)}
  if(id=='soup'&&!rnd(3))soon(()=>{toast('that soup was suspicious');mood('sad',1500)},1600);return save()}
 if(it.type=='acc'){const on=worn(d.acc);d.acc=on.includes(id)?on.filter(a=>a!=id):[...on,id];redraw();anim(a,[{transform:'none'},{transform:'scale(1.2,.8)'},{transform:'scale(.9,1.15) translateY(-30px)'},{transform:'none'}],500);burst(x,y-80,['✦','★'],14,90);busy=false;return save()}
 if(hates(d.n,it)){d.happy=Math.max(0,d.happy-15);hud();toast(esc(dudeName(d.n))+' HATES that');sfx('s_angry');face('angry');
  prop(id,'left:30%;top:40%;width:34%',[{transform:'none'},{transform:'none',offset:.4},{transform:'translate(300%,-250%) rotate(900deg)',opacity:0}],{duration:1500,fill:'forwards'},1500);
  anim(a,[{translate:'0'},{translate:'-12px'},{translate:'12px'},{translate:'0'}],{duration:180,iterations:7});return done(1600)}
 const love=likes(d.n,it);d.happy=Math.min(100,d.happy+(love?25:10));d.xp+=2;hud();if(love){toast(esc(dudeName(d.n))+' LOVES that');burst(x,y,['♥'],18,140,'#f33')}face('happy');
 const loop=(f,ms,n)=>anim(a,f,{duration:ms,iterations:n,easing:'ease-in-out'});
 if(it.custom||(it.acts||[]).length)return act(it,d,a,done);
 if(id=='pencil'){if(Math.random()<.3){toast('...that is a bucket.');prop('bucket','left:25%;top:40%;width:50%',[{rotate:'0deg'},{rotate:'0deg'},{rotate:'-70deg'},{rotate:'20deg'},{rotate:'0deg'}],1800,3000)}else{prop('pencil','left:62%;top:35%;width:26%',[{translate:'0 0',rotate:'20deg'},{translate:'-30px 20px',rotate:'-15deg'},{translate:'10px 30px',rotate:'25deg'},{translate:'0 0',rotate:'20deg'}],{duration:600,iterations:5},3000);const sc=loopT(()=>burst(x+80,y+20,['~','/','\\','o'],2,50,'#000'),300);soon(()=>clearInterval(sc),2700)}loop([{rotate:'-4deg'},{rotate:'4deg'}],400,7);return done(3000)}
 if(id=='guitar'){const g=prop('guitar','left:24%;top:48%;width:52%;z-index:2',[{rotate:'-8deg'},{rotate:'8deg'},{rotate:'-8deg'}],{duration:love?260:700,iterations:Infinity},600000);music&&music.pause();
  let k=1+rnd(3);if(k==lastSong)k=k%3+1;lastSong=k;song=sfx(love?'theron'+k:'badguitar');loop([{transform:'none'},{transform:'scale(1.06,.94) rotate(-4deg)'},{transform:'none'},{transform:'scale(.95,1.05) rotate(4deg)'},{transform:'none'}],love?520:1400,Infinity);
  const notes=loopT(()=>burst(x,y-60,['♪','♫'],love?5:1,love?190:80),love?250:700),me=song;
  const stop=()=>{if(!g.isConnected)return;g.remove();clearInterval(notes);a.getAnimations().forEach(z=>z.cancel());me.pause();if(song===me)stopSong();busy=false;face('normal')};
  me.onended=stop;g.classList.add('tap');g.style.pointerEvents='auto';g.onpointerdown=stop;soon(stop,love?600000:8000);toast(love?'tap the guitar to stop':'it sounds terrible',2000);return}
 if(id=='trampoline'){prop('trampoline','left:10%;top:74%;width:80%',[{scale:'1 1'},{scale:'1.1 .7'},{scale:'1 1'}],{duration:700,iterations:5},3500);loop([{transform:'scale(1.15,.8)'},{transform:'translateY(-55%) rotate(0deg)'},{transform:'scale(1.15,.8) rotate(0deg)'}],700,5);return done(3500)}
 if(id=='skateboard'){prop('skateboard','left:15%;top:76%;width:70%',null,null,3200);[18,82,25,75,50].forEach((p,i)=>soon(()=>walkTo(p,600,false),i*620));loop([{rotate:'-7deg'},{rotate:'7deg'},{rotate:'-7deg'}],620,5);return done(3200)}
 if(id=='weights'){prop('weights','left:20%;top:52%;width:60%',[{translate:'0 30%'},{translate:'0 -110%'},{translate:'0 30%'}],{duration:900,iterations:3},2800);loop([{transform:'scale(1.1,.85)'},{transform:'scale(.92,1.12)'},{transform:'scale(1.1,.85)'}],900,3);return done(2800)}
 if(id=='tv'){prop('tv','left:-18%;top:52%;width:44%',null,null,3500);loop([{rotate:'0deg'},{rotate:'-8deg'},{rotate:'-8deg'},{rotate:'0deg'}],1700,2);return done(3500)}
 if(id=='banana'){prop('banana','left:30%;top:78%;width:36%',[{translate:0},{translate:'150% 0',rotate:'200deg'}],{duration:500,delay:500,fill:'forwards'},1800);soon(()=>anim(a,[{transform:'none'},{transform:'translateY(-30%) rotate(-100deg)'},{transform:'translateY(5%) rotate(-90deg)',offset:.5},{transform:'translateY(5%) rotate(-90deg)',offset:.8},{transform:'none'}],1600),400);return done(2200)}
 if(id=='duck'){prop('duck','left:62%;top:60%;width:34%',[{translate:'0 0'},{scale:'1.3 .6'},{translate:'0 -40%'},{translate:'0 0'}],{duration:500,iterations:4},2200);loop([{transform:'none'},{transform:'translateY(-30px)'},{transform:'none'}],500,4);return done(2200)}
 if(id.startsWith('x_'))prop(id,'left:58%;top:48%;width:40%',[{rotate:'-8deg'},{rotate:'8deg'},{rotate:'-8deg'}],{duration:600,iterations:4},2400);
 done(1500)}

/* behaviour chosen in the admin panel */
function act(it,d,a,done){const acts=it.acts||[],has=k=>acts.includes(k),[x,y]=mid(a);let t=200;
 prop(it.id,'left:60%;top:50%;width:36%',[{translate:'0 0'},{translate:'0 -12%'},{translate:'0 0'}],{duration:600,iterations:5},3000);
 const step=(f,ms)=>{soon(f,t);t+=ms},move=(f,ms,n=1)=>step(()=>anim(a,f,{duration:ms,iterations:n}),ms*n);
 if(has('happier'))step(()=>{d.happy=Math.min(100,d.happy+20);face('happy');burst(x,y,['♥'],12,110,'#f33');hud()},300);
 if(has('angrier'))step(()=>{d.happy=Math.max(0,d.happy-20);face('angry');sfx('s_angry');hud()},300);
 if(has('bounce'))move([{transform:'none'},{transform:'translateY(-40%)'},{transform:'scale(1.15,.8)'},{transform:'none'}],600,3);
 if(has('shake'))move([{translate:'0'},{translate:'-14px'},{translate:'14px'},{translate:'0'}],160,8);
 if(has('spin'))move([{rotate:'0deg'},{rotate:'360deg'}],500,3);
 if(has('slip'))move([{transform:'none'},{transform:'translateY(-30%) rotate(-100deg)'},{transform:'translateY(5%) rotate(-90deg)',offset:.8},{transform:'none'}],1500);
 if(has('run'))[18,82,25,75,50].forEach(p=>step(()=>walkTo(p,400),420));
 if(has('sleep'))step(()=>{face('sleep');sfx('s_snore',.6,3500);loopT(()=>burst(x+40,y-60,['z','Z'],1,50,'#000'),600);soon(()=>useT.forEach(clearInterval),3500)},3600);
 if(has('poop'))step(()=>addPoop(),400);
 if(has('explode'))step(()=>die(dudeName(d.n)+' exploded because of the '+it.name),0);else done(Math.max(t,1500));save()}

/* daily reward */
const SLOTS=[[205,388,470,655],[513,383,828,654],[902,392,1216,669],[212,733,499,1070],[551,733,887,1049],[924,757,1255,1055],[205,1138,570,1336],[633,1163,995,1343],[1032,1168,1276,1339]];
function dailyBoard(){const got=()=>S.daily==new Date().toDateString();const n=S.days?((S.days-1)%9)+1:0,show=!got()&&n==9?0:n;
 const p=panel('daily',`<div class="col"><div id="bd" style="position:relative;width:min(100%,56vh)"><img src="${I('board')}" style="width:100%;display:block">${SLOTS.map(([a,b,c,d],i)=>`<div class="abs" style="left:${a/14.44}%;top:${b/14.82}%;width:${(c-a)/14.44}%;height:${(d-b)/14.82}%;display:flex;align-items:center;justify-content:center">${i<show?`<img src="${I('coin')}" style="max-width:70%;max-height:80%">`:''}</div>`).join('')}</div><button id="cl">${got()?'come back tomorrow':'claim ${earn(R.daily)} coins'}</button></div>`);
 $('#cl',p).onclick=()=>{if(got())return;const slot=$('#bd',p).children[1+show];if(!show)$$('#bd>div',p).forEach(x=>x.innerHTML='');S.daily=new Date().toDateString();S.days++;S.rubs=0;S.coins+=earn(R.daily);sfx('s_daily');slot.innerHTML=`<img src="${I('coin')}" style="max-width:70%;max-height:80%">`;anim(slot,[{scale:3,opacity:0},{scale:.8,opacity:1},{scale:1}],400);flyCoins(slot,earn(R.daily));hud();$('#cl',p).textContent='come back tomorrow'}}

function settings(){const p=panel('settings',`<div class="col"><div>account: ${esc(S.user||'not logged in')}</div><div>music<br><input type="range" id="vm" max="1" step=".05" value="${S.vm}"></div><div>sounds<br><input type="range" id="vs" max="1" step=".05" value="${S.vs}"></div>
<button id="ulog">update log</button>${S.user?'<button id="lo">log out</button>':''}${me()&&me().admin?'<button id="ad">ADMIN PANEL</button>':''}</div>`);
 $('#vm',p).oninput=e=>{S.vm=+e.target.value;if(music)music.volume=S.vm*.6;save()};$('#vs',p).onchange=e=>{S.vs=+e.target.value;sfx('s_click');save()};
 $('#ulog',p).onclick=()=>updateLog();
 if($('#lo',p))$('#lo',p).onclick=()=>{logout();closePanel(true);go(login)};if($('#ad',p))$('#ad',p).onclick=()=>admin()}

/* everyone reads it, only the admin writes it */
function updateLog(){const boss=me()&&me().admin,p=panel('update log',`<div class="col">${boss?'<input type="text" id="lt" placeholder="title" maxlength="60"><textarea id="lx" rows="4" placeholder="what changed?" style="width:100%"></textarea><button id="lp">post</button>':''}<div id="ll" style="width:100%"></div></div>`);
 const draw=()=>{$('#ll',p).innerHTML=R.log.map((e,i)=>`<fieldset class="logitem"><legend>${esc(e.title||'update')}</legend><small>${new Date(e.id).toLocaleDateString()}</small><p>${esc(e.text)}</p>${boss?`<button data-rml="${i}">delete</button>`:''}</fieldset>`).join('')||'<p style="text-align:center">nothing here yet</p>';
  $$('[data-rml]',p).forEach(b=>sure(b,()=>{R.log=R.log.filter((_,i)=>i!=b.dataset.rml);saveRules();draw()}))};
 draw();if(boss)$('#lp',p).onclick=()=>{const title=$('#lt',p).value.trim(),text=$('#lx',p).value.trim();if(!text)return toast('write something first');R.log=[{id:Date.now(),title,text},...R.log];saveRules();$('#lt',p).value=$('#lx',p).value='';draw();toast('posted')}}

let wasPC;
function start(){wasPC=isPC();document.body.classList.toggle('pc',wasPC);let n;try{n=localStorage.ramd_me}catch(e){}const a=DB.accounts[n];if(a&&!a.banned){enter(n);menu()}else login(a?'you are BANNED':'')}
addEventListener('resize',()=>{const p=isPC();if(p==wasPC)return;wasPC=p;document.body.classList.toggle('pc',p);const b=$('.bg');if(b&&b.classList.contains('xroom')){b.src=p?'a/x_room_pc.jpg':'a/x_room.jpg';return xProps()}if(b)b.src=I(b.src.includes('menu')?(p?'menu_pc':'menu'):(p?'room_pc':'room'))});
