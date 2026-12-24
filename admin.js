/* admin panel (first account ever made) */
const WHERE={x:30,y:2,w:40};
const ACTIONS=['bounce','shake','spin','slip','sleep','run','happier','angrier','poop','explode'];
const lab=(t,h)=>`<label class="row"><span>${t}</span>${h}</label>`;
const num=(k,v,step=1)=>`<input type="number" data-k="${k}" value="${v}" step="${step}">`;

function admin(tab='players'){if(!me()||!me().admin)return;closePanel(true);$$('.adm').forEach(e=>e.remove());
 const box=el(`<div class="adm"><header><b>admin</b><button data-x>close</button></header><nav>${['players','items','rules','moviedudes','send'].map(t=>`<button data-tab="${t}" class="${t==tab?'sel':''}">${t}</button>`).join('')}</nav><main></main></div>`);
 APP.append(box);$('[data-x]',box).onclick=()=>{box.remove();go(S.dudes.length?home:menu)};$$('[data-tab]',box).forEach(b=>b.onclick=()=>admin(b.dataset.tab));
 ({players:aPlayers,items:aItems,rules:aRules,moviedudes:aDudes,send:aSend})[tab]($('main',box))}
/* a button that needs a second tap */
function sure(b,f){b.onclick=()=>{if(b.dataset.sure)return f();b.dataset.sure=1;const t=b.textContent;b.textContent='sure?';setTimeout(()=>{delete b.dataset.sure;b.textContent=t},2500)}}

function aPlayers(m){const names=Object.keys(DB.accounts);
 m.innerHTML=names.map(n=>{const a=DB.accounts[n],s=saveOf(n);return`<button class="wide" data-p="${esc(n)}">${esc(n)}${a.admin?' (admin)':''}${a.banned?' [banned]':''} - ${s.coins} coins - ${s.dudes.length} dude(s)<br><span class="now" data-now="${esc(n)}">${doingText(a,s,n)}</span><br><small>last seen ${new Date(a.last).toLocaleString()}</small></button>`}).join('');
 if(typeof watchPlayers=='function')watchPlayers(m);
 $$('[data-p]',m).forEach(b=>b.onclick=()=>aPlayer(m,b.dataset.p))}
function aPlayer(m,n){const a=DB.accounts[n],s=saveOf(n),pool=allDudes(),again=()=>{save();persist();aPlayer(m,n)};
 m.innerHTML=`<h3>${esc(n)}</h3>${lab('coins',num('coins',s.coins))}${lab('cookies',num('cookies',s.cookies||0))}<button data-santa>send a santa gift</button> <button data-fire>fire an ad at them</button>
 ${s.dudes.map((d,i)=>`<fieldset data-d="${i}"><legend>moviedude ${i+1}</legend>${lab('who',`<select data-f="n">${pool.map(x=>`<option value="${x}" ${x==d.n?'selected':''}>${esc(dudeName(x))}</option>`).join('')}</select>`)}${lab('food %',`<input type="number" data-f="food" value="${Math.round(d.food)}">`)}${lab('happy %',`<input type="number" data-f="happy" value="${Math.round(d.happy)}">`)}${lab('energy %',`<input type="number" data-f="energy" value="${Math.round(d.energy??100)}">`)}${lab('xp',`<input type="number" data-f="xp" value="${d.xp}">`)}<button data-boom>explode</button> <button data-del>delete</button></fieldset>`).join('')}
 <button data-add>give a moviedude</button> <button data-rev ${s.grave?'':'disabled'}>revive ${s.grave?esc(dudeName(s.grave.n)):''}</button> <button data-poop>spawn poop</button>
 <h3>bag</h3>${allItems().filter(i=>i.id!='gift').map(i=>lab(esc(i.name),`<input type="number" data-bag="${i.id}" min="0" value="${s.bag[i.id]||0}">`)).join('')}
 <h3>account</h3><button data-ban>${a.banned?'unban':'ban'}</button> <button data-reset>reset save</button> <button data-kill>delete account</button>`;
 $('[data-k=cookies]',m).onchange=e=>{s.cookies=Math.max(0,+e.target.value||0);save();persist()};
 $('[data-santa]',m).onclick=()=>santaPick(a.uid,n);
 $('[data-fire]',m).onclick=()=>adPick(a.uid,n);
 $('[data-k=coins]',m).onchange=e=>{s.coins=Math.max(0,+e.target.value||0);save();persist()};
 $$('fieldset',m).forEach(f=>{const i=+f.dataset.d,d=s.dudes[i];$$('[data-f]',f).forEach(x=>x.onchange=()=>{d[x.dataset.f]=x.dataset.f=='n'?x.value:Math.max(0,+x.value||0);d.ts=Date.now();save();persist()});
  sure($('[data-boom]',f),()=>{if(n==S.user){S.cur=i;$('.adm').remove();die(dudeName(d.n)+' was smited by the admin')}else{d.doom=true;again();toast('he explodes next time they play')}});
  sure($('[data-del]',f),()=>{s.dudes.splice(i,1);s.cur=0;again()})});
 $('[data-add]',m).onclick=()=>{s.dudes.push({n:pick(pool),food:100,happy:80,xp:0,acc:'',ts:Date.now()});again()};
 $('[data-rev]',m).onclick=()=>{s.dudes.push(Object.assign(s.grave,{food:100,happy:80,energy:100,asleep:false,ts:Date.now(),doom:false}));s.grave=null;again()};
 $('[data-poop]',m).onclick=()=>{const z=rnd(3);s.poop.push({x:1+rnd(10),y:68+rnd(12),s:z,hp:R.taps[z]});save();persist();toast('spawned')};
 $$('[data-bag]',m).forEach(x=>x.onchange=()=>{s.bag[x.dataset.bag]=Math.max(0,+x.value||0);save();persist()});
 $('[data-ban]',m).onclick=()=>{if(n==S.user)return toast('you cannot ban yourself');a.banned=!a.banned;again()};
 sure($('[data-reset]',m),()=>{const f=Object.assign(fresh(),{user:n});if(n==S.user)S=f;a.save=f;persist();aPlayer(m,n)});
 sure($('[data-kill]',m),()=>{if(n==S.user)return toast('you cannot delete yourself');delete DB.accounts[n];persist();aPlayers(m)})}

