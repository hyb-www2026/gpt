"use strict";
// 原台词仍由怪物和事件提供。批注只占一个固定位置，不跟随角色挡住瞄准线。
const lawJokes33={
 overtime:"加班费得你出。",speedlaw:"交警把手速也拦了。",crittax:"税务局拿爆炸抵扣。",doublepay:"工资翻倍，活也翻倍。",mute:"喷子怪也得闭麦。",firelaw:"疏散通道不许跑。",medicare:"先统筹怪的钱包。",flex:"弹性只往下班后弹。","996":"年轻就是资本，资本要扣费。",slack:"摸鱼得先考证。",team:"自愿参加，缺席扣薪。",bonus:"找甲方领，活着去。",remote:"家也算工位了。",union:"怪也组了工会。",weekly:"死得越多，周报越长。",flat:"砍掉领导，保留催命。",okr:"目标对齐，压力平摊。",flexclock:"挨打算外勤。",stock:"遗产也能入股。",diner:"夜宵送到工位。",tiaoxiu:"有效期到昨天。",betgold:"拿工资赌工资。",bloodpay:"血汗可抵工时。",layoff:"被裁的怪都回来了。",elimination:"专打领导，按级计酬。"
};
const weaponJokes33={ranged:"已读就是同意。",melee:"刀下不留编制。",orbit:"生是员工，死是工牌。",charge:"死前请取走原件。",stamp:"一式三份，含遗嘱。"};
const paperFloors33={lava:"#474042",entrance:"#575b52",ice:"#697c80",boss:"#4a4244",thunder:"#454859",poison:"#414f44",elite:"#554642",shop:"#6e5a46"};
const liveRings33=new Set(),foeFrames33=new Map();
let readable33,quipEnd33=0,quipPriority33=0,labelSeen33,quipAt33=new Map(),lastStep33="",lastReroll33=0;
function clearQuip33(){
 quipEnd33=0;quipPriority33=0;$("quip33").className="";$("tutorial").classList.remove("show");
}
function say33(speaker,line,prio=0,ms=2000){
 if(state!=="playing"||!line||simMode)return false;
 const t=performance.now(),q=$("quip33");
 if((t<quipEnd33+(prio?180:650)&&prio<=quipPriority33)||t-(quipAt33.get(line)??-1e5)<(prio>=2?3000:12500))return false;
 quipAt33.set(line,t);if(quipAt33.size>90)quipAt33.delete(quipAt33.keys().next().value);
 quipEnd33=t+ms;quipPriority33=prio;
 q.textContent=line;q.dataset.who=speaker;q.className="speak33";return true;
}
function talk33(e){
 if(e.voice33===e.speech||e.hp<=0||Math.abs(e.x-cam.x)*cam.zoom>W*.49||Math.abs(e.y-cam.y)*cam.zoom>H*.49)return;
 let boss=e.type==="boss",line=e.speech;
 if(!boss&&performance.now()<quipEnd33)return;
 if(say33(e.bossName31||ENEMY_TYPES[e.type].name,line,boss?(e.citePending?3:2):0,boss?2350:1730))e.voice33=line;
}
function setup33(){
 BOSS_LINES.push("上次说的最后一版，是上一版。","你先下班，电脑留下。","那个能不能做得更像我想的？");
 for(let [k,v] of Object.entries({meeting:"散会时间另开会讨论。",thief:"工资保密，我替你保管。",tank:"公司是家，工位是床。",ppt:"最后一页，共九十九页。",outsource:"你的命，包给我了。",splitter:"裁一个，招两个实习生。",bomber:"最后一次弹性下班。",reimburse:"丧葬费缺本人签字。",chaser:"签了离职再死。"}))ENEMY_TYPES[k].quips.push(v);
 $("more33").onclick=function(){this.setAttribute("aria-expanded",String($("menu").classList.toggle("advanced33")))};
 $("order33").onclick=()=>{if(state!=="playing")return;togglePause();if(state==="paused")$("flowOpen33")?.click()};
 $("hud").insertBefore($("wavetimer"),$("order33"));
 $("hud").insertBefore($("combo"),$("order33"));
 for(let id of ["mutebtn","bgmbtn"])document.querySelector(".pause-settings").append($(id));
 $("pausebtn").textContent="暂停";
 if(!document.getElementById("playAgain33")){
 const button=document.createElement("button");button.id="playAgain33";button.className="hbtn";button.textContent="小地图：关";
 button.onclick=()=>{document.body.classList.toggle("map33");button.textContent="小地图："+(document.body.classList.contains("map33")?"开":"关")};
 document.querySelector(".pause-settings").append(button);
 }
 
 $("restartbtn").hidden=true;
 $("params33").onclick=()=>{$("pausescreen").classList.toggle("params33");};
 $("more33").textContent="身份 · 每日挑战 · 契约";
 const old=window.render_game_to_text;
 window.render_game_to_text=()=>JSON.stringify({...JSON.parse(old()),timer:Math.ceil(waveTimeLeft),endless,energy,gold,shield,flow:S?chain33.snapshot():null,shots:[projectiles.length,eprojectiles.length],aimMode:lockMode,theme:theme?.id});
}
function beginView33(now){
 if(now>quipEnd33)$("quip33").className="";
 if(S&&state==="playing"){
  const f=chain33.snapshot(),btn=$("order33"),key=f.code+f.step+f.charge;
  if(key!==lastStep33){
   btn.firstElementChild.textContent=f.code.split("").map(x=>({P:"聚",B:"爆",C:"分"})[x]).join(" · ");
   btn.lastElementChild.style.transform="scaleX("+(f.step?1:f.charge/6)+")";
   btn.dataset.step=f.step||"0";lastStep33=key;
  }
 }
 labelSeen33=false;
 liveRings33.clear();
 for(let i=particles.length-1;i>=0&&liveRings33.size<(reduceFlash?2:5);i--){
  let p=particles[i];if(!p.ring||p.t<0||p.t>p.life*.9)continue;
  if(![...liveRings33].some(q=>dist2(p.x,p.y,q.x,q.y)<11000))liveRings33.add(p);
 }
 if(!projectiles.includes(readable33))readable33=projectiles.find(p=>p.kind==="text"&&dist2(player.x,player.y,p.x,p.y)>90**2);
}
function label33(x,y,text){
 if(labelSeen33||dist2(x,y,player.x,player.y)>360**2||dist2(x,y,player.x,player.y)<82**2)return false;
 labelSeen33=true;return true;
}
function paperChip33(x,y,a){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle="#f2e6bf";ctx.strokeStyle="#241d1a";ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(8,-5);ctx.lineTo(9,4);ctx.lineTo(-8,6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle="#98382c";ctx.fillRect(2,-3,4,5);ctx.restore();
}
function buff33(e,top){
 ctx.save();ctx.translate(e.x+e.r*.78,e.y-top+3);
 if(e.meetBuff){ctx.strokeStyle="#a9d7df";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-4,1);ctx.lineTo(0,-3);ctx.lineTo(4,1);ctx.stroke()}
 if(e.vuln){ctx.fillStyle="#fcad9b";ctx.beginPath();ctx.moveTo(-6,4);ctx.lineTo(-1,5);ctx.lineTo(-4,11);ctx.closePath();ctx.fill()}
 ctx.restore()
}
function danger33(p){
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
 const r=Math.max(6,p.r);ctx.fillStyle="#f74a32";ctx.strokeStyle="#ffeabd";ctx.lineWidth=1.9;
 ctx.beginPath();ctx.moveTo(-r*2.1,0);ctx.quadraticCurveTo(0,-r*1.7,r,0);ctx.quadraticCurveTo(0,r*1.7,-r*2.1,0);ctx.fill();ctx.stroke();
 ctx.restore();
}
function fuse33(e){
 ctx.save();ctx.translate(e.x,e.y);ctx.strokeStyle="#ff634a";ctx.lineWidth=4;
 ctx.beginPath();ctx.arc(0,0,32,-Math.PI/2,Math.PI*(1.5-2*e.fuseT));ctx.stroke();ctx.restore()
}
// Only cache unchanging silhouettes. The pose, wind-up, position, squash and shadow stay live.
function paintFoe33(e,now,k){
 if(enemies.length<16||!["chaser","mini","splitter","shooter","helmet","ppt","teambuild","reimburse","minutes","outsource","cooler"].includes(e.type))return foeInk33(e,now,k);
 let frame=Math.round(Math.sin(e.wob*2.2)*2)+2,key=e.type+frame+!!e.helmet;
 let c=foeFrames33.get(key);
 if(!c){
  c=document.createElement("canvas");c.width=192;c.height=220;let saved=ctx;
  try{ctx=c.getContext("2d");ctx.translate(96,147);ctx.scale(1.45,1.45);
   foeInk33({...e,wob:Math.asin((frame-2)/2)/2.2,id:11},frame*70,1);
  }finally{ctx=saved}
  foeFrames33.set(key,c);
 }
 ctx.drawImage(c,-96/1.45,-147/1.45,192/1.45,220/1.45)
}
function engrave33(){
 ctx.save();ctx.beginPath();ctx.rect(0,0,WORLD_W,WORLD_H);ctx.clip();
 ctx.lineWidth=1.35;
 for(let y=-2;y<14;y++){
  for(let x=-2;x<16;x++){
   let px=x*176+(y%2)*88,py=y*108,j=jit(x*17+y*19,13);
   ctx.fillStyle=j>0?"rgba(250,227,184,.019)":"rgba(16,20,28,.022)";
   ctx.fillRect(px,py,176,108);
   ctx.strokeStyle="rgba(24,19,23,.17)";
   ctx.beginPath();ctx.moveTo(px,py+108);ctx.lineTo(px+2*j,py);ctx.lineTo(px+176,py+2*j);ctx.stroke();
   ctx.strokeStyle="rgba(251,236,209,.071)";ctx.beginPath();ctx.moveTo(px+2,py+3);ctx.lineTo(px+140,py+3);ctx.stroke();
   for(let n=0;n<6;n++){ctx.beginPath();ctx.moveTo(px+5+n*5,py+5);ctx.lineTo(px+1,py+6+n*3);ctx.stroke()}
  }
 }
 ctx.translate(WORLD_W*.5,WORLD_H*.5);ctx.rotate(-.18);ctx.globalAlpha=.19;ctx.strokeStyle="#171514";
 for(let r of [185,177,132,128]){ctx.lineWidth=r===185?5:2;inkEllipsePath(0,0,r,r,8,1);ctx.stroke()}
 ctx.fillStyle="#151919";
 for(let i=0;i<48;i++){ctx.rotate(Math.PI/24);ctx.fillRect(-1,-171,2,i%4?7:18)}
 ctx.lineWidth=7;ctx.strokeRect(-72,-48,144,95);ctx.strokeRect(-27,-63,54,15);
 ctx.beginPath();ctx.moveTo(-72,-28);ctx.lineTo(-6,1);ctx.lineTo(72,-28);ctx.stroke();ctx.fillRect(-7,-12,14,21);
 ctx.restore();
}
function playSceneAnim(kind,title){
 stopSceneAnim();
 let el=$("sceneanim"),out=kind==="outro",end=kind==="end";
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 let head=end?(lastEndWon?"准予下班":"工伤待审"):out?"已归档":theme.name;
 el.replaceChildren();let seal=document.createElement("b"),name=document.createElement("span"),note=document.createElement("small");
 seal.textContent=end?"结":out?"讫":"阅";
 name.textContent=head;note.textContent=end?(lastEndWon?"请明早准时到岗。":"打卡记录显示你还活着。"):out?("本波裁撤 "+waveKills+" 位同事"):(waveEvent?.name||({entrance:"试用期从昨夜算起",lava:"高温补贴，来世发放",boss:"最终版，真的",ice:"工资已冻结",poison:"请勿吸入企业文化",thunder:"雷由实习生背",elite:"末位淘汰，按字面执行",shop:"工资原路退回"}[theme.id]||"自愿加班"));
 el.append(seal,name,note);void el.offsetWidth;el.className="receipt33 "+kind;
 noiseSfx(.19,.042,"bandpass",2350,530);tone(172,67,.12,"triangle",.047,.16);
 sceneAnimTimer=setTimeout(stopSceneAnim,1190);
}
function stopSceneAnim(){clearTimeout(sceneAnimTimer);$("sceneanim").className=""}


