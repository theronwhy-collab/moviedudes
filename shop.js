/* Shopshop's website, in an old Windows window */
const DESC={
bread:'Freshly baked bred from yestrday. Its very bread. Do not ask were the middle went.',
pizza:'1 slice of piza. The other 7 was ate by the delivry guy, he say sory.',
chili:'Spicey red peper. Will make ur moviedude run so fast. Not a garantee, is a thret.',
meat:'We dont no wat animal. The animal dont no either. Eat at you\'re own risks.',
soup:'Warm soop. Mostly water and feelings. Spoon sold seperately, we dont sell spoons.',
icecream:'Ice creem on a cone. Its still cold becuase we keeped it next to the window.',
cap:'A hat for you\'re head. Makes u look 100% more cooler then before.',
crown:'Reel gold*. *gold colored. *yellow. Become the king of nothing.',
mustache:'Genuin mustache, barely used. Goes on top of the head becuz we said so.',
wings:'Beatiful wings. Do not jump off of stuff, they is for decorashun only.',
weights:'Very heavy. Shopshop couldnt lift it so pls carry it you\'re self.',
pencil:'It is a pensil. 100% pencil, defiantly not a bucket. Trust.',
trampoline:'Bouncey circle. Go up, come down. Mostly come down.',
guitar:'Guitar with 6 strings, maybe 5. Skill not included, unles you is Theron.',
tv:'Telivision. Has 1 chanel and its the static chanel. Very relaxxing.',
skateboard:'A board with weels. Stoping feature comming soon.',
duck:'Rubber ducc. Squeeks when squoze. Dont squoze to hard, he have a family.',
banana:'Only the peal. Somone allready ate the good part. No refunds.',
gun:'Compleatly safe toy!! Very fun!! Point it at ur moviedude for a suprise :)',
gift:'A misterious gift, badly rapped by our interns. Contains a nother problem.'};
const TABS=[['acc','accessories'],['food','food'],['other','others']];

/* fake pop-up ads. tapping the picture is the trap, the X is the way out */
const allAds=()=>[...R.adlist.map((on,i)=>({src:'a/ad'+(i+1)+'.jpg',on})),...R.cads.map(c=>({src:c.img,on:c.on}))];
/* uploaded ads are stored as a reference to the picture, not the picture itself */
const adSrc=async r=>r.startsWith('asset:')&&typeof unpack=='function'?(await unpack({img:r})).img:r;
async function showAd(ref,done){const src=await adSrc(ref);if(!src)return;
 const lay=el('<div class="adlay"></div>'),win=(title,pic)=>{const w=el(`<div class="adwin pop"><div class="tbar"><span>${title}</span><i>X</i></div><img></div>`);$('img',w).src=pic;return w};
 const ad=win('FREE!!! - Internet Exploder',src);lay.append(ad);APP.append(lay);sfx('s_reveal',.5,1200);
 $('i',ad).onclick=()=>lay.remove();
 $('img',ad).onclick=()=>{ad.remove();const n=clamp(Math.round(R.adwins),1,30);let left=n;
  for(let k=0;k<n;k++){const w=win('thankz.exe','a/ad_thankz.jpg');w.classList.add('small');w.style.left=rnd(48)+'%';w.style.top=4+rnd(66)+'%';w.style.animationDelay=k*.09+'s';lay.append(w);
   $('i',w).onclick=()=>{w.remove();if(--left)return;lay.remove();const lost=Math.min(S.coins,Math.round(R.adfine));S.coins-=lost;save();sfx('s_lose');toast('you lost '+lost+' coins. lozer',2600);done&&done()}}}}
function shopAd(done){const list=allAds().filter(a=>a.on);if(!R.ads||!list.length||$('.adlay')||Math.random()*100>=R.adchance)return;showAd(pick(list).src,done)}
/* one the admin fired at this player. works even with random ads switched off */
function adArrive(m){if(!m||!S.user||m.n<=(S.adSeen||0))return;S.adSeen=m.n;save();showAd(m.src,()=>{if($('#co'))hud()})}

