/* v33 · 档案室兵器谱。握把在原点，实战和选武器共用同一套笔触。 */
var penPaths32 = Object.create(null);
function crowded32() {
  return enemies.length>32 || projectiles.length+eprojectiles.length>45 || perfScale<.68;
}
function strokeTime32() {
  return player.swingT>0 ? Math.max(0,player.swingDur-player.swingT) : 1;
}
/* 全部按战斗时钟采样，松手打炮时也有后坐。仅作用于握把，不改变准线和镜头。 */
function armKick32(id) {
  var t=strokeTime32();
  if(id==="orbit") return 7*(1-orbitRScale)+Math.sin(orbitAngle)*1.6;
  if(id==="melee") {
    if(t<.05) return 5*t/.05;
    if(t<.102) return 5-13*easeOutCubic((t-.05)/.052);
    return -8*(1-easeOutBack((t-.102)/.15,1.5));
  }
  if(id==="stamp"){
    if(t<.036) return -9*easeOutCubic(t/.036);
    return -9*(1-easeOutBack((t-.036)/.19,2.1));
  }
  if(id==="charge" && charging)return chargeFracNow()*4;
  var dist=id==="charge"?13:8, decay=id==="charge"?.31:.185;
  return dist*(t<.025?.45+.55*t/.025:1-easeOutBack((t-.025)/decay,1.2));
}
/* 每发最多一枚尖尾，走实际轨迹，弹跳和寻敌转弯也不会穿墙。 */
function shortTrail32(p) {
  if (!p.trail || p.trail.length<2 || p.kind==="text" || p.kind==="melee") return;
  var crowded=crowded32(), count=p.trail.length, heavy=p.kind==="charge";
  if(crowded && !heavy && projectiles.length>38)return;
  var max=crowded?19:heavy?47:34, width=(heavy?4:2.35)*(crowded?.64:1);
  var x=p.x,y=p.y,n=count-2;
  ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
  ctx.strokeStyle=p.elem&&ELEM_INFO[p.elem]?ELEM_INFO[p.elem].color:heavy?"#e5a443":"#ffe4a0";
  for(;n>=0 && n>=count-(crowded?3:5) && max>1;n--){
    var v=p.trail[n],dx=v.x-x,dy=v.y-y,d=Math.sqrt(dx*dx+dy*dy);
    if(d<.1)continue;
    var cut=Math.min(1,max/d);
    ctx.lineWidth=width;ctx.globalAlpha=crowded?.37:.69;
    ctx.beginPath();ctx.moveTo(x,y);x+=dx*cut;y+=dy*cut;ctx.lineTo(x,y);ctx.stroke();
    width*=.59;max-=d;
  }
  ctx.restore();
}
function paintWeapon32(id, now, preview) {
  var c = ctx, k = "#211912", gold = "#d59943", ivory = "#fff0c3", rust = "#b33922";
  var fx = preview ? {} : weaponBuildFx();
  var metal = fx.gold || fx.evolved ? gold : "#667679";
  var glow = fx.ice || fx.frost ? "#79edf7" : fx.volt || fx.thunder ? "#ffe569" :
    fx.fire || fx.ignite ? "#fd6123" : "#ffc049";
  var motion = preview ? 0 : player.swingT, crowded=!preview && crowded32();
  var elapsed = preview ? 1 : strokeTime32();
  var kick = Math.max(0,1-elapsed/.13), flare = Math.max(0,1-elapsed/.084);
  var len = 46;
  function path(d, col, edge, width) {
    var shape = penPaths32[d] || (penPaths32[d] = new Path2D(d));
    if (col) { c.fillStyle=col; c.fill(shape); }
    if (edge !== false) { c.lineWidth=width || 1.7; c.strokeStyle=edge || k; c.stroke(shape); }
  }
  function line(d, col, width) { path(d,null,col,width || 1); }
  function rivet(x,y,r,col,w) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=col; c.fill();
    if (w) { c.strokeStyle=k; c.lineWidth=w; c.stroke(); }
  }
  c.save();
  c.lineJoin="round"; c.lineCap="round";
  if (!preview && Math.cos(player.aim)<0) c.scale(1,-1);
  if (id==="melee") {
    var third=!preview && lastMeleeStep===2, sign=!preview && lastMeleeStep===1 ? -1 : 1;
    /* 剑气在第 72 ms 离手，刀锋此时经过准线；三段长度不同，接触帧相同。 */
    var reach=third?1.44:1.09,an=elapsed<.048?-.28-.82*Math.pow(elapsed/.048,2):
      elapsed<.16?-1.10+(1.10+reach)*easeOutCubic((elapsed-.048)/.112):
      reach-(reach+.28)*easeOutBack((elapsed-.16)/Math.max(.09,(player.swingDur||.36)-.16),1.15);
    var cut=motion?an:-.28;
    len=52;
    if (!preview) c.rotate(sign*cut);
    if (third && motion) {var scale=1+.15*Math.sin(Math.PI*clamp01((elapsed-.035)/.17));c.scale(scale,scale);}
    if (motion && elapsed>.05 && elapsed<.185) {
      c.save(); c.scale(1,sign); c.globalAlpha*=Math.sin((elapsed-.05)/.135*Math.PI)*(crowded?.53:.94);
      path("M51 4Q54 -32 6 -57Q50 -48 56 -6L60 -10L58 2Z",third?glow:ivory,k,1.2);
      if (!crowded) line("M59 -13Q54 -35 34 -48M50 -8Q43 -29 22 -42",third?rust:k,1.1);
      c.restore();
    }
    /* 裁纸闸刀，断齿、铆钉与一截撕碎的红绸 */
    path("M-5 -2L14 -3L14 3L-6 2Z","#753c27");
    line("M-3 -1L-1 1M1 -1L3 1M5 -1L7 1",gold,1.3);
    c.save();c.rotate(motion?-.53*cut:0);
    path("M-3 0Q-7 7 -14 8L-9 9L-12 13Q-2 8 -2 1Z",rust,k,1.2); c.restore();
    path("M10 -4L26 -6L30 -10L49 -12L45 -6L53 -8Q48 6 38 9L34 7L34 10L13 4Z",metal);
    path("M14 1Q38 7 50 -4Q45 5 38 7L33 5L32 8L14 3Z",ivory,false);
    path("M11 -8L15 -6L14 9L9 7Z",gold);
    line("M18 -2L31 -4L33 -7L42 -8M19 0L26 -1",k,1.2);
    line("M21 2L23 -4M24 3L26 -4M27 3L29 -4","#32231d",.65);
    line("M16 -3L27 -5L31 -9L45 -11M42 -2L44 -4",ivory,.76);
    path("M16 3Q22 3 32 6L31 7Z",gold,false);
    rivet(12,0,1.45,ivory,1);
    rivet(37,-3,4,rust,1.2); line("M35 -4L40 -4M37 -6L37 -1M35 -1L39 -6",ivory,.85);
  } else if (id==="orbit") {
    len=32;
    if (!preview) {
      c.rotate(Math.sin(orbitAngle)*.19);
      c.scale(.84+.16*orbitRScale,1);
    }
    if(!preview && attacking() && !crowded){
      line("M8 -5Q15 -24 36 -19M48 -3Q42 17 23 17",ivory,1.35);
    }
    line("M0 0Q10 17 24 1M-2 1Q9 -14 25 -1",k,3.7);
    line("M0 0Q10 17 24 1M-2 1Q9 -14 25 -1",rust,1.55);
    c.save();c.translate(29,0);
    c.rotate(preview ? -.21 : orbitAngle*1.38);
    for (var arm=0;arm<3;arm++) {
      c.rotate(2*Math.PI/3);
      path("M1 -4L14 -6L18 1L19 8Q10 4 2 7Z",ivory,k,1.55);
      path("M4 -3L13 -5L14 -2L4 0Z",metal,false);
      path("M14 -6L18 1L19 8L16 4Z",gold,false);
      line("M5 3L8 2M6 4L9 3",k,.75);
      rivet(11,1,1.8,k); line("M7 2L6 4M13 3L15 3",rust,1.25);
    }
    rivet(0,0,5.8,gold,1.8);rivet(0,0,2.3,k);
    c.restore();
  } else if (id==="stamp") {
    len=41;
    var strike=elapsed<.048?easeOutCubic(elapsed/.048):1-easeOutBack((elapsed-.048)/.22,2.25);
    c.rotate(-.09+.1*strike);
    if(motion && elapsed<.16){
      c.save();c.globalAlpha*=.66*(1-elapsed/.16);
      line("M-2 -9L17 -11M0 11L21 12",ivory,1.45);c.restore();
    }
    c.scale(1+.085*strike,1-.055*strike);
    path("M-6 -3Q-1 -9 6 -5Q14 -1 22 -9L21 9Q13 2 5 6Q-5 8 -6 -3Z","#853a29");
    line("M-3 -3Q0 -5 6 -2L14 -3",gold,1.3);
    path("M15 -7L21 -9L22 9L15 7Z",gold);
    path("M20 -10L27 -14L39 -14L38 14L26 13L20 8Z","#794020");
    path("M21 -7L35 -12L34 10L21 7Z",gold);
    path("M34 -14L41 -15L42 14L34 14Z",rust);
    line("M37 -12L38 11M23 -10L31 -13",ivory,1.2);
    line("M-2 2L3 4L8 3M18 -4L18 6M21 6L24 10M24 8L26 11M27 8L30 11",k,.8);
    line("M23 -4L32 -6M27 -7L27 5M23 4L32 3M25 -1L30 -2",k,1.45);
    if (motion && elapsed>=.025 && elapsed<.14) {
      c.save();c.globalAlpha*=1-(elapsed-.025)/.115;
      c.translate(16*elapsed/.14,0);
      path("M43 -19L48 -21L45 -8L48 1L45 17L43 19Z",rust,false);
      line("M49 -13L48 15",ivory,1.6);c.restore();
    }
  } else if (id==="charge") {
    len=47;
    var f=preview ? .62 : chargeFracNow();
    c.rotate(-kick*.18+Math.sin(now*.052)*f*f*.017);
    /* 走纸槽、弹簧压辊与可读的压力刻度 */
    path("M-5 -8L11 -9L19 -12L35 -10L39 -5L47 -6L47 8L34 8L30 12L-3 9Z",metal);
    c.save();c.translate(8,-5);c.scale(1,preview?1:.65+.47*f+.42*kick);c.translate(-8,5);
    path("M7 -5L1 -17L17 -16L25 -6Z",ivory);
    line("M6 -13L14 -13M8 -10L17 -10",k,.9);
    path("M14 -16L17 -16L21 -11L15 -12Z",rust,k,.65);c.restore();
    path("M-2 -3L19 -5L24 7L-3 6Z",k);
    for(var s=0;s<4;s++) {c.fillStyle=s<Math.ceil(f*4)?glow:"#604435";c.fillRect(1+s*4,-1,2.6,5);}
    c.save();c.translate(-5*kick,0);
    path("M36 -9L46 -10L47 10L36 10Z",gold);
    line("M40 -7L43 -3M40 -2L43 2M40 3L43 7",k,1.4);
    line("M38 -8L45 -9M38 7L38 2",ivory,.9);c.restore();
    rivet(28,-4,8,gold,1.7);rivet(28,-4,5.7,ivory,1);
    c.save();c.translate(28,-4);c.rotate(-1.32+2.55*f);line("M0 1L0 -4",rust,1.8);c.restore();
    line("M25 -6L24 -7M28 -8L28 -9M31 -6L32 -7",k,.9);
    line("M21 7L33 7M23 9L28 9",k,.94);
    if (f>0&&!preview) {
      rivet(47,0,3+f*6,glow,1.2);rivet(48,0,2+f*3,ivory);
      c.save();c.translate(47,0);c.rotate(now/(130-65*f));
      if (!crowded) for (var j=0;j<6;j++) {c.rotate(Math.PI/3);line("M11 0L16 -1",rust,1.35);} c.restore();
    }
  } else {
    len=50;
    c.rotate(-.13*kick+.028*Math.sin(clamp01(elapsed/.23)*Math.PI));
    path("M-7 7L-5 -4L9 -6L20 -3L42 -3L43 1L11 3L7 8L1 8L3 2Z","#673422");
    path("M3 -6L25 -6L29 2L6 3Z",metal);
    path("M24 -4L42 -5L43 0L26 1Z",k);
    line("M26 -3L42 -3",ivory,1.1);
    path("M39 -6L49 -7L50 3L40 4Z",gold);
    line("M42 -4L44 1M45 -5L47 0M6 -2L14 -2",k,1.3);
    path("M11 3L22 3L19 10L13 11Z",gold);
    line("M14 4L15 8M17 4L18 8",k);
    line("M-4 4L-2 -1M-2 4L0 -1M2 3L3 -1",gold,.75);
    c.save();c.translate(-6*Math.sin(clamp01(elapsed/.145)*Math.PI),0);
    path("M15 -3L24 -4L25 1L16 1Z",gold,k,1.1);
    line("M17 -2L23 -3",ivory,.88);c.restore();
    path("M8 -5L10 -12L24 -12L26 -5Z",k);
    path("M4 -9L5 -14L24 -13L30 -16L30 -7L23 -9Z",metal);
    rivet(17,-10,5.3,gold,1.5);rivet(17,-10,3,preview||snipeCharge>=.65?rust:k);rivet(16,-11,1.15,ivory);
    rivet(10,-1,1.35,gold);rivet(27,-2,.9,ivory);
    if (motion && elapsed>.026 && elapsed<.232 && !crowded) {
      var flight=(elapsed-.026)/.206;
      c.save();c.translate(19-flight*21,-8-62*flight+58*flight*flight);
      c.rotate(-flight*5.6); c.globalAlpha*=1-flight*flight;
      path("M-3 -1L3 -1L3 1L-3 1Z",gold,k,.9);c.restore();
    }
  }
  if (!preview) {
    if (flare && (id==="ranged"||id==="charge") && !reduceFlash) {
      c.save(); c.translate(len,-1);c.scale((crowded?.62:1)*(id==="charge"?1.14:1),crowded?.64:1); c.globalAlpha*=flare;
      path("M-1 -3L14 -12L10 -4L32 -2L12 1L19 9L3 3Z",glow,k,1);
      path("M0 -2L18 -2L3 2Z",ivory,false); c.restore();
    }
    /* 高密度时将元素收束到握把上的一颗嵌石，避免磁环、火苗、双翼叠在枪口。 */
    if(crowded){
      if(fx.fire||fx.ice||fx.volt||fx.evolved||fx.ignite||fx.frost||fx.thunder)rivet(3,0,2.8,glow,1.1);
    }else drawWeaponFx(len,now);
  }
  c.restore();
}