// 选卡保留梗和实战作用，公式、背包去向、价格拆在详情页。
function shortCard33(holder,btn,u,priceTag,combo,recommended){
 const full=btn.innerHTML, tag=document.createElement("button");
 const short=priceTag+'<div class="icon">'+u.icon+'</div><h3>'+u.name+'</h3>'+
 '<p class="main33">'+u.trans[form.id]+'</p>'+
 (u.kind==="cost"?'<p class="costline">'+u.cost+'</p>':u.kind==="quest"?'<p class="questline">'+u.quest.label+'</p>':combo?'<p class="resoline">共鸣 · '+combo.name+'</p>':u.kind==="module"?'<p class="priceline">'+modulePriceText(u)+'</p>':'')+
 (recommended?'<span class="pick33">荐</span>':'');
 btn.innerHTML=short;btn.title=u.desc;
 tag.className="details33";tag.type="button";tag.textContent="详情";
 tag.onclick=ev=>{
  ev.stopPropagation();
  const dlg=document.createElement("dialog");dlg.className="full33";dlg.setAttribute("aria-label",u.name);
  dlg.innerHTML='<article>'+full+'</article><button type="button">返回选卡</button>';
  dlg.querySelector("button").onclick=()=>dlg.close();
  dlg.addEventListener("close",()=>dlg.remove(),{once:true});document.body.append(dlg);dlg.showModal();
 };
 holder.append(tag)
}
window.addEventListener("keydown",ev=>{
 const d=document.querySelector("dialog.full33[open]");if(!d)return;
 ev.stopImmediatePropagation();
 if(ev.key==="Escape"){ev.preventDefault();d.close()}
},true);

