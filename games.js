/* minigames: cup shuffle and chess */
function games(){if(!$('#actor'))return;playMusic('m_games');const p=panel('games',`<div class="col"><button class="pop" id="g1" style="width:85%;font-size:1.3em">cup shuffle</button><img src="${I('cup')}" style="height:5em"><button class="pop" id="g2" style="width:85%;font-size:1.3em;animation-delay:.1s">chess</button><img src="${I('wn')}" style="height:5em"></div>`);
 $('#g1',p).onclick=cups;$('#g2',p).onclick=chess;
 if(!R.xmas)return;const c=$('.col',p);c.prepend(el('<button class="pop xbtn" style="width:85%">christmas chess</button>'),el('<button class="pop xbtn" style="width:85%">snowgift catcher</button>'));const[a,b]=$$('.xbtn',c);a.onclick=xchess;b.onclick=catcher}
function xchess(){const p=panel('christmas chess',`<div class="col">${[4,5,6,7].map(l=>`<button class="wide xbot" data-l="${l}"><img src="${I(LV[l][2])}"> ${LV[l][1]}<br><small>${LV[l][0]} - ${R.xpay[l-4]} cookies</small></button>`).join('')}</div>`);$$('[data-l]',p).forEach(b=>b.onclick=()=>match(+b.dataset.l))}

/* ---- cups ---- */
function cups(){if(!R.on.cups)return toast('cup shuffle is closed');const p=panel('cup shuffle',`<div class="col"><div id="cl"></div><div id="ar" style="position:relative;width:100%;height:min(46vh,100vw)"></div><button id="st">start</button></div>`);
 let playing=false;
 function setup(){const L=S.cup,n=Math.min(R.cupMax,L+R.cupStart-1),ar=$('#ar',p);if(!ar)return;$('#cl',p).textContent=`level ${L} - win ${earn(R.cupPay*L)} coins`;
  const rows=n>4?2:1,per=Math.ceil(n/rows),W=ar.clientWidth,H=ar.clientHeight,cw=Math.min(W/per,H/rows*.6,130);
  const spot=i=>{const r=Math.floor(i/per),count=r?n-per:Math.min(per,n),c=i-r*per;return[(W-count*cw)/2+c*cw,(rows==2?H*.08+r*H*.48:H*.3)]};
  ar.innerHTML='';const coin=el(`<img class="abs" src="${I('coin')}" style="width:${cw*.45}px;opacity:0;z-index:1">`);ar.append(coin);
  const at=[...Array(n)].map((_,i)=>i),cup=at.map(i=>{const[x,y]=spot(i),c=el(`<div class="abs tap" style="width:${cw}px;left:${x}px;top:${y}px;z-index:2"><img src="${I('cup')}" style="width:100%;display:block"></div>`);ar.append(c);return c});
  const win=rnd(n);const under=()=>{const[x,y]=spot(at[win]);coin.style.left=x+cw*.275+'px';coin.style.top=y+cup[win].offsetHeight-cw*.42+'px'};
  const lift=(i,ms)=>anim(cup[i],[{translate:'0 0'},{translate:`0 ${-cw*.65}px`,offset:.25},{translate:`0 ${-cw*.65}px`,offset:.75},{translate:'0 0'}],ms);
  $('#st',p).textContent='start';$('#st',p).onclick=async()=>{if(playing)return;playing=true;$('#st',p).textContent='watch...';under();coin.style.opacity=1;lift(win,1100);await wait(1200);coin.style.opacity=0;
   const speed=Math.max(120,R.cupMs-L*35),swaps=4+L*2;
   for(let k=0;k<swaps;k++){if(!ar.isConnected)return playing=false;const i=rnd(n);let j=rnd(n-1);if(j>=i)j++;
    [[i,j,-1],[j,i,1]].forEach(([a,b,dir])=>{const[x0,y0]=spot(at[a]),[x1,y1]=spot(at[b]);const arc=cw*.45*dir;cup[a].style.zIndex=dir>0?4:2;
     anim(cup[a],[{left:x0+'px',top:y0+'px'},{left:(x0+x1)/2+'px',top:(y0+y1)/2+arc+'px',scale:1+dir*.08},{left:x1+'px',top:y1+'px'}],{duration:speed,easing:'ease-in-out'});cup[a].style.left=x1+'px';cup[a].style.top=y1+'px'});
    [at[i],at[j]]=[at[j],at[i]];sfx('s_move',.4);await wait(speed+20)}
   $('#st',p).textContent='pick a cup';under();
   cup.forEach((c,i)=>c.onclick=()=>{cup.forEach(c=>c.onclick=null);coin.style.opacity=1;lift(i,1400);if(i!=win)later(()=>lift(win,1200),300);
    if(i==win){const v=earn(R.cupPay*S.cup);S.coins+=v;S.cup++;sfx('s_win');flyCoins(coin,v);toast('+'+v+' coins!')}else{sfx('s_lose');toast('wrong cup. back to level 1');S.cup=1}
    hud();save();later(()=>{playing=false;setup()},1900)})}}
 setup()}

