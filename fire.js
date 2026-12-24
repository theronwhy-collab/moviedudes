/* Firebase version: shared accounts and saves. Replaces the on-this-device parts of db.js */
firebase.initializeApp({apiKey:'AIzaSyDyJQ15fvpj3884ZgPh5PWDaL-_DieULmI',authDomain:'movdud.firebaseapp.com',projectId:'movdud',
 storageBucket:'movdud.firebasestorage.app',messagingSenderId:'1092857212131',appId:'1:1092857212131:web:794518e496b365cde0a9d6'});
const AUTH=firebase.auth(),FS=firebase.firestore();
const col=c=>FS.collection(c);
let synced={},known={},timer=null,stops=[],lastOwn=0,seenAdmin=0,myUid='';
const mail=n=>'u'+[...new TextEncoder().encode(n.toLowerCase())].map(x=>x.toString(16).padStart(2,'0')).join('')+'@ramd.game';
const stable=s=>JSON.stringify(s,(k,v)=>k=='food'||k=='happy'||k=='energy'||k=='warmth'||k=='ts'?undefined:v);
const oops=e=>{console.warn(e);toast(e.code=='permission-denied'?'the database said no. check the rules':'could not save. check your internet',3000)};
const timed=(p,ms=15000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({code:'slow'}),ms))]);
const why=e=>({'slow':'the database is not answering. is Firestore created?','auth/email-already-in-use':'that name is taken','auth/invalid-credential':'wrong name or password','auth/invalid-login-credentials':'wrong name or password','auth/wrong-password':'wrong name or password','auth/user-not-found':'wrong name or password','auth/too-many-requests':'too many tries. wait a bit','auth/network-request-failed':'no internet','auth/operation-not-allowed':'turn on Email/Password in Firebase','auth/configuration-not-found':'turn on Email/Password in Firebase','permission-denied':'database rules are not set up yet','unavailable':'cannot reach the database'})[e.code]||('error: '+(e.code||e.message));

/* uploaded pictures and sounds live in their own documents (1 MB limit each) */
const assetCache={};
async function assetId(d){let h=await hash(d);return h.slice(0,32)}
async function pack(o){const x=copy(o);const put=async d=>{if(!d||!d.startsWith('data:'))return d;const id=await assetId(d);if(!assetCache[id]){await col('assets').doc(id).set({d});assetCache[id]=d}return'asset:'+id};
 if(x.img)x.img=await put(x.img);if(x.sounds)x.sounds=await Promise.all(x.sounds.map(put));return x}
async function unpack(x){const get=async r=>{if(!r||!r.startsWith('asset:'))return r;const id=r.slice(6);if(!assetCache[id]){const s=await col('assets').doc(id).get();assetCache[id]=s.exists?s.data().d:''}return assetCache[id]};
 if(x.img)x.img=await get(x.img);if(x.sounds)x.sounds=await Promise.all(x.sounds.map(get));return x}

/* writing: only what changed */
function flush(){clearTimeout(timer);timer=null;const ops=[];if(!myUid||!S.user)return Promise.resolve();const a=DB.accounts[S.user];if(!a)return Promise.resolve();a.save=S;
 const full=JSON.stringify(S),sig=stable(S);
 if(sig!=synced.own||Date.now()-lastOwn>60000){synced.own=sig;lastOwn=Date.now();ops.push(col('users').doc(myUid).update({save:full,last:Date.now()}))}
 if(a.admin){const here={};
  for(const n in DB.accounts){const u=DB.accounts[n];if(u.uid==myUid)continue;here[u.uid]=1;const j=JSON.stringify([u.save,u.banned]);if(known[u.uid]&&j!=known[u.uid]){known[u.uid]=j;ops.push(col('users').doc(u.uid).update({save:JSON.stringify(u.save),banned:u.banned,adminAt:Date.now()}))}}
  for(const id in known)if(!here[id]){delete known[id];ops.push(col('users').doc(id).delete())}
  const r=JSON.stringify(DB.rules||{});if(r!=synced.rules){synced.rules=r;ops.push(col('config').doc('rules').set({json:r}))}
  for(const c of['items','dudes']){const have=DB[c];for(const id in have){const j=JSON.stringify(have[id]),k=c+'/'+id;if(synced[k]!=j){synced[k]=j;ops.push(pack(have[id]).then(x=>col(c).doc(id).set({json:JSON.stringify(x)})))}}
   for(const k in synced)if(k.startsWith(c+'/')&&!have[k.slice(c.length+1)]){delete synced[k];ops.push(col(c).doc(k.slice(c.length+1)).delete())}}}
 return Promise.all(ops).catch(oops)}