// 旧档案柜和焚件炉按障碍物的实际占地绘制，柜脚压在阴影上。
const furniture33=new Map();
function filing33(r){
 const fire=theme.id==="lava",n=(Math.floor(r.x*7+r.y*13)%3+3)%3;
 const tag=theme.id+":"+n+":"+Math.round(r.w)+":"+Math.round(r.h);
 let tile=furniture33.get(tag);
 if(!tile){
  const w=r.w,h=r.h,c=document.createElement("canvas");
  c.width=(w+42)*2;c.height=(h+58)*2;
  const g=c.getContext("2d");g.scale(2,2);g.translate(20,43);
  g.lineCap="round";g.lineJoin="round";
  function line(points,fill,stroke="#211c18",width=2){
   g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
   if(fill){g.closePath();g.fillStyle=fill;g.fill()}
   if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function mark(s,clr,weight=1){line(s,null,clr,weight)}
  const left=w*.05,side=w*.79,right=w*.97;
  g.fillStyle="#130f0e57";g.beginPath();g.ellipse(w*.5,h-3,w*.6,10,.04,0,Math.PI*2);g.fill();
  line([left,2,w*.23,-11,right,-9,side,4],fire?"#795849":"#8d805f");
  line([side,3,right,-9,right-1,h-11,side,h],fire?"#352b26":"#333436");
  line([left,2,side,3,side,h,left-2,h-3],fire?"#59453e":"#585647");
  for(let i=0;i<10;i++){
   const y=8+i*(h-14)/10;mark([side+2,y,right-4,y-8],"#221f1b99",1.5)
  }
  if(fire){
   const x=side*.5,top=h*.31;
   line([x-11,-3,x-13,-23,x+10,-26,x+9,-3],"#362d2b");
   line([x-16,-20,x-16,-26,x+14,-29,x+14,-23],"#69564d");
   line([left+5,top,side-5,top+2,side-5,h-12,left+5,h-14],"#211918");
   const hot=g.createLinearGradient(0,top,0,h);hot.addColorStop(0,"#842c1b");hot.addColorStop(1,"#f2ae5f");
   for(let k=0;k<5;k++){
    let a=left+9+k*(side-left-18)/5;
    line([a,h-18,a-1,top+6+(k+n)%3*4,a+5,top+5,a+6,h-17],hot,null)
   }
   mark([left+4,top+3,side-5,top+4],"#b08b68",1.3);
   for(let i=0;i<4;i++)mark([left+6+i*5,6,left+2+i*5,top-5],"#291f1e",1);
  }else{
   let rows=h>76?3:2;
   for(let i=0;i<rows;i++){
    let t=6+(h-10)/rows*i,b=t+(h-10)/rows-3,m=(t+b)/2,open=i===n%rows;
    line([left+2,t,side-3,t+1,side-3,b,left+2,b-1],"#282823");
    if(open){
     for(let k=0;k<3;k++){
      let x=left+7+k*(side-left-18)/4;
      line([x-4,m,x-2,t-5+k*2,x+12,t-3,x+12,m],"#c4ae84","#322921",1.1)
     }
    }
    let offset=open?5:0;
    line([left+3-offset,t+offset,side-3-offset,t+1+offset,side-3-offset,b+offset,left+3-offset,b-1+offset],open?"#797158":"#66634f","#201e18",1.5);
    mark([left+4-offset,t+2+offset,side-6-offset,t+3+offset],"#ac9568");
    let x=(left+side)/2-offset;
    line([x-8,m-4+offset,x+8,m-4+offset,x+8,m+1+offset,x-8,m+1+offset],"#ceb586","#342d24",1.4);
    mark([x-5,m+4+offset,x+5,m+4+offset],"#312a24",2)
   }
   if(n!==1){
    for(let i=0;i<3+n;i++){
     let x=w*.23+i*1.4,t=-3-i*4;
     line([x-6,t,x+4,t-8,x+w*.36,t-6,x+w*.29,t+2],i%2?"#a89776":"#ccba97","#2c261f",1.5)
    }
    mark([w*.38,-6,w*.5,-15-n*4],"#8e3827",2.6)
   }
  }
  if(furniture33.size>56)furniture33.clear();
  furniture33.set(tag,tile=c)
 }
 ctx.drawImage(tile,r.x-20,r.y-43,tile.width/2,tile.height/2)
}

function routeCard33(btn,o,t){
 const stories={shop:"只收现金，不收梦想。",lava:"补贴到账前请勿融化。",ice:"冻结工资，附赠冰面。",poison:"企业文化，少吸两口。",elite:"竞聘者请自备遗照。",thunder:"你负责背雷，怪负责挨。",entrance:"新员工一律按耗材领用。"};
 const trade=o.kind==="risk"?"预付 "+o.bonus+" 金币 · 强敌":o.kind==="event"?(o.event==="treasure"?"宝箱怪必出":"金币雨 · 双倍掉落"):o.themeId==="shop"?"无怪 · 治疗和补给":"借机关杀怪";
 const shapes={
  lava:'<path fill="#a83e28" d="M47 67Q22 48 45 29L44 42Q57 31 56 5Q75 22 68 42L78 28Q95 57 68 68Z"/><path fill="#f1b94a" d="M54 66Q39 52 58 40L57 50L67 38Q78 57 63 66Z"/>',
  ice:'<path fill="#9db8b4" d="M25 60L21 32L45 44L51 15L70 4L81 30L76 49L100 26L92 59L63 70Z"/><path fill="#ecf1d9" d="M51 15L61 26L70 4L81 30L61 26L56 63ZM22 34L42 53L48 66Z"/>',
  thunder:'<path fill="#d7a443" d="M64 4L32 44L55 42L46 75L88 27L66 30L78 3Z"/><path d="M35 15L44 22M85 54L97 62M93 45L104 47M19 26L28 29"/>',
  poison:'<path fill="#48624c" d="M53 8L72 9L69 28Q104 63 76 68L45 67Q17 65 53 27Z"/><path fill="#c3c787" d="M40 48Q50 40 66 47L81 45L79 60L43 61Z"/><path fill="#a67145" d="M48 4H76V16H48Z"/><path d="M56 54L69 38M55 37L68 55"/>',
  shop:'<path fill="#9e7446" d="M21 25H99L92 68H26Z"/><path fill="#983825" d="M16 31L31 9L89 11L104 34Q93 45 84 34Q70 42 60 34Q48 42 36 33Q24 42 16 31Z"/><path fill="#eed99e" d="M33 34L44 10H55L50 35ZM68 11H77L88 33L74 36Z"/><path d="M49 68V47H68V68"/>',
  elite:'<path fill="#ad3525" d="M15 17L43 33L61 4L77 35L104 19L91 62L29 60Z"/><path fill="#dfb856" d="M28 54L91 53L90 67L30 68ZM59 25L69 38L60 48L50 36Z"/>'
 };
 btn.title=t.feature+" "+o.trade+" "+t.mech;
 btn.innerHTML='<span class="tag">'+o.label+'</span><svg viewBox="0 0 120 80" aria-hidden="true" class="routeArt33" fill="none" stroke="#32251e" stroke-width="3" stroke-linejoin="round"><ellipse cx="60" cy="68" rx="46" ry="6" fill="#3e2a1b33" stroke="none"/>'+(shapes[t.id]||shapes.elite)+'</svg><h3>'+t.name+'</h3><p class="aside33">'+(stories[t.id]||"明天起不用再来了。")+'</p><p class="reward">'+trade+'</p><p class="costline">'+t.risk+'</p>';
}
function summary33(won,reason){
 const panel=$("endscreen");
 panel.classList.remove("report33");
 $("endsub").textContent=drill32?"试炼单独结算，主线进度保留。":won?"五彩斑斓的黑，今晚不用改了。":reason==="timeout"?"甲方准点下班了。你没有。":(lastHitSource||theme.name)+" · 工伤认定需要本人到场。";
 $("enddiff").textContent=[diffCfg().name,roleCfg().name,form.name,runSeedStr].filter(Boolean).join("　·　");
 $("endbuildname").textContent="最高连杀 ×"+highlights.maxStreak+"　·　"+chain33.snapshot().code.split("").map(k=>({P:"并案",B:"作废",C:"抄送"})[k]).join(" → ");
 if(!$("receiptBtn33")){
  const b=document.createElement("button");b.id="receiptBtn33";b.className="bigbtn ghost";
  b.onclick=()=>{b.textContent=panel.classList.toggle("report33")?"收起":"本局明细";$("endscroll").scrollTop=0};
  $("copybtn").before(b);
 }
 $("receiptBtn33").textContent="本局明细";
}
