/* accounts, saves and admin settings. Stored on this device for now; this is the only file Firebase needs to replace. */
const RULES={rub:1,rubCap:10,poopPay:[2,4,6],taps:[15,22,30],poopMin:1,poopMax:4,daily:10,hungerH:48,sadH:100,awakeH:12,sleepMin:5,mult:1,
 odds:{},ads:1,adchance:40,adfine:50,adwins:8,adlist:[1,1,1,1,1],cads:[],log:[],xmas:1,coldH:8,xpay:[3,6,12,25],xdepth:[0,1,2,3],xrandom:[75,35,10,0],parry:0,parryMs:600,live:0,levyDepth:0,levyRandom:85,pay:[5,10,20,999999],depth:[0,1,3,3],random:[75,0,0,0],cupPay:2,cupStart:3,cupMax:8,cupMs:480,
 on:{shop:1,bag:1,games:1,cups:1,chess:1,daily:1,poop:1,hunger:1,energy:1},
 lines:{heya:'heya!',adopt:'Do you wanna unlawfully adopt a kid?',great:'Great! here you go',
  shop:'welcome to my shop! buy something or leave.',buy:'nice choice!\nthank you, come again.\nthat one is slightly used.',broke:'no coins, no stuff.\nyou are broke my friend.\ncome back richer.',idle:'hi\nare you watching me?\ni did nothing\ndraw me cooler\nseason 10 when?'}};
let DB={accounts:{},items:{},dudes:{},rules:{},msg:null};
try{Object.assign(DB,JSON.parse(localStorage.ramd_db||'{}'))}catch(e){}
const copy=o=>JSON.parse(JSON.stringify(o));
const R=(()=>{const r=copy(RULES),s=DB.rules||{};for(const k in s)r[k]=(k=='on'||k=='lines'||k=='odds')?Object.assign(r[k],s[k]):s[k];return r})();
const saveRules=()=>{DB.rules=copy(R);persist()};
const fresh=()=>({user:'',coins:0,dudes:[],cur:0,bag:{},poop:[],daily:'',days:0,rubs:0,cup:1,cookies:0,tree:false,gifts:[],santaSeen:0,adSeen:0,xseen:false,robot:false,vm:.5,vs:.8,seen:0,grave:null,kill:false});
let S=fresh();
function persist(){try{localStorage.ramd_db=JSON.stringify(DB);return true}catch(e){typeof toast=='function'&&toast('storage is full! remove some uploads',3000);return false}}
function save(){const a=DB.accounts[S.user];if(a){a.save=S}persist()}
const me=()=>DB.accounts[S.user];
const saveOf=n=>n==S.user?S:DB.accounts[n].save;
async function hash(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return 'x'+h}}
function enter(n){const a=DB.accounts[n];S=Object.assign(fresh(),a.save,{user:n});a.save=S;a.last=Date.now();try{localStorage.ramd_me=n}catch(e){}persist()}
async function signup(n,pw){if(!n||!pw)return'type a name and a password';if(/^__/.test(n)||Object.keys(DB.accounts).some(k=>k.toLowerCase()==n.toLowerCase()))return'that name is taken';
 const first=!Object.keys(DB.accounts).length;let old={};if(first)try{old=JSON.parse(localStorage.ramd||'{}')}catch(e){}
 DB.accounts[n]={pw:await hash(n.toLowerCase()+':'+pw),admin:first,banned:false,last:Date.now(),save:Object.assign(fresh(),old,{user:n})};enter(n);return''}
async function logon(n,pw){const k=Object.keys(DB.accounts).find(k=>k.toLowerCase()==n.toLowerCase());if(!k)return'no such account. signup first';const a=DB.accounts[k];
 if(a.pw!=await hash(k.toLowerCase()+':'+pw))return'wrong password';if(a.banned)return'you are BANNED';enter(k);return''}
function logout(){save();S=fresh();try{delete localStorage.ramd_me}catch(e){}}
const earn=v=>Math.round(v*(R.mult||1));
function broadcast(t){DB.msg={id:Date.now(),text:t};persist()}