persist=function(){if(myUid&&!timer)timer=setTimeout(flush,1200);return true};
document.addEventListener('visibilitychange',()=>{if(document.hidden){lastOwn=0;flush()}});
setInterval(()=>myUid&&flush(),30000);

/* reading */
function applyRules(r){DB.rules=r;const b=copy(RULES);for(const k in r)b[k]=(k=='on'||k=='lines'||k=='odds')?Object.assign(b[k],r[k]):r[k];Object.assign(R,b)}
async function takeList(c,snap){const out={};for(const d of snap.docs){out[d.id]=await unpack(JSON.parse(d.data().json));synced[c+'/'+d.id]=JSON.stringify(out[d.id])}for(const k in synced)if(k.startsWith(c+'/')&&!out[k.slice(c.length+1)])delete synced[k];DB[c]=out}
function showNews(){if(!DB.msg||S.seen==DB.msg.id||!$('.nav')||$('.modal'))return;const n=el(`<div class="modal"><div class="pop"><p>${esc(DB.msg.text)}</p><button>ok</button></div></div>`);STAGE.firstChild.append(n);$('button',n).onclick=()=>{S.seen=DB.msg.id;save();n.remove()}}
const gunText=n=>`${n} just killed their own moviedude! A horrible person they are!!!`;
function news(m){if(!m||(DB.msg&&DB.msg.id>=m.id))return;DB.msg=m;showNews()}

async function open_(user){const ref=col('users').doc(user.uid);const name0=new TextDecoder().decode(new Uint8Array(user.email.split('@')[0].slice(1).match(/../g).map(h=>parseInt(h,16))));
 let d=await ref.get();if(!d.exists){await ref.set({name:name0,save:JSON.stringify(Object.assign(fresh(),{user:name0})),last:Date.now(),banned:false,adminAt:0});d=await ref.get()}
 const u=d.data();if(u.banned){await AUTH.signOut();throw{code:'banned',message:'you are BANNED'}}
 let meta=await col('meta').doc('admin').get();if(!meta.exists){try{await col('meta').doc('admin').set({uid:user.uid})}catch(e){}meta=await col('meta').doc('admin').get()}
 const admin_=meta.exists&&meta.data().uid==user.uid;
 synced={};known={};const rs=await col('config').doc('rules').get();applyRules(rs.exists?JSON.parse(rs.data().json):{});synced.rules=JSON.stringify(DB.rules);
 await takeList('items',await col('items').get());await takeList('dudes',await col('dudes').get());
 DB.msg=null;const m=await col('config').doc('msg').get(),g=await col('news').doc('gun').get();
 S=Object.assign(fresh(),JSON.parse(u.save),{user:u.name});delete S.duel;myUid=user.uid;seenAdmin=u.adminAt||0;synced.own=stable(S);
 DB.accounts={[u.name]:{uid:user.uid,admin:admin_,banned:false,last:Date.now(),save:S}};
 if(m.exists)news(m.data());if(g.exists)news({id:g.data().id,text:gunText(g.data().name)});
 lastOwn=0;flush();
 stops.push(ref.onSnapshot(s=>{if(s.exists&&s.data().santa)santaArrive(s.data().santa);if(s.exists&&s.data().ad)adArrive(s.data().ad);if(s.exists&&duelCb&&s.data().duel)duelCb(s.data().duel);if(s.metadata.hasPendingWrites||!s.exists)return;const x=s.data();if((x.adminAt||0)==seenAdmin)return;seenAdmin=x.adminAt;
  if(x.banned){logout();return go(()=>login('you are BANNED'))}
  clearTimeout(timer);timer=null;const keep={vm:S.vm,vs:S.vs,doing:S.doing};S=Object.assign(fresh(),JSON.parse(x.save),keep,{user:u.name});DB.accounts[u.name].save=S;synced.own=stable(S);
  if($('.nav')){$$('.fx',APP).forEach(e=>e.remove());go(S.dudes.length?home:menu)}},oops));
 stops.push(col('config').doc('msg').onSnapshot(s=>s.exists&&news(s.data())));
 stops.push(col('news').doc('gun').onSnapshot(s=>s.exists&&news({id:s.data().id,text:gunText(s.data().name)})));
 if(admin_){const t=setInterval(ping,10000);stops.push(()=>clearInterval(t),col('users').onSnapshot(levyWatch,oops))}
 if(!admin_){stops.push(col('config').doc('rules').onSnapshot(s=>s.exists&&applyRules(JSON.parse(s.data().json))));
  stops.push(col('items').onSnapshot(s=>takeList('items',s)));stops.push(col('dudes').onSnapshot(s=>takeList('dudes',s)))}}