/* ---- chess (simple rules: no castling or en passant) ---- */
const VAL={p:1,n:3,b:3.2,r:5,q:9,k:100};
const START='rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR';
const isW=c=>c!='.'&&c==c.toUpperCase();
function moves(B,white){const out=[];for(let i=0;i<64;i++){const c=B[i];if(c=='.'||isW(c)!=white)continue;const t=c.toLowerCase(),r=i>>3,f=i&7;
 const add=(rr,ff)=>{if(rr<0||rr>7||ff<0||ff>7)return false;const j=rr*8+ff,d=B[j];if(d!='.'&&isW(d)==white)return false;out.push([i,j]);return d=='.'};
 if(t=='p'){const s=white?-1:1,rr=r+s;if(rr<0||rr>7)continue;if(B[rr*8+f]=='.'){out.push([i,rr*8+f]);if(r==(white?6:1)&&B[(r+2*s)*8+f]=='.')out.push([i,(r+2*s)*8+f])}
  for(const df of[-1,1]){const ff=f+df;if(ff<0||ff>7)continue;const d=B[rr*8+ff];if(d!='.'&&isW(d)!=white)out.push([i,rr*8+ff])}}
 else if(t=='n')[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(([a,b])=>add(r+a,f+b));
 else{const dirs=t=='r'?[[1,0],[-1,0],[0,1],[0,-1]]:t=='b'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(const[a,b]of dirs)for(let k=1;k<(t=='k'?2:8);k++)if(!add(r+a*k,f+b*k))break}}return out}
const mk=(B,[i,j])=>{const a=B.split('');let c=a[i];if(c=='P'&&j<8)c='Q';if(c=='p'&&j>55)c='q';a[j]=c;a[i]='.';return a.join('')};
function score(B){let s=0;for(let i=0;i<64;i++){const c=B[i];if(c=='.')continue;const t=c.toLowerCase(),center=(t=='k'?0:.04*(7-Math.abs(3.5-(i&7))-Math.abs(3.5-(i>>3))));s+=(isW(c)?-1:1)*(VAL[t]+center)}return s}
const inCheck=(B,white)=>{const k=B.indexOf(white?'K':'k');return moves(B,!white).some(m=>m[1]==k)};
const legal=(B,white)=>moves(B,white).filter(m=>!inCheck(mk(B,m),white));
function search(B,depth,white,a,b){if(!B.includes('k'))return-999;if(!B.includes('K'))return 999;if(!depth)return score(B);
 const ms=moves(B,white).sort((x,y)=>(VAL[(B[y[1]]||'').toLowerCase()]||0)-(VAL[(B[x[1]]||'').toLowerCase()]||0));
 if(!white){let v=-1e9;for(const m of ms){v=Math.max(v,search(mk(B,m),depth-1,true,a,b));a=Math.max(a,v);if(a>=b)break}return v}
 let v=1e9;for(const m of ms){v=Math.min(v,search(mk(B,m),depth-1,false,a,b));b=Math.min(b,v);if(a>=b)break}return v}
function best(B,lv){const M=legal(B,false);if(!M.length)return null;/* Evil Levy is bad at chess. the laser is all he has */
 if(Math.random()*100<(lv>3?R.xrandom[lv-4]:lv==3?R.levyRandom:R.random[lv]))return pick(M);const depth=lv>3?R.xdepth[lv-4]:lv==3?R.levyDepth:R.depth[lv];
 let bs=-1e9,bm=[];for(const m of M){const v=search(mk(B,m),depth,true,-1e9,1e9)+Math.random()*.05;if(v>bs){bs=v;bm=m}}return bm}

const LV=[['Easy','Chess Larpee','larp'],['Medium','Grandmaster','gm'],['Hard','Bobby Fischer','fischer'],['Impossible','Evil Levy','levy'],['Easy','Elf','x_elf'],['Medium','Snowman','x_snowman'],['Hard','Reindeer','x_reindeer'],['Impossible','Krampus','x_krampus']];
const prize=l=>l==3&&R.pay[3]>=999999?'infinite':earn(R.pay[l]);
function chess(){if(!R.on.chess)return toast('chess is closed');let lv=0,maxed=0;const p=panel('chess',`<div class="col" style="gap:.3em"><div class="levy"><img id="op" src="${I('larp')}"><i class="eye" style="left:39%"></i><i class="eye" style="left:55%"></i></div><div id="nm" style="text-align:center"></div>
<div class="track"><div class="line"></div><img id="kn" src="${I('knob')}" style="left:0"></div><button id="go">play</button></div>`);
 const tr=$('.track',p),kn=$('#kn',p);
 function show(){const[d,n,img]=LV[lv],r=prize(lv);const box=$('.levy',p);$('#op',p).src=I(img);box.classList.toggle('angry',lv==3);
  $('#nm',p).innerHTML=`<b style="color:${lv==3?'#f00':'#000'}">${d}</b> - ${n}<br><small>win: ${r} coins</small>`;kn.style.left=(lv==3?128:lv*50)+'%';$('.line',tr).style.right=lv==3?'-30%':'0';
  if(lv==3){anim(p.querySelector('.body'),[{translate:'-10px'},{translate:'10px'},{translate:'-6px'},{translate:'6px'},{translate:0}],350);anim(box,[{scale:.6},{scale:1.25},{scale:1}],400)}else anim(box,[{scale:.85},{scale:1}],200)}
 let down=false,raw=0;const at=e=>{const r=tr.getBoundingClientRect();return(e.clientX-r.left)/r.width};
 tr.onpointerdown=e=>{down=true;try{tr.setPointerCapture(e.pointerId)}catch(_){}move(e)};
 const move=e=>{if(!down)return;raw=at(e);const v=clamp(Math.round(raw*2),0,2);if(maxed<2||raw<.9){if(v!=lv){lv=v;show();sfx('s_move',.5)}kn.style.left=clamp(raw,0,1)*100+(raw>1?Math.min(12,(raw-1)*40):0)+'%'}};
 tr.onpointermove=move;
 tr.onpointerup=()=>{if(!down)return;down=false;if(raw>1.12||(raw>.9&&maxed>=1)){lv=3;maxed=2}else{lv=clamp(Math.round(raw*2),0,2);if(lv==2){maxed++;if(maxed==1)toast('...it can go further. pull it.')}else maxed=0}show()};
 show();$('#go',p).onclick=()=>match(lv)}

function match(lv){let B=START,sel=-1,over=false,thinking=false;const[,name]=LV[lv];
 const p=panel('vs '+name,`<div class="col" style="gap:.4em"><div class="levy ${lv==3?'angry':''}"><img src="${I(LV[lv][2])}"><i class="eye" style="left:39%"></i><i class="eye" style="left:55%"></i></div><div id="msg">your turn (white)</div><div class="board"></div><button id="rs">give up</button></div>`);
 const bd=$('.board',p),msg=t=>$('#msg',p).textContent=t,xy=i=>({left:(i&7)*12.5+'%',top:(i>>3)*12.5+'%'});
 const sq=[...Array(64)].map((_,i)=>{const d=el(`<div class="sq"></div>`);Object.assign(d.style,xy(i));d.style.background=((i>>3)+(i&7))%2?'#bbb':'#fff';d.onclick=()=>tap(i);bd.append(d);return d});
 const pieces={};for(let i=0;i<64;i++)if(B[i]!='.'){const e=el(`<img class="pce" src="${I((isW(B[i])?'w':'b')+B[i].toLowerCase())}">`);Object.assign(e.style,xy(i));bd.append(e);pieces[i]=e}
 const paint=()=>{const M=sel<0?[]:legal(B,true).filter(m=>m[0]==sel);sq.forEach((d,i)=>{d.style.boxShadow=i==sel?'inset 0 0 0 4px #ffa000':M.some(m=>m[1]==i)?'inset 0 0 0 4px #00c3ff':''})};
 function doMove([i,j]){const cap=pieces[j];if(cap){anim(cap,[{opacity:1},{opacity:0,scale:1.8,rotate:'200deg'}],{duration:350,fill:'forwards'}).onfinish=()=>cap.remove();sfx('s_capture')}else sfx('s_move');
  const e=pieces[i];delete pieces[i];pieces[j]=e;Object.assign(e.style,xy(j));const was=B[i];B=mk(B,[i,j]);if(B[j]!=was)e.src=I((isW(B[j])?'w':'b')+B[j].toLowerCase());anim(e,[{scale:1},{scale:1.3},{scale:1}],300)}
 function end(won,text){over=true;if(duel){duel.turn='over';share()}msg(text);$('#rs',p).textContent='play again';if(won){if(lv>3){S.cookies+=R.xpay[lv-4];toast('+'+R.xpay[lv-4]+' cookies!')}else{S.coins+=earn(R.pay[lv]);flyCoins(bd,12)}sfx('s_chesswin');burst(innerWidth/2,innerHeight/2,['★','✦'],40,220)}else sfx('s_lose');hud();save()}
 async function zap(){over=true;thinking=true;msg('NO.');await wait(350);const box=$('.levy',p);
  const targets=Object.keys(pieces).map(Number).filter(i=>isW(B[i])).sort(()=>Math.random()-.5);
  for(const i of targets){if(!bd.isConnected)return;const e=pieces[i],eyes=$$('.eye',box).map(mid),[tx,ty]=mid(e);sfx('laser',1);
   eyes.forEach(([x,y])=>{const l=el(`<div class="fx" style="left:${x}px;top:${y-3}px;height:6px;width:${Math.hypot(tx-x,ty-y)}px;background:#f00;box-shadow:0 0 10px 3px #f00;transform-origin:0 50%;rotate:${Math.atan2(ty-y,tx-x)}rad;z-index:130"></div>`);APP.append(l);setTimeout(()=>l.remove(),100)});
   anim(e,[{filter:'none',opacity:1},{filter:'brightness(3) sepia(1) saturate(9)',opacity:1,offset:.5},{filter:'blur(6px)',opacity:0,scale:1.6}],{duration:200,fill:'forwards'}).onfinish=()=>e.remove();delete pieces[i];B=B.slice(0,i)+'.'+B.slice(i+1);await wait(100)}
  end(false,'GOOD GAME. I win.')}
 /* parry mode: Levy shoots at random moments. tap in time and your own laser shoves his back */
 const canParry=()=>R.parry==2||(R.parry==1&&!!(me()&&me().admin));
 let attacking=null;
 function beam(x,y,tx,ty,color='#f00',ms=420){const l=el(`<div class="fx" style="left:${x}px;top:${y-4}px;height:8px;width:${Math.hypot(tx-x,ty-y)}px;background:${color};box-shadow:0 0 12px 4px ${color};transform-origin:0 50%;rotate:${Math.atan2(ty-y,tx-x)}rad;z-index:130"></div>`);APP.append(l);
  anim(l,[{scale:'0 1'},{scale:'1 1',offset:.3},{scale:'1 1',offset:.8},{scale:'1 0'}],{duration:ms,fill:'forwards'});setTimeout(()=>l.remove(),ms)}
 function parry(){return new Promise(res=>{const o=el('<div class="guard"><div class="danger"><b>!</b></div></div>');APP.append(o);sfx('s_move');let done=false;
  const finish=r=>{if(done)return;done=true;clearTimeout(t);o.remove();res(r)},t=setTimeout(()=>finish(false),R.parryMs);o.onpointerdown=()=>finish(true)})}
 async function strike(){const box=$('.levy',p),targets=Object.keys(pieces).map(Number).filter(i=>isW(B[i])&&B[i]!='K');if(!targets.length)return;
  const won=await parry();if(!bd.isConnected)return;
  const i=pick(targets),e=pieces[i],eyes=$$('.eye',box).map(mid),[tx,ty]=mid(e);sfx('laser',1);
  if(won){const r=bd.getBoundingClientRect(),mine=[r.left+r.width/2,r.bottom+20],cx=(eyes[0][0]+eyes[1][0])/2,cy=(eyes[0][1]+eyes[1][1])/2,mx=(cx+mine[0])/2,my=(cy+mine[1])/2;
   eyes.forEach(([x,y])=>beam(x,y,mx,my,'#f00',500));beam(mine[0],mine[1],mx,my,'#0af',500);msg('PARRY!');await wait(220);
   burst(mx,my,['★','✦','!'],22,110,'#ffa000');sfx('laser',1);beam(mine[0],mine[1],cx,cy,'#0af',420);await wait(150);anim(box,[{translate:'-16px',filter:'brightness(3)'},{translate:'16px'},{translate:'-8px'},{translate:'0',filter:'none'}],350)}
  else{eyes.forEach(([x,y])=>beam(x,y,tx,ty,'#f00',200));msg('too slow!');anim(e,[{opacity:1},{filter:'blur(6px)',opacity:0,scale:1.6}],{duration:200,fill:'forwards'}).onfinish=()=>e.remove();delete pieces[i];B=B.slice(0,i)+'.'+B.slice(i+1)}
  await wait(450)}
 /* one attack at a time, whoever asks */
 function assault(n){return attacking=(attacking||Promise.resolve()).then(async()=>{for(let k=0;k<n&&bd.isConnected&&!over;k++){await strike();if(n>1)await wait(300+rnd(600))}})}
 function ambush(){setTimeout(async()=>{if(!bd.isConnected||over)return;
   if(!thinking&&!duel&&canParry()){thinking=true;sel=-1;paint();await assault(1);if(!bd.isConnected||over)return;thinking=false;
    if(!legal(B,true).length)end(false,inCheck(B,true)?'checkmate. you lose':'stalemate. nobody wins');else msg(inCheck(B,true)?'check!':'your turn')}
   ambush()},4000+rnd(8000))}
 if(lv==3)ambush();
 /* live mode: the admin is Levy. the match is shared through the player's own save */
 let duel=lv==3&&R.live&&window.DUEL&&!(me()&&me().admin)?{id:Date.now(),turn:'w',cmd:{},moveN:0,atkN:0,seen:0,res:null,taken:false}:null;
 const share=()=>duel&&DUEL.send({id:duel.id,b:B,turn:over?'over':duel.turn,res:duel.res});
 async function incoming(n){if(over)return;const mine=()=>B.split('').filter(isW).length,before=mine();thinking=true;sel=-1;paint();await assault(1);if(!bd.isConnected||over||!duel)return;
  duel.res={n,hit:mine()<before};if(duel.turn=='w'){thinking=false;if(!legal(B,true).length)return end(false,inCheck(B,true)?'checkmate. you lose':'stalemate. nobody wins');msg(inCheck(B,true)?'check!':'your turn')}share()}
 async function theirMove(){const t0=Date.now();while(duel&&bd.isConnected&&!over){const c=duel.cmd;
   if(c.moveN>duel.moveN){duel.moveN=c.moveN;if(legal(B,false).some(m=>m[0]==c.from&&m[1]==c.to))return[c.from,c.to];share()}
   if(Date.now()-Math.max(t0,duel.seen)>(duel.taken?90000:20000))return null;await wait(300)}return null}
 if(duel){const mine=duel;DUEL.listen(c=>{if(duel!==mine||c.id!=duel.id||over||!bd.isConnected)return;duel.cmd=c;duel.seen=Date.now();
   if(c.take&&!duel.taken)duel.taken=true;
   if(c.attackN>duel.atkN){duel.atkN=c.attackN;incoming(c.attackN)}});share();
  const gone=setInterval(()=>{if(bd.isConnected)return;clearInterval(gone);if(S.duel&&S.duel.id==mine.id)DUEL.send(Object.assign({},S.duel,{turn:'over'}))},1000)}
 async function reply(){thinking=true;msg(name+' is thinking...');await wait(450+rnd(400));if(!bd.isConnected)return;let M=legal(B,false);
 if(duel){if(!B.includes('k'))return end(true,'you got his king! you win');
   if(!M.length)return inCheck(B,false)?end(true,'CHECKMATE! you win'):end(false,'stalemate. nobody wins');
   duel.turn='b';share();msg(name+' is thinking...');
   const m=await theirMove();if(!bd.isConnected||over)return;
   if(m){doMove(m);duel.turn='w';if(!B.includes('K'))return end(false,'he took your king. you lose');
    if(!legal(B,true).length)return end(false,inCheck(B,true)?'checkmate. you lose':'stalemate. nobody wins');thinking=false;share();return msg(inCheck(B,true)?'check!':'your turn')}
   duel.turn='over';share();duel=null;M=legal(B,false)}
  if(lv==3&&!canParry()&&(!M.length||score(B)<0||inCheck(B,false)))return zap();
  /* cornered: three shots in a row before it counts */
  if(lv==3&&canParry()){if(!B.includes('k'))return end(true,'you got his king! you win');
   if(!M.length){await assault(3);if(!bd.isConnected)return;const kill=moves(B,false).find(m=>B[m[1]]=='K');if(kill){doMove(kill);return end(false,'checkmate. you lose')}M=legal(B,false)}}
  if(!M.length)return inCheck(B,false)?end(true,'CHECKMATE! you win'):end(false,'stalemate. nobody wins');
  doMove(best(B,lv));thinking=false;
  if(!legal(B,true).length)return end(false,inCheck(B,true)?'checkmate. you lose':'stalemate. nobody wins');msg(inCheck(B,true)?'check!':'your turn')}
 function tap(i){if(over||thinking)return;if(sel>=0&&legal(B,true).some(m=>m[0]==sel&&m[1]==i)){const m=[sel,i];sel=-1;paint();doMove(m);return reply()}
  sel=isW(B[i])&&i!=sel?i:-1;if(sel>=0)anim(pieces[sel],[{translate:'0 0'},{translate:'0 -8px'},{translate:'0 0'}],220);paint()}
 $('#rs',p).onclick=()=>match(lv)}