/* uploads: pictures are shrunk so they fit in storage */
function readImg(file,cb){const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,320/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);cb(c.toDataURL('image/png'))};img.onerror=()=>toast('that is not a picture');img.src=u}
function readSnd(file,cb){if(file.size>500000)return toast('sound too big (max 500 KB)',2500);const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file)}

function aItems(m){m.innerHTML=`<button class="wide" data-new>+ upload new item</button><div class="grid">${allItems().map(i=>`<div data-e="${i.id}"><img src="${I(i.id)}">${esc(i.name)}<br>${i.price}${i.cur=='cookie'?' cookies':''}${i.hidden?' (hidden)':''}</div>`).join('')}</div>`;
 $('[data-new]',m).onclick=()=>aItem(m,'c'+Date.now().toString(36),true);$$('[data-e]',m).forEach(c=>c.onclick=()=>aItem(m,c.dataset.e))}
function aItem(m,id,isNew){const it=isNew?{id,name:'',price:10,type:'food',food:20,custom:true}:getItem(id),o=copy(DB.items[id]||{});
 const likes=o.likes||NAMES.filter(n=>(LIKE[n]||[]).includes(id)),hates=o.hates||NAMES.filter(n=>(HATE[n]||[]).includes(id)),acts=o.acts||[],w=Object.assign({},o.where||WHERE),sounds=o.sounds||[];let img=o.img;
 const boxes=(k,list,sel,name)=>`<div class="checks">${list.map(x=>`<label><input type="checkbox" data-c="${k}" value="${x}" ${sel.includes(x)?'checked':''}>${esc(name(x))}</label>`).join('')}</div>`;
 m.innerHTML=`<h3>${isNew?'new item':esc(it.name)}</h3>${lab('picture','<input type="file" accept="image/*" data-img>')}<img data-pv class="pv" src="${img||(isNew?I('gift'):I(id))}">
 ${lab('name',`<input type="text" data-k="name" value="${esc(it.name)}">`)}${lab('price',num('price',it.price))}
 ${lab('paid with',`<select data-k="cur">${[['coin','coins'],['cookie','cookies (festive tab)']].map(([v,t])=>`<option value="${v}" ${v==(it.cur||'coin')?'selected':''}>${t}</option>`).join('')}</select>`)}
 ${lab('type',`<select data-k="type" ${isNew?'':'disabled'}>${[['food','food'],['acc','accessory'],['other','others']].map(([v,t])=>`<option value="${v}" ${v==it.type?'selected':''}>${t}</option>`).join('')}</select>`)}
 ${lab('description',`<input type="text" data-k="desc" value="${esc(o.desc||DESC[id]||'')}">`)}
 <div data-only="food">${lab('fills hunger %',num('food',it.food||20))}</div>
 <div data-only="acc"><p>where is it worn?</p><div class="tryon">${dudeHTML('fred')}<img data-try></div>${['x','y','w'].map(k=>lab({x:'left / right',y:'up / down',w:'size'}[k],`<input type="range" data-w="${k}" min="${k=='w'?10:-20}" max="100" value="${w[k]}">`)).join('')}</div>
 <p>liked by</p>${boxes('likes',allDudes(),likes,dudeName)}<p>hated by</p>${boxes('hates',allDudes(),hates,dudeName)}
 <div data-only="other"><p>when used ${it.custom?'':'(tick to replace its normal behaviour)'}</p>${boxes('acts',ACTIONS,acts,x=>x)}</div>
 ${lab('sounds','<input type="file" accept="audio/*" multiple data-snd>')}<div data-sc>${sounds.length} uploaded</div><button data-clr>clear sounds</button>
 <label class="row"><span>hide from shop</span><input type="checkbox" data-hide ${it.hidden?'checked':''}></label>
 <button data-ok>save item</button> <button data-rm>delete</button> <button data-back>back</button>`;
 const show=()=>{const t=$('[data-k=type]',m).value;$$('[data-only]',m).forEach(d=>d.style.display=d.dataset.only==t?'':'none');
  const tr=$('[data-try]',m);tr.src=$('[data-pv]',m).src;Object.assign(tr.style,{left:w.x+'%',top:w.y+'%',width:w.w+'%'})};show();
 $('[data-k=type]',m).onchange=show;$$('[data-w]',m).forEach(r=>r.oninput=()=>{w[r.dataset.w]=+r.value;show()});
 $('[data-img]',m).onchange=e=>e.target.files[0]&&readImg(e.target.files[0],u=>{img=u;$('[data-pv]',m).src=u;show()});
 $('[data-snd]',m).onchange=e=>[...e.target.files].forEach(f=>readSnd(f,u=>{sounds.push(u);$('[data-sc]',m).textContent=sounds.length+' uploaded'}));
 $('[data-clr]',m).onclick=()=>{sounds.length=0;$('[data-sc]',m).textContent='0 uploaded'};
 $('[data-ok]',m).onclick=()=>{const name=$('[data-k=name]',m).value.trim(),type=$('[data-k=type]',m).value;if(!name)return toast('give it a name');if(isNew&&!img)return toast('upload a picture first');
  const got=k=>$$(`[data-c=${k}]:checked`,m).map(x=>x.value),prev=DB.items[id];
  DB.items[id]={name,cur:$('[data-k=cur]',m).value,price:Math.max(0,+$('[data-k=price]',m).value||0),type,food:+$('[data-k=food]',m).value||0,img,sounds,likes:got('likes'),hates:got('hates'),acts:got('acts'),hidden:$('[data-hide]',m).checked,desc:$('[data-k=desc]',m).value.trim(),custom:!!it.custom};
  if(type=='acc'&&(it.custom||JSON.stringify(w)!=JSON.stringify(WHERE)))DB.items[id].where=w;
  if(!persist()){prev?DB.items[id]=prev:delete DB.items[id];return}toast('saved');aItems(m)};
 sure($('[data-rm]',m),()=>{if(it.custom)delete DB.items[id];else DB.items[id]=Object.assign(DB.items[id]||{},{deleted:true});persist();aItems(m)});
 $('[data-back]',m).onclick=()=>aItems(m)}