/* 短瞬态先发，机械回响稍后到。音量、静音和音色细微变化统一交给现有音频总线。 */
var weaponSoundAt32=Object.create(null), contactAt32=-1e4, slamAt32=-1e4, strikeAt32=-1e4;
var fireGap32={charge:155,orbit:232,melee:106,ranged:93,stamp:128};
function fireSound32(formId, frac, extra) {
  if(muted) return;
  var at=performance.now(), f=clamp01(frac || 0), n=extra || 0;
  var dense=crowded32(), gap=(fireGap32[formId]||100)*(dense?1.45:1);
  var delta=at-(weaponSoundAt32[formId]??-1e4);
  if(delta<gap || at-strikeAt32 < (dense?100:74))return;
  var vol=(dense?.64:1)*(delta<192?.8:1);
  weaponSoundAt32[formId]=at;
  strikeAt32=at;
  if (formId==="charge") {
    /* 纸张撕裂，活塞下压，退膛 */
    noiseSfx(.084,.12*vol,"bandpass",1750,820);
    tone(177+46*f,40,.20+.18*f,"sine",(.14+.075*f)*vol);
    noiseSfx(.23+.14*f,.20*vol,"lowpass",1750,128,.009);
    if(!dense && f>.33){
      tone(258,104,.089,"triangle",.056*vol,.112);
      noiseSfx(.122,.081*vol,"bandpass",2320,670,.155);
    }
  } else if (formId==="melee") {
    /* 三连击由两次风切进入沉重闸刀落锁 */
    noiseSfx(.175+.026*n,.165*vol,"bandpass",510,3200+450*n);
      noiseSfx(.125+.024*n,.153*vol,"bandpass",3450,420,.035);
      if(!dense)tone(1120+n*108,970+n*106,.135,"sine",.017*vol,.036);
    tone(190+n*11,78,.11+.018*n,"sine",.043*vol);
    if(n===2) {
      tone(183,43,.236,"sine",.124*vol,.015);
      if(!dense)noiseSfx(.118,.111*vol,"lowpass",1900,244,.034);
    }
  } else if (formId==="orbit") {
    /* 皮带绷紧、两道相错的破风声 */
    noiseSfx(.225,.137*vol,"bandpass",1190,300);
    noiseSfx(.111,.069*vol,"bandpass",520,1710,.056);
    if(!dense)tone(355,190,.092,"triangle",.024*vol,.02);
  } else if (formId==="stamp") {
    /* 干木敲击后弹簧回弹 */
    tone(345,158,.068,"triangle",.084*vol);
    tone(153,62,.152,"sine",.14*vol);
    noiseSfx(.072,.14*vol,"bandpass",1850,729);
    if(!dense)noiseSfx(.075,.09*vol,"bandpass",1140,475,.074);
  } else {
    /* 枪膛脆响，抛壳，加压狙击的长低音 */
    noiseSfx(.085,.17*vol,"bandpass",2430,1220);
    tone(217,56,.125+.1*n,"sine",(.125+.042*n)*vol);
    noiseSfx(.164,.13*vol,"lowpass",1710,187,.010);
    if(!dense && delta>=192) {
      noiseSfx(.046,.097*vol,"bandpass",1740,1100,.093);
      tone(605,430,.052,"triangle",.028*vol,.098);
    }
  }
}
var sparkAt32=-1e4;
function impact32(e,crit,opts) {
  var at=performance.now(), id=form.id, dense=crowded32();
  var slam=opts.explosion || id==="melee" && lastMeleeStep===2 || id==="stamp" && e.stampMarks>=2;
  var strong=crit || slam;
  if(!muted && at-contactAt32 >= (dense?147:strong?96:114)) {
    contactAt32=at;
    var mix=(dense?.55:1)*(at-strikeAt32<34?.58:1);
    tone(strong?169:131,49,strong?.173:.103,"sine",(strong?.143:.087)*mix);
    noiseSfx(strong?.102:.068,(strong?.16:.095)*mix,"bandpass",id==="melee"?1850:1280,345);
    if(strong&&!dense)noiseSfx(.092,.08*mix,"lowpass",2730,510,.026);
  }
  /* 单次重击短停，不发起全屏闪光或镜头震动。连锁密集时只处理局部。 */
  if (strong && !dense && at-slamAt32>365) {
    slamAt32=at;
    feedback("medium",e.x,e.y,"#ffc563",{parts:0,stop:slam?.033:.022,trauma:0,flash:0});
  }
  if(at-sparkAt32<(dense?69:strong?16:34) || particles.length>=148) return;
  sparkAt32=at;
  var angle=opts.angle===undefined?player.aim:opts.angle;
  var radius=Math.min(18,(e.r||12)*.62);
  var cx=e.x-Math.cos(angle)*radius,cy=e.y-Math.sin(angle)*radius;
  var cap=reduceFlash?1:dense?2:strong?5:3;
  for(var i=0;i<cap;i++) {
    var a=angle+[.72,-.62,2.45,-2.52,.06][i];
    var r=(strong?21:12)*(i%2?.67:1)*(dense?.63:1);
    var x=Math.cos(a)*r,y=Math.sin(a)*r;
    poolSpawnParticle({line:true,x:cx+.14*x,y:cy+.14*y,x2:cx+x,y2:cy+y,t:0,life:strong?.117:.087,
      color:reduceFlash?(strong?"#efbc65":"#ddc9a5"):i%2?"#922f20":strong?"#ffd471":"#fff1cf",vx:x*7,vy:y*7,r:2});
  }
}