logon=async function(n,pw){if(!n||!pw)return'type a name and a password';try{await timed((async()=>{const c=await AUTH.signInWithEmailAndPassword(mail(n),pw);await open_(c.user)})());return''}catch(e){return e.code=='banned'?e.message:why(e)}};
signup=async function(n,pw){if(!/^[A-Za-z0-9 _-]{1,20}$/.test(n))return'name: letters and numbers, up to 20';if(pw.length<6)return'password needs at least 6 characters';
 try{await timed((async()=>{const c=await AUTH.createUserWithEmailAndPassword(mail(n),pw);
  await col('users').doc(c.user.uid).set({name:n,save:JSON.stringify(Object.assign(fresh(),{user:n})),last:Date.now(),banned:false,adminAt:0});await open_(c.user)})());return''}
 catch(e){if(e.code=='auth/email-already-in-use'){const x=await logon(n,pw);return x=='wrong name or password'?'that name is taken':x}return why(e)}};
logout=function(){duelCb=null;fighters={};folks={};ctl=null;$$('.challenge,.duel,.santaping,.santa,.adlay').forEach(e=>e.remove());flush().finally(()=>AUTH.signOut());stops.forEach(f=>f());stops=[];myUid='';DB.accounts={};DB.msg=null;S=fresh()};
broadcast=function(t){const id=Date.now(),gun=t==gunText(S.user);DB.msg={id,text:t};(gun?col('news').doc('gun').set({id,name:S.user}):col('config').doc('msg').set({id,text:t})).catch(oops)};

/* keep the player list's "doing now" lines live while it is on screen */
let watching=null;
watchPlayers=function(m){watching&&watching();const stop=watching=col('users').onSnapshot(q=>{if(!m.isConnected||!$('[data-now]',m))return stop();
  q.docs.forEach(x=>{const u=x.data(),line=$$('[data-now]',m).find(e=>e.dataset.now==u.name);if(line)line.textContent=doingText({last:u.last},JSON.parse(u.save),u.name)})},oops)};

/* the admin panel loads everyone fresh each time it opens a tab */
const localAdmin=admin;
admin=async function(tab){if(!me()||!me().admin)return;try{await flush();const q=await col('users').get(),mine=DB.accounts[S.user];DB.accounts={[S.user]:mine};known={};
  q.docs.forEach(d=>{if(d.id==myUid)return;const u=d.data(),save=Object.assign(fresh(),JSON.parse(u.save));DB.accounts[u.name]={uid:d.id,admin:false,banned:u.banned,last:u.last,save};known[d.id]=JSON.stringify([save,u.banned])})}catch(e){oops(e)}localAdmin(tab)};

start=function(){wasPC=isPC();document.body.classList.toggle('pc',wasPC);screen('<div class="col" style="position:absolute;inset:0;justify-content:center">loading...</div>');
 const off=AUTH.onAuthStateChanged(async user=>{off();if(!user)return login();try{await timed(open_(user));menu()}catch(e){login(e.code=='banned'?e.message:why(e))}})};