function aRules(m){const row=(t,k,i)=>lab(t,`<input type="number" step="any" data-r="${k}" ${i!=null?`data-i="${i}"`:''} value="${i!=null?R[k][i]:R[k]}">`);
 m.innerHTML=`<h3>Shop ads</h3>${lab('pop-up ads',`<select data-r="ads">${['off','on'].map((t,v)=>`<option value="${v}" ${v==R.ads?'selected':''}>${t}</option>`).join('')}</select>`)}${row('chance per shop visit, %','adchance')}${row('coins lost if they fall for it','adfine')}${row('how many thankz windows','adwins')}${R.adlist.map((on,i)=>lab(`<img class="mini" src="a/ad${i+1}.jpg">ad ${i+1}`,`<input type="checkbox" data-ad="${i}" ${on?'checked':''}>`)).join('')}${R.cads.map((c,i)=>`<div class="row"><span><img class="mini" data-ref="${i}">my ad ${i+1}</span><span><input type="checkbox" data-cad="${i}" ${c.on?'checked':''}> <button data-cdel="${i}">delete</button></span></div>`).join('')}${lab('upload a new ad','<input type="file" accept="image/*" data-newad>')}
 <h3>Christmas</h3>${lab('Christmas event',`<select data-r="xmas">${['off','on'].map((t,v)=>`<option value="${v}" ${v==R.xmas?'selected':''}>${t}</option>`).join('')}</select>`)}${row('hours until frozen','coldH')}${['elf','snowman','reindeer','krampus'].map((n,i)=>row(n+' cookie prize','xpay',i)).join('')}
 <h3>Evil Levy</h3>${lab('I play as Evil Levy (live)',`<select data-r="live">${['off','on'].map((t,v)=>`<option value="${v}" ${v==R.live?'selected':''}>${t}</option>`).join('')}</select>`)}${lab('who can parry and beat the bot',`<select data-r="parry">${['nobody','only me','everyone'].map((t,v)=>`<option value="${v}" ${v==R.parry?'selected':''}>${t}</option>`).join('')}</select>`)}${row('parry time, ms (higher is easier)','parryMs')}${row('think depth (0-3)','levyDepth')}${row('random moves %','levyRandom')}
 <h3>events</h3>${lab('coin multiplier',`<select data-r="mult">${[1,2,3,5,10].map(v=>`<option ${v==R.mult?'selected':''}>${v}</option>`).join('')}</select>`)}
 <h3>coins</h3>${row('head rub','rub')}${row('paid rubs per day','rubCap')}${row('small poop','poopPay',0)}${row('medium poop','poopPay',1)}${row('big poop','poopPay',2)}${row('daily reward','daily')}
 <h3>care</h3>${row('hours until starving','hungerH')}${row('hours until sad','sadH')}${row('hours awake until no energy','awakeH')}${row('minutes of sleep to fill energy','sleepMin')}${row('minutes between poops','poopMin')}${row('most poops at once','poopMax')}${row('taps: small','taps',0)}${row('taps: medium','taps',1)}${row('taps: big','taps',2)}
 <h3>chess</h3>${['easy','medium','hard'].map((n,i)=>row(n+' prize','pay',i)+row(n+' think depth (0-3)','depth',i)+row(n+' random moves %','random',i)).join('')}${row('impossible prize','pay',3)}
 <h3>cups</h3>${row('prize per level','cupPay')}${row('starting cups','cupStart')}${row('most cups (up to 8)','cupMax')}${row('swap speed, ms (lower is faster)','cupMs')}
 <h3>features</h3>${Object.keys(R.on).map(k=>lab(k,`<input type="checkbox" data-on="${k}" ${R.on[k]?'checked':''}>`)).join('')}
 <h3>lines (one per row)</h3>${Object.entries({heya:'guy: hello',adopt:'guy: question',great:'guy: after yes',shop:'Shopshop: welcome',buy:'Shopshop: after buying',broke:'Shopshop: no money',idle:'your dude: random'}).map(([k,t])=>`<p>${t}</p><textarea data-l="${k}" rows="3">${esc(R.lines[k])}</textarea>`).join('')}
 <button data-def>back to normal rules</button>`;
 $$('[data-r]',m).forEach(x=>x.onchange=()=>{let v=Math.max(0,+x.value||0);const k=x.dataset.r;if(k=='depth'||k=='levyDepth')v=Math.min(3,Math.round(v));if(k=='cupMax'||k=='cupStart')v=clamp(Math.round(v),2,8);if(k=='hungerH'||k=='sadH'||k=='poopMin'||k=='awakeH'||k=='sleepMin'||k=='coldH')v=Math.max(.1,v);
  x.dataset.i!=null?R[k][x.dataset.i]=v:R[k]=v;x.value=v;saveRules()});
 adAdmin(m);
 $$('[data-ad]',m).forEach(x=>x.onchange=()=>{R.adlist[x.dataset.ad]=+x.checked;saveRules()});
 $$('[data-on]',m).forEach(x=>x.onchange=()=>{R.on[x.dataset.on]=+x.checked;saveRules()});
 $$('[data-l]',m).forEach(x=>x.onchange=()=>{R.lines[x.dataset.l]=x.value.trim()||RULES.lines[x.dataset.l];saveRules()});
 sure($('[data-def]',m),()=>{Object.assign(R,copy(RULES),{cads:R.cads,log:R.log});saveRules();aRules(m)})}