/* open the shop too many times in a row and Shopshop locks you out for a minute */
let visits=[];
function shop(tab='food'){if(!$('#actor'))return;const now=Date.now();
 if(!(S.mad>now)){visits=visits.filter(t=>now-t<8000);visits.push(now);if(visits.length>=5){S.mad=now+60000;visits=[];save()}}
 if(S.mad>now){closePanel();playMusic('m_home');return toast('Fuck you. - shopshop',3000)}
 playMusic('m_shop');closePanel(true);
 const w=el(`<section class="panel win"><div class="tbar"><span>Shopshop - Internet Exploder</span><i>_</i><i>&#9633;</i><i data-x>X</i></div>
<div class="tool"><i data-back>&#9664;</i><i data-next>&#9654;</i><i data-homepg>&#8962;</i><div class="addr"></div></div><div class="page"></div><div class="status"></div></section>`);
 STAGE.firstChild.append(w);const page=$('.page',w);let cur=null;
 $('[data-x]',w).onclick=()=>{closePanel();playMusic('m_home')};
 const coins=()=>$('.status',w).textContent=tab=='fest'?`Done.   You has ${S.cookies} cookies`:`Done.   You has ${S.coins} coins`;
 shopAd(()=>{if(w.isConnected){coins();hud()}});
 const tabs=R.xmas?[...TABS,['fest','festive']]:TABS;
 const talk=t=>{const b=$('.say',w);if(b)typeOut(b,t,{sound:'s_talk',frames:k=>{const f=$('.ss',w);if(f)f.src=I(k?'shop2':'shop1')}})};
 const keeper=()=>`<div class="keeper"><div class="bub"><img src="${I('bubble')}"><div class="say"></div></div>${tab=='fest'?`<img class="walter" src="${I('x_walter')}">`:`<img class="ss" src="${I('shop1')}">`}</div>`;
 const mood=()=>{w.classList.toggle('fest',tab=='fest');playMusic(tab=='fest'?'x_shop':'m_shop')};
 const stock=t=>allItems().filter(i=>tabOf(i)==t&&!i.hidden&&(R.xmas||!i.x));
 function list(t,line){tab=t;cur=null;mood();coins();$('.addr',w).textContent='http://www.shopshop.com/'+tabs.find(x=>x[0]==t)[1];
  page.innerHTML=`<div class="tabs">${tabs.map(([k,n])=>`<button class="w95 ${k==t?'sel':''}" data-t="${k}">${n}</button>`).join('')}</div>
<div class="shelf">${stock(t).map(i=>`<div data-i="${i.id}"><img src="${I(i.id)}">${esc(i.name)}<br>${i.price}</div>`).join('')}</div><div class="foot">${keeper()}</div>`;
  $$('[data-t]',page).forEach(b=>b.onclick=()=>list(b.dataset.t,line));$$('[data-i]',page).forEach(c=>c.onclick=()=>item(c.dataset.i));talk(line||(t=='fest'?'Walter here. Cookies only. Stay warm.':R.lines.shop))}
 function item(id,dir=0){const i=getItem(id);cur=id;tab=tabOf(i);mood();coins();$('.addr',w).textContent='http://www.shopshop.com/buy/'+i.name.toLowerCase().replace(/ /g,'_');
  const info=i.type=='food'?`fills ${i.food} hunger${i.warm?'<br>warms you up':''}`:i.cozy?'slows freezing':i.type=='acc'?'you wear it':'does a thing';
  page.innerHTML=`<div class="pick"><div class="frame"><img class="box" src="${I('sbox')}"><img class="pic" src="${I(id)}"><img class="tap yl" src="${I('y_left')}"><img class="tap yr" src="${I('y_right')}"></div>
<div class="meta"><b>${esc(i.name)}</b><br>${i.price} ${i.cur=='cookie'?'cookies':'coins'}<br><small>${info}<br>you has ${S.bag[id]||0}</small></div></div>
<div class="desc">${esc(i.desc||DESC[id]||'No descripshun. It is a thing, probly.')}</div>
<div class="foot"><div class="choose"><button class="w95 buy">BUY</button><button class="w95 cancel">CANCEL</button></div>${keeper()}</div>`;
  if(dir)anim($('.pic',page),[{translate:`${dir*60}% 0`,opacity:0},{translate:'0 0',opacity:1}],220);
  const step=d=>{const a=stock(tabOf(i)),n=a.findIndex(x=>x.id==id);item(a[(n+d+a.length)%a.length].id,d)};
  $('.yl',page).onclick=()=>step(-1);$('.yr',page).onclick=()=>step(1);
  $('.cancel',page).onclick=()=>list(tabOf(i),'fine. keep you\'re money.');$('.buy',page).onclick=()=>buy(i);
  talk(`you wants the ${i.name.toLowerCase()}?`)}
 function buy(i){const k=i.cur=='cookie'?'cookies':'coins';if(i.id=='x_tree'&&S.tree)return talk('you allready has a tree.');
  if(S[k]<i.price){const t=pick(rowsOf(R.lines.broke));talk(t);return dialog('Error','&#10006;',`Windows has detected that you is broke. You need ${i.price-S[k]} more ${k}.`)}
  S[k]-=i.price;sfx('s_buy',.8,1500);hud();if(i.id=='gift')return go(gift);if(i.id=='x_tree'){S.tree=true;save();coins();xProps();return talk('tree delivered. look by you\'re window.')}S.bag[i.id]=(S.bag[i.id]||0)+1;save();item(i.id);talk(pick(rowsOf(R.lines.buy)));flyCoins($('.buy',page),0);const[x,y]=mid($('.pic',page));burst(x,y,['★','✦'],14,90)}
 function dialog(title,icon,text){const d=el(`<div class="dlg"><div class="pop"><div class="tbar"><span>${title}</span><i>X</i></div><p><b>${icon}</b>${text}</p><button class="w95">OK</button></div></div>`);w.append(d);const x=()=>d.remove();$('i',d).onclick=x;$('button',d).onclick=x}
 $('[data-back]',w).onclick=()=>list(tab);$('[data-homepg]',w).onclick=()=>list('food');$('[data-next]',w).onclick=()=>{if(!cur)item(stock(tab)[0].id)};
 list(tab)}