/* ---- live Evil Levy ---- */
let duelCb=null,fighters={},ctl=null;
window.DUEL={send(d){S.duel=d;flush()},listen(f){duelCb=f}};
const live=f=>f&&f.d.turn!='over'&&Date.now()-f.last<100000;
function levyWatch(q){fighters={};folks={};q.docs.forEach(x=>{if(x.id==myUid)return;const u=x.data(),sv=JSON.parse(u.save),d=sv.duel;folks[x.id]={name:u.name,last:u.last,tree:sv.tree,doing:sv.doing||''};if(d)fighters[x.id]={name:u.name,last:u.last,d}});ping();ctl&&ctl.draw()}
/* quietly tells the admin when someone with a tree is looking the other way */
let folks={};const gifted={};
adSend=(uid,m)=>col('users').doc(uid).update({ad:m}).catch(oops);
santaSend=(uid,m)=>{gifted[uid]=Date.now();col('users').doc(uid).update({santa:m}).catch(oops);ping()};
function santaPing(){$$('.santaping').forEach(e=>e.remove());const uid=R.xmas&&Object.keys(folks).find(k=>{const f=folks[k];return f.tree&&Date.now()-f.last<100000&&/shop|chess|cup|catcher|games|bag/.test(f.doing)&&!(Date.now()-gifted[k]<120000)});if(!uid)return;
 const b=el(`<button class="santaping">gift ${esc(folks[uid].name)}</button>`);APP.append(b);b.onclick=()=>santaPick(uid,folks[uid].name)}
function ping(){santaPing();$$('.challenge').forEach(e=>e.remove());const uid=R.live&&!ctl&&Object.keys(fighters).find(k=>live(fighters[k]));if(!uid)return;
 const b=el(`<button class="challenge">${esc(fighters[uid].name)} is fighting Levy. BE HIM</button>`);APP.append(b);b.onclick=()=>control(uid)}
function control(uid){const f=fighters[uid];if(!f)return;const id=f.d.id,cmd={id,take:1,moveN:0,from:0,to:0,attackN:0};let sel=-1,sent='',cool=0,told=0,said='';
 const box=el(`<div class="adm duel"><header><b>you are Evil Levy</b><button data-x>leave</button></header><main><div class="col"><div data-m></div><div class="board"></div><button data-atk>ATTACK</button></div></main></div>`);APP.append(box);
 const send=()=>col('users').doc(uid).update({duel:cmd}).catch(oops);
 const draw=()=>{const now=fighters[uid],bd=$('.board',box),m=$('[data-m]',box),atk=$('[data-atk]',box);if(!now||now.d.id!=id||now.d.turn=='over'){m.textContent='the fight is over';atk.disabled=true;return}
  const B=now.d.b,mine=now.d.turn=='b'&&sent!=B,M=mine&&sel>=0?legal(B,false).filter(x=>x[0]==sel):[];
  if(now.d.res&&now.d.res.n!=told){told=now.d.res.n;said=now.d.res.hit?' - direct hit!':' - they parried you!'}
  m.textContent=`vs ${now.name} - ${mine?'your move (black)':'waiting for them'}${said}`;bd.innerHTML='';
  for(let k=0;k<64;k++){const i=63-k,pos=`left:${(k&7)*12.5}%;top:${(k>>3)*12.5}%`,s=el(`<div class="sq" style="${pos};background:${((k>>3)+(k&7))%2?'#bbb':'#fff'}" data-sq="${i}"></div>`);
   if(i==sel)s.style.boxShadow='inset 0 0 0 4px #f00';else if(M.some(x=>x[1]==i))s.style.boxShadow='inset 0 0 0 4px #00c3ff';
   s.onclick=()=>{if(!mine)return;if(M.some(x=>x[1]==i)){cmd.moveN=Date.now();cmd.from=sel;cmd.to=i;sel=-1;sent=B;sfx('s_move');send()}else sel=B[i]!='.'&&!isW(B[i])?i:-1;draw()};
   bd.append(s);if(B[i]!='.')bd.append(el(`<img class="pce" src="${I((isW(B[i])?'w':'b')+B[i].toLowerCase())}" style="${pos}">`))}};
 ctl={draw};$$('.challenge').forEach(e=>e.remove());
 $('[data-x]',box).onclick=()=>{ctl=null;box.remove()};
 $('[data-atk]',box).onclick=()=>{if(Date.now()<cool)return;cool=Date.now()+2500;cmd.attackN=Date.now();sfx('laser');send();const b=$('[data-atk]',box);b.disabled=true;setTimeout(()=>{b.disabled=false;draw()},2500)};
 send();draw()}