function aDudes(m){m.innerHTML=`<p>gift odds: higher = more likely, 0 = never</p>${allDudes().map(n=>lab(`<img class="mini" src="${I(n)}">${esc(dudeName(n))}`,`<input type="number" min="0" data-o="${n}" value="${R.odds[n]??1}">`)).join('')}
 <h3>add a moviedude</h3><p>upload the whole dude with his face, square picture</p>${lab('name','<input type="text" data-n>')}${lab('picture','<input type="file" accept="image/*" data-img>')}<button data-add>add</button>
 <h3>delete an added moviedude</h3>${Object.keys(DB.dudes).map(id=>lab(`<img class="mini" src="${I(id)}">${esc(dudeName(id))}`,`<button data-rmd="${id}">delete</button>`)).join('')||'<p>none added yet</p>'}`;
 $$('[data-rmd]',m).forEach(b=>sure(b,()=>{removeDude(b.dataset.rmd);aDudes(m)}));
 $$('[data-o]',m).forEach(x=>x.onchange=()=>{R.odds[x.dataset.o]=Math.max(0,+x.value||0);saveRules()});let img;
 $('[data-img]',m).onchange=e=>e.target.files[0]&&readImg(e.target.files[0],u=>img=u);
 $('[data-add]',m).onclick=()=>{const name=$('[data-n]',m).value.trim();if(!name||!img)return toast('need a name and a picture');const id='d'+Date.now().toString(36);DB.dudes[id]={name,img};if(!persist())return delete DB.dudes[id];aDudes(m)}}

