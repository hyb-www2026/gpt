/* 业务流程。主副武器共用一条命中计量。每次出手单独锁定顺序，换章不影响在途流程。 */
var chain33 = (function () {
  "use strict";
  const seals = {
    P: ["聚", "并案", "#145b55", "牵引附近小怪"],
    B: ["爆", "作废", "#9b2f21", "怪越密炸越狠"],
    C: ["分", "抄送", "#57402e", "分发到三个点"]
  };
  const tips = {
    PBC: "聚成一团炸开，再把余爆抄给远处的怪。",
    PCB: "聚怪后分三处爆破，重叠处会连吃多次。",
    BPC: "先炸退围攻者，再分三处把它们拉住。",
    BCP: "先炸中心，再把外围的怪各自吸成一团。",
    CPB: "兵分三路，各自聚怪，再同时引爆。",
    CBP: "先分散轰炸，再把幸存者拉回三个爆心。"
  };
  const goal = 6, tau = Math.PI * 2;
  let charge = 0, gate = 0, active = null, preview = null;
  const order = () => typeof S.flow33==="string" && Object.prototype.hasOwnProperty.call(tips, S.flow33) ? S.flow33 : "PBC";
  const reset = () => { charge = gate = 0; active = null; };
  function hit(enemy, dmg) {
    if (state !== "playing" || active || gate > 0 || enemy.phaseInvulnT > 0 || !(dmg > 0)) return;
    gate = .075;
    charge += form.id === "charge" && dmg >= form.dmg * S.dmgMul * 1.6 ? 2 : 1;
    if (charge < goal) return;
    charge = 0;
    const power = Math.min(1.25 * form.dmg * S.dmgMul, Math.max(14, dmg));
    active = sequence(enemy, power, order());
  }
  function sequence(center, power, code, dummies) {
    return { points:[{x:center.x, y:center.y}], code, power, dummies, next:0, age:0, step:0, fx:[], pull:[] };
  }
  function range(a,b) { return Math.hypot(a.x-b.x,a.y-b.y); }
  function valid(e) { return e.hp > 0 && !(e.phaseInvulnT > 0) && !(e.spawnT > .2); }
  function visible(seq,a,b) { return !!seq.dummies || hasLineOfSight(a.x,a.y,b.x,b.y); }
  function split(seq, pool) {
    const root = seq.points[0], destinations = [root];
    for (let i=1; i<3; ++i) {
      // 分散的敌群优先，多余印记才落在中心两翼。
      let best = null, spread = 26;
      for (const e of pool) {
        const d = Math.min(...destinations.map(p=>range(e,p)));
        if (d > spread && range(root,e) <= 340 && visible(seq,root,e)) {
          spread = d; best = e;
        }
      }
      const fallback = {x:root.x+(i===1?-49:49),y:root.y+12};
      const target = best || (visible(seq,root,fallback) ? fallback : root);
      destinations.push({x:target.x,y:target.y});
      seq.fx.push({kind:"C", from:root, p:destinations[i], t:0, duration:.27});
    }
    seq.points = destinations;
  }
  function imprint(seq, op, pool, echo) {
    const multi = seq.points.length > 1, used = new Set();
    const r = op==="P" ? (multi ? 139 : 216) : (multi ? 81 : 118);
    const amounts = new Map();
    for(const p of seq.points) {
      seq.fx.push({p,kind:op,t:0,r,duration:op==="P" ? .31 : .39});
      const victims = pool.filter(e=>range(e,p)<r+e.r && visible(seq,p,e));
      for (const e of victims) {
        if(op==="P") {
          if(e.type==="boss" || used.has(e)) continue;
          used.add(e);
          const goal = seq.points.reduce((a,b)=>range(a,e)<=range(b,e)||!visible(seq,b,e)?a:b,p);
          seq.pull.push({e,goal,t:.26});
        } else {
          const bonus = 1+Math.min(4,victims.length-1)*.14;
          const scale = echo ? .21 : multi ? .57 : 1.16;
          amounts.set(e,(amounts.get(e)||0) + seq.power*bonus*scale);
        }
      }
    }
    for (const [e,n] of amounts) {
      const p = seq.points.reduce((a,b)=>range(a,e)<=range(b,e)?a:b);
      const angle = Math.atan2(e.y-p.y,e.x-p.x);
      if(seq.dummies) { e.flash=.2; e.vx=Math.cos(angle)*260; e.vy=Math.sin(angle)*260; }
      else if (valid(e)) damageEnemy(e,Math.min(n,seq.power*1.95),{
        quiet:true, noLeech:true, noElemBurst:true, kx:340*Math.cos(angle), ky:340*Math.sin(angle)
      });
    }
    if (!seq.dummies) {
      if(op==="P") {tone(149,525,.19,"triangle",.05);noiseSfx(.17,.042,"bandpass",480,2500);}
      else {
        tone(123,43,.215,"sine",echo ? .05 : .12);
        noiseSfx(.12,.07,"lowpass",1900,350);
        if(amounts.size && !echo) feedback("medium",seq.points[0].x,seq.points[0].y,"#e79841",{parts:6,flash:0,stop:.032,trauma:.10});
      }
    }
  }
  function run(seq,dt) {
    seq.age+=dt;
    if(seq.step < 4 && seq.age>=seq.next) {
      const op=seq.step===3 && seq.code[2]==="C" ? seq.code[1] : seq.code[seq.step];
      const pool=(seq.dummies || enemies).filter(valid);
      if(op==="C") {
        split(seq,pool);
        if(!seq.dummies) { tone(623,402,.09,"triangle",.04);tone(846,430,.08,"triangle",.028,.055); }
      } else if(op) imprint(seq,op,pool,seq.step===3);
      seq.step++;
      seq.next+=seq.dummies ? .53 : .29;
    }
    for(const v of seq.pull) {
      v.t-=dt;
      const e=v.e;
      if(!valid(e)||!visible(seq,v.goal,e)) continue;
      const k=Math.min(12,850/Math.max(1,range(e,v.goal)));
      // 只施加速度，沿用主游戏墙体碰撞和受击抗性。
      e.vx=(v.goal.x-e.x)*k; e.vy=(v.goal.y-e.y)*k;
    }
    seq.pull=seq.pull.filter(v=>v.t>0);
    for(const f of seq.fx) f.t+=dt;
    seq.fx=seq.fx.filter(f=>f.t<f.duration);
    if(seq.dummies) for(const e of seq.dummies) {
      e.x+=e.vx*dt; e.y+=e.vy*dt;
      e.vx*=Math.pow(.002,dt); e.vy*=Math.pow(.002,dt);
      e.flash-=dt;
    }
    return seq.step<4 || seq.pull.length || seq.fx.length;
  }
  function tick(dt) {
    gate=Math.max(0,gate-dt);
    if(active && !run(active,dt)) {active=null; gate=.28;}
  }
  function render(c,seq) {
    c.save();
    for(const f of seq.fx) {
      const t=f.t/f.duration;
      c.save();
      c.translate(f.p.x,f.p.y);
      c.globalAlpha=Math.min(1,(1-t)*2);
      c.lineWidth=4; c.lineJoin="round";
      if(f.kind==="C") {
        const x=f.from.x-f.p.x, y=f.from.y-f.p.y;
        c.strokeStyle="#175650";c.beginPath();c.moveTo(x,y);c.lineTo(x*(1-t),y*(1-t));c.stroke();
        c.translate(x*(1-t),y*(1-t));c.rotate(t*5);
        c.fillStyle="#fff2c7";c.fillRect(-9,-13,18,26);c.strokeRect(-9,-13,18,26);
        c.fillStyle="#c53820";c.fillRect(-4,-7,8,8);
      } else if(f.kind==="P") {
        c.rotate(2*t);
        for(let i=0;i<5;i++) {
          c.rotate(tau/5); c.fillStyle="#116b60";
          const r=(1-t*.89)*f.r;
          c.beginPath(); c.moveTo(r,0); c.quadraticCurveTo(r*.61,r*.58,9,7); c.quadraticCurveTo(r*.7,r*.36,r,0); c.fill();
          c.strokeStyle="#fce5aa";c.lineWidth=1.5;c.stroke();
        }
      } else {
        const r=f.r*(1-(1-t)**4);
        c.strokeStyle="#832817"; c.lineWidth=8*(1-t);
        c.beginPath(); c.arc(0,0,r,0,tau); c.stroke();
        c.strokeStyle="#ffce62"; c.lineWidth=3*(1-t);c.stroke();
        c.rotate(-.24);c.scale(.8+.35*t,.8+.35*t);
        c.fillStyle="#a4291e"; c.fillRect(-21,-21,42,42);
        c.strokeStyle="#fee6ad"; c.lineWidth=2;c.strokeRect(-18,-18,36,36);
        c.fillStyle="#fff0bc"; c.font='bold 26px "Ma Shan Zheng",serif';
        c.textAlign="center";c.textBaseline="middle"; c.fillText("废",0,1);
      }
      c.restore();
    }
    c.restore();
  }
  function draw() {
    if(state!=="playing") return;
    if(active) render(ctx,active);
    if(!active && !charge) return;
    ctx.save(); ctx.translate(player.x,player.y+30);
    for(let i=0; i<goal; i++) {
      ctx.fillStyle=active ? "#ffbd54" : i<charge ? "#8be5ce" : "#6d5340";
      ctx.strokeStyle="#291c14";ctx.lineWidth=1.7;
      ctx.beginPath(); ctx.arc(i*8-20,0,3.4,0,tau);ctx.fill();ctx.stroke();
    }
    ctx.restore();
  }
  function mount() {
    const parent=document.getElementById("stage"), resume=document.getElementById("resumebtn");
    if(!parent || !resume || document.getElementById("flowOpen33")) return;
    const style=document.createElement("style");
    style.textContent=`
      #pausescreen #flowOpen33{background:#184d45;color:#ffedba;border:2px solid #ebc68b;min-height:38px}
      #flow33{position:absolute;inset:0;z-index:2000;background:#0d100ffc;display:grid;place-items:center;overflow:auto;touch-action:pan-y;padding:6px}
      #flow33[hidden]{display:none!important}
      #flow33 section{position:relative;width:min(580px,98%);text-align:center;background:linear-gradient(112deg,#efd69c,#fff0ca 48%,#dab77c);color:#30221b;
        padding:18px 24px 20px;clip-path:polygon(.4% 1%,35% 1.5%,60% .4%,98.7% 1%,99.6% 72%,98.4% 99%,64% 98.6%,18% 99.5%,1% 98%,.9% 57%);font:600 15px/1.4 "Microsoft YaHei",sans-serif}
      #flow33 header{display:flex;align-items:center;justify-content:space-between;font-size:14px;gap:10px}
      #flow33 strong{font:34px/1.15 "Ma Shan Zheng",serif}
      #flow33 canvas{width:100%;height:auto;position:static;display:block;max-height:145px;background:#20322e;margin:10px auto;object-fit:contain;border:2px solid #231b14}
      #flow33 nav{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      #flow33 button{touch-action:manipulation;cursor:pointer;padding:7px 4px;background:#f9e7bd;color:#271b15;border:2px solid #291b13;
        border-radius:3px 5px 2px 6px;box-shadow:2px 2px #291b13;font:600 15px/1.15 "Microsoft YaHei",sans-serif}
      #flow33 button:focus-visible{outline:3px solid #008377;outline-offset:2px}
      #flow33 nav i{font:24px/1.1 "Ma Shan Zheng",serif;display:inline-block;padding:3px 6px;transform:rotate(-5deg);color:#fff4ce;margin-right:7px}
      #flow33 small{display:block;margin:5px 0 0;font-size:13px}
      #flow33 button.flowBeat{box-shadow:inset 0 -5px #b54926,2px 2px #291b13}
      #flow33 button[aria-pressed=true]{background:#1b4844;color:#ffefbc;transform:translateY(-3px)}
      #flow33 output{display:block;color:#812916;margin:9px 0}
      #flow33 footer{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}
      #flow33 #flowDone33{min-height:39px;padding:7px 20px;background:#8f281a;color:#ffefc9}
      body.compact-landscape #flow33 section{padding:10px 14px;font-size:13px}
      body.compact-landscape #flow33 canvas{max-height:clamp(64px,22vh,106px);margin:4px auto}
      body.compact-landscape #flow33 strong{font-size:25px}
      body.compact-landscape #flow33 output{margin:5px 0}
      body.compact-landscape #flow33 nav button{padding:4px}
    `;
    document.head.appendChild(style);
    const open=document.createElement("button");
    open.type="button"; open.className="bigbtn"; open.id="flowOpen33";open.textContent="业务流程";
    resume.after(open);
    const panel=document.createElement("div"); panel.id="flow33"; panel.hidden=true;
    panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-label","业务流程");
    panel.innerHTML=`<section><header><strong>业务流程</strong><span>攒满六格，自动盖章</span></header>
      <canvas width="920" height="250" aria-label="印章顺序试演"></canvas>
      <nav>${[1,2,3].map(i=>'<button type="button"></button>').join("")}</nav>
      <output aria-live="polite"></output><footer><span>点两枚换位 · 抄送放末尾会重复前招</span><button type="button" id="flowDone33">完成</button></footer></section>`;
    parent.appendChild(panel);
    const row=Array.from(panel.querySelectorAll("nav button")), close=panel.querySelector("footer button");
    const c=panel.querySelector("canvas").getContext("2d");
    let first=-1, raf=0, last=0, activeIndex=-1;
    function paint() {
      const code=order();
      row.forEach((button,i)=>{
        const [mark,name,color,help]=seals[code[i]];
        button.innerHTML='<i style="background:'+color+'">'+mark+'</i>'+name+'<small>'+help+'</small>';
        button.setAttribute("aria-pressed",String(first===i));
      });
      panel.querySelector("output").textContent=first>=0?"再点一枚交换位置":tips[code];
    }
    function restart() {
      const dummies=[[-280,-20],[-173,42],[-94,-52],[6,14],[65,-12],[156,40],[269,-49]].map(([x,y])=>({x,y,vx:0,vy:0,hp:99,flash:0,r:13}));
      preview=sequence({x:0,y:0},20,order(),dummies);preview.next=.2;
    }
    function hide() {
      panel.hidden=true;cancelAnimationFrame(raf);preview=null;
      if(state==="paused") open.focus({preventScroll:true});
    }
    function play(now) {
      if(state!=="paused" || panel.hidden || !document.getElementById("pausescreen").classList.contains("open")) {hide();return;}
      const dt=Math.min(.044,(now-last)*.001);last=now;
      if(preview.age>2.7) restart();
      run(preview,dt);
      const beat=preview.age>=preview.next-.14 ? -1 : preview.step===4 && preview.code[2]==="C" ? 1 : preview.step===4 ? -1 : preview.step-1;
      if(beat!==activeIndex){activeIndex=beat;row.forEach((b,i)=>b.classList.toggle("flowBeat",i===beat));}
      c.clearRect(0,0,920,250);c.save();c.translate(460,125);c.scale(1.08,1.08);
      for(const e of preview.dummies) {
        c.save();c.translate(e.x,e.y);
        c.fillStyle=e.flash>0?"#ffa347":"#f2d399";c.strokeStyle="#14110d";c.lineWidth=4;
        c.beginPath();c.moveTo(-14,16);c.lineTo(-17,-15);c.lineTo(14,-19);c.lineTo(16,15);c.closePath();c.fill();c.stroke();
        c.fillStyle="#221413";c.fillRect(-10,-6,7,8);c.fillRect(3,-6,7,8);
        c.restore();
      }
      render(c,preview);c.restore();
      raf=requestAnimationFrame(play);
    }
    open.onclick=()=>{if(state!=="paused")return;first=-1;paint();restart();panel.hidden=false;row[0].focus({preventScroll:true});last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(play);};
    row.forEach((b,i)=>b.onclick=()=>{
      if(first<0) first=i;
      else {
        const a=order().split("");
        [a[i],a[first]]=[a[first],a[i]];
        S.flow33=a.join(""); first=-1;
        saveGame("playing");restart();
      }
      paint();tone(240,85,.09,"triangle",.046);
    });
    close.onclick=hide;
    window.addEventListener("keydown",ev=>{
      if(panel.hidden) return;
      ev.stopPropagation();
      if(ev.key==="Tab") {
        ev.preventDefault();
        const controls=row.concat(close), i=controls.indexOf(document.activeElement);
        controls[(i+(ev.shiftKey?3:1))%4].focus();
      }
      if(ev.key==="Escape"||ev.key.toLowerCase()==="p") {ev.preventDefault();hide();}
    },true);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);
  else mount();
  return {hit,reset,tick,draw,snapshot:()=>({code:order(),charge,step:active?.step||0})};
})();
