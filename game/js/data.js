'use strict';
const canvas=document.querySelector("canvas"),ctx=canvas.getContext('2d'),C=ctx,TAU=Math.PI*2;
let state='menu',clock=0,sceneTime=0,player,form,enemies=[],projectiles=[],eprojectiles=[],items=[],zones=[],fx=[],walls=[],bounds,arena,room,stage=0,seed=0,rng=1,kills=0,credits=0,law='',route=[],mods=[],options=[],cam={x:0,y:0},shake=0,stopTime=0,stopCool=0,toast='',toastT=0,wind=0,entered=0,door=0,boss=null,spawn=0,spawns=[],menuGun=0,aimLock=null,pauseFrom='',wipe,ending='',exitCard='',queued=null,tweaks=0,used=false,won=false;
let S={flow33:'PBC',dmgMul:1},meleeStep=0,lastMeleeStep=0,orbitRScale=1,orbitAngle=0,charging=false,snipeCharge=0,charge=0,subForm=null,roleId='intern',reduceFlash=true,perfScale=1,muted=false;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),clamp01=x=>clamp(x,0,1),easeOutCubic=x=>1-(1-clamp01(x))**3,easeOutBack=(x,k=1.6)=>1+(k+1)*(clamp01(x)-1)**3+k*(clamp01(x)-1)**2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),xy=(p,a,n)=>({x:p.x+Math.cos(a)*n,y:p.y+Math.sin(a)*n}),rand=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
const guns=[
 ['melee','裁员大刀','三连斩 · 迎弹斩回','贴身第三刀破势，远端刀气衰减'],
 ['charge','试卷重炮','按住蓄力 · 松手轰炸','满蓄力震碎弹幕，贴墙会提前爆破'],
 ['orbit','走读证','按住放圈 · 松手收网','外圈切割，收回时牵引并割碎敌弹'],
 ['ranged','已读狙击','按住瞄准 · 松手贯穿','穿过书堆间的空隙，一枪命中整列'],
 ['stamp','骑缝章','近身盖章 · 三印清算','第三击引爆印记，震开周围敌弹']
].map(([id,name,verb,hint])=>({id,name,verb,hint,dmg:30}));
const lessons={
 study:['放榜前夜','高三 · 隔着一条河，左岸是志愿，右岸是合同','按住 Tab 选折口，攻击穿折，空格穿行','铃响，全班自动排队'],
 canteen:['二号食堂','本科 · 阿姨的手很稳','最后一份鸡腿被保研了','推餐车撞翻沿途的敌人'],
 print:['文印室','本科 · 双面打印也算两份','查重率 100%，包括你本人','卡纸机向两侧喷出碎纸'],
 exam:['年级大会','处分 · 从严从快','把校服拉链拉到下巴。','主任撞墙后露出破绽'],
 shop:['校内小卖部','课间 · 校园卡余额不足','本店谢绝赊账，支持助学贷款',''],
 fair:['秋招现场','校招 · 本科要求五年经验','附加题，拒绝无薪实习','击倒考勤机，解除封路'],
 board:['股东大会','终试 · 无量教育集团','欢迎成为公司固定资产。','红印落地前，离开合同范围']};
const electives={
 split:['一式三份','刀气分叉，重炮散射，环刃分身，狙击扇射，印章左右覆盖'],
 shadow:['代签','闪避在原地留下分身，下次出手时模仿你攻击'],
 echo:['复读一年','每次出手延迟重演一次，威力减半'],
 guard:['优秀班干','贴身闪过攻击时反射周围纸弹'],
 fuse:['错题集','敌人死亡时把错题炸给附近同学，可连锁'],
 slide:['带薪滑行','闪避路径化为刀痕，割伤沿线敌人'],
 plant:['留堂','出手时在目标脚下埋延时印，诱敌回踩'],
 debt:['助学贷款','获得一次复活机会，每次复活扣掉半数金币']};
const has=k=>mods.includes(k),chargeFracNow=()=>clamp01(charge/.76),weaponBuildFx=()=>({gold:has('echo'),volt:has('split')}),drawWeaponFx=()=>{};
function note(s,t=1.65){toast=s;toastT=t}
function save(key,x){try{localStorage.setItem('admission.'+key,JSON.stringify(x))}catch{}}
function read(key,fallback=null){try{return JSON.parse(localStorage.getItem('admission.'+key))??fallback}catch{return fallback}}
const keys=new Set(),mouse={x:0,y:0,down:false,active:false},stick={x:0,y:0,id:null},finger=new Set();
const attacking=()=>keys.has('KeyJ')||mouse.down||finger.size>0;
function effect(kind,p,life,extra={}){if(fx.length>=125)fx.shift();fx.push({kind,x:p.x,y:p.y,t:life,life,...extra})}
function feedback(size,x,y,color,opt){impact({x,y},true)}
function impact(p,heavy=false){effect('hit',p,heavy?.25:.15,{heavy,a:Math.random()*6});if(!stopCool){stopTime=heavy?.044:.017;stopCool=.11;shake=heavy?6:2;sfx(heavy?'crack':'hit')}}