/* takes it away from everyone who has it, too */
function removeDude(id){for(const n in DB.accounts){const s=saveOf(n),had=s.dudes.length;s.dudes=s.dudes.filter(d=>d.n!=id);if(s.dudes.length!=had)s.cur=0;if(s.grave&&s.grave.n==id)s.grave=null}
 delete DB.dudes[id];delete R.odds[id];save();saveRules()}
function aSend(m){m.innerHTML=`<p>pop-up message for everyone</p><textarea rows="4" data-t></textarea><button data-s>send</button>`;
 $('[data-s]',m).onclick=()=>{const t=$('[data-t]',m).value.trim();if(!t)return;broadcast(t);toast('sent')}}

/* pick what is inside the gift, or leave it to luck */
function santaPick(uid,name){const box=el(`<div class="adm santa"><header><b>gift for ${esc(name)}</b><button data-x>back</button></header><main><div class="grid">${[['',I('x_gift'),'random'],['coins',I('coin'),'coins'],['cookies',I('x_cookie'),'cookies'],...allItems().filter(i=>i.id!='gift').map(i=>[i.id,I(i.id),i.name])].map(([v,img,t])=>`<div data-g="${v}"><img src="${img}">${esc(t)}</div>`).join('')}</div></main></div>`);
 APP.append(box);$('[data-x]',box).onclick=()=>box.remove();$$('[data-g]',box).forEach(c=>c.onclick=()=>{box.remove();santaSend(uid,{n:Date.now(),what:c.dataset.g});toast('santa is on the way')})}
let santaSend=(uid,m)=>santaArrive(m);

/* custom ads, and firing one at somebody */
function adAdmin(m){$$('[data-ref]',m).forEach(async x=>x.src=await adSrc(R.cads[x.dataset.ref].img));
 $$('[data-cad]',m).forEach(x=>x.onchange=()=>{R.cads[x.dataset.cad].on=+x.checked;saveRules()});
 $$('[data-cdel]',m).forEach(b=>sure(b,()=>{R.cads.splice(+b.dataset.cdel,1);saveRules();aRules(m)}));
 $('[data-newad]',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image(),u=URL.createObjectURL(f);img.onerror=()=>toast('that is not a picture');
  img.onload=async()=>{const k=Math.min(1,600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
   try{let ref=c.toDataURL('image/jpeg',.85);if(typeof pack=='function')ref=(await pack({img:ref})).img;R.cads.push({img:ref,on:1});saveRules();aRules(m);toast('ad added')}catch(err){toast('could not upload. check your internet')}};img.src=u}}
function adPick(uid,name){const list=allAds(),box=el(`<div class="adm santa"><header><b>fire at ${esc(name)}</b><button data-x>back</button></header><main><div class="grid">${list.map((a,i)=>`<div data-g="${i}"><img>${i<R.adlist.length?'ad '+(i+1):'my ad '+(i-R.adlist.length+1)}</div>`).join('')}</div></main></div>`);
 APP.append(box);$('[data-x]',box).onclick=()=>box.remove();$$('[data-g]',box).forEach(async c=>{const a=list[c.dataset.g];c.onclick=()=>{box.remove();adSend(uid,{n:Date.now(),src:a.src});toast('fired')};$('img',c).src=await adSrc(a.src)})}
let adSend=(uid,m)=>adArrive(m);
