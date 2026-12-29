"use strict";
var drill32="",manual32=null,cuts32=[],mobIds32=["stapler","clockbird","shredder"];
function selectMode32(on){
 drill32=on?"client":"";
 document.body.classList.toggle("drill32",on);
 $("brief32").textContent=on?"首领试炼 · 独立练习，主线存档保留":"选择武器";
 $("pick32").hidden=!on;
 $("pick32").value="client";
}
function setup32(){
 Object.assign(ENEMY_TYPES,newMonsters32);
 ENEMY_BEHAVIOR.push(["stapler","直扑","横移避开红线，击杀聚怪"],["clockbird","落钟","离开钟面，击杀清弹"],["shredder","扇射","躲开纸刃，击杀回敬六刃"]);
 $("brief32").insertAdjacentHTML("afterend",'<select hidden id="pick32" aria-label="选择首领"><option value="client">甲方 · 撕稿</option><option value="director">总监 · 封锁</option><option value="chairman">董事长 · 裁决</option></select>');
 $("pick32").onchange=e=>drill32=e.target.value;
 $("duel32").onclick=()=>{selectMode32(true);$("menu").classList.add("setup-open")};
 $("setupback").addEventListener("click",()=>selectMode32(false));
 $("continuebtn").addEventListener("click",()=>selectMode32(false),true);
 document.querySelectorAll("#formcards canvas").forEach(c=>{
 let old=ctx;try{ctx=c.getContext("2d");ctx.translate(150,75);ctx.scale(3.45,3.45);ctx.rotate(-.24);ctx.translate(-22,0);paintWeapon32(c.parentNode.dataset.weapon,0,true)}finally{ctx=old}
 });
 canvas.addEventListener("pointerdown",ev=>{
 if(state!=="playing")return;
 let b=canvas.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height;
 if(document.body.classList.contains("force-landscape"))[x,y]=[y,1-x];
 let hit=null,min=1e8;
 for(let e of enemies){let d=dist2(cam.x+(x-.5)*W/cam.zoom,cam.y+(y-.5)*H/cam.zoom,e.x,e.y-e.r*.6);if(e.hp>0&&d<(e.r+33)**2&&d<min){hit=e;min=d}}
 if(ev.button===2)manual32=null;else if(hit)manual32=hit;
 },true);
 canvas.oncontextmenu=e=>e.preventDefault();
 window.render_game_to_text=()=>JSON.stringify({state,room,difficulty,form:form.id,hero:[player.x,player.y,player.hp],aim:player.aimTarget?.type,foes:enemies.map(e=>[e.type,e.x,e.y,e.hp]),boss:bossRef?.bossVariant,axes:"x right y down"});
 window.advanceTime=ms=>{for(let i=0;i<ms&&state==="playing";i+=1000/60)update(1/60);draw(performance.now())}
}
function reach32(f){
 if(f.id==="orbit")return orbitRadius()+40;
 return Math.min(970,22+f.projR+f.projSpeed*f.projLife*S.flyMul*(1+.14*S.fly)*Math.pow(.8,lawN("mute"))*(f.id==="charge"?.9+.35*chargeFracNow():1));
}
function select32(range){
 let best=null,score=Infinity;
 if(manual32?.hp<=0)manual32=null;
 for(let e of enemies){
 if(e.hp<=0||e.phaseInvulnT>0)continue;
 let d=Math.hypot(e.x-player.x,e.y-player.y);
 if(d>range+e.r||!hasLineOfSight(player.x,player.y,e.x,e.y))continue;
 if(e===manual32)return e;
 let q=d;
 if(lockMode==="low")q=d*.18+900*e.hp/e.maxhp;
 if(lockMode==="smart"){
 q-=e.type==="boss"?1500:e.elite?260:e.type==="treasure"?180:e.type==="bomber"?150:0;
 if(e===player.aimTarget)q-=65;
 if(e.fuseT>0&&d<125)q-=1700;
 if(e.stampMarks===2)q-=160
 }
 if(q<score){score=q;best=e}
 }
 return best
}
function lead32(t){
 let u=form.id==="orbit"?0:Math.min(.45,Math.hypot(t.x-player.x,t.y-player.y)/Math.max(1,form.projSpeed*S.flyMul));
 let x=t.x+(t.movX32||0)*u,y=t.y+(t.movY32||0)*u;
 if(!hasLineOfSight(player.x,player.y,x,y))return angTo(player.x,player.y,t.x,t.y);
 return angTo(player.x,player.y,x,y)
}
function playSceneAnim(kind,title){
 let el=$("sceneanim");clearTimeout(sceneAnimTimer);el.className="";
 if(kind==="end"||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 void el.offsetWidth;el.textContent=title;el.className="reveal32";
 noiseSfx(.18,.06,"bandpass",2600,480);sceneAnimTimer=setTimeout(stopSceneAnim,980)
}
function stopSceneAnim(){$("sceneanim").className=""}
function tick32(dt){
 let b=bossRef;if(!b||b.hp<=0||theme.id!=="boss")return;
 let hard=difficulty==="doom",ph=b.bossPhase;
 let label=b.bossName31+"　·　"+(b.phaseInvulnT>0?"换卷中":b.chargeState===1?"冲锋":cuts32.length?"避开红线":["初审","复核","追责","终审"][ph]);
 let node=$("bossbar").firstElementChild;if(node.textContent!==label)node.textContent=label;
 if(b.phaseInvulnT>0)return;
 b.press32-=dt;
 if(b.press32<=0&&!b.chargeState&&!b.spiralLeft){
 b.press32=(hard?5.8:8)-ph*.5;
 let a=(b.cycle32++%4)*Math.PI/4+(b.bossVariant==="director"?Math.PI/4:0);
 let cross=hard||ph>=2||b.bossVariant==="chairman";
 for(let i=0;i<(cross?2:1);i++)cuts32.push({x:player.x,y:player.y,a:a+i*Math.PI/2,t:1.28,hit:false});
 tone(235,740,.36,"triangle",.05);
 }
 for(let w of cuts32){w.t-=dt;if(w.t>0||w.hit)continue;w.hit=true;
 let d=Math.abs((player.x-w.x)*Math.sin(w.a)-(player.y-w.y)*Math.cos(w.a));
 if(d<43)hurtPlayer(Math.round(b.dmg*.68),b.x,b.y,"裁纸线");
 else{energy=Math.min(weaponStats().manaMax,energy+10)}
 noiseSfx(.2,.13,"bandpass",4600,220);tone(132,42,.2,"sine",.15);trauma=Math.max(trauma,.17)
 }
 cuts32=cuts32.filter(w=>w.t>-.22)
}
function drawCuts32(now){
 if(state!=="playing")return;
 for(let w of cuts32){
 ctx.save();ctx.translate(w.x,w.y);ctx.rotate(w.a);
 ctx.fillStyle=w.hit?"#ffedbdcc":"rgba(152,20,10,.24)";ctx.fillRect(-2600,-43,5200,86);
 ctx.fillStyle=w.hit?"#371913":"#b51e10";
 for(let s of [-1,1])ctx.fillRect(-2600,42*s-2,5200,4);
 ctx.fillStyle=w.hit?"#aa1e17":"#ffe0a2";let h=w.hit?11:1+6*(1-w.t/1.28);ctx.fillRect(-2600,-h/2,5200,h);
 ctx.restore()
 }
 let b=bossRef;
 if(b?.hp>0&&b.chargeState===1){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.chargeVy,b.chargeVx));ctx.fillStyle="#b4212088";ctx.fillRect(0,-40,365,80);ctx.fillStyle="#ffdfa1";for(let x=50;x<370;x+=50)ctx.fillRect(x,-3,28,6);ctx.restore()}
 if(manual32?.hp>0){ctx.save();ctx.strokeStyle="#ffed93";ctx.lineWidth=4;ctx.beginPath();ctx.arc(manual32.x,manual32.y,manual32.r+9,0,Math.PI*2);ctx.stroke();ctx.restore()}
}
