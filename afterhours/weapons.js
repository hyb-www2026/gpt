/* v32 · 档案室兵器谱。握把在原点，实战和选武器共用同一套笔触。 */
var penPaths32 = Object.create(null);
function paintWeapon32(id, now, preview) {
  var c = ctx, k = "#211912", gold = "#d59943", ivory = "#fff0c3", rust = "#b33922";
  var fx = preview ? {} : weaponBuildFx();
  var metal = fx.gold || fx.evolved ? gold : "#667679";
  var glow = fx.ice || fx.frost ? "#79edf7" : fx.volt || fx.thunder ? "#ffe569" :
    fx.fire || fx.ignite ? "#fd6123" : "#ffc049";
  var motion = preview ? 0 : player.swingT;
  var elapsed = motion ? Math.max(0,player.swingDur-motion) : 1;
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
    var t=motion ? 1-motion/player.swingDur : 1;
    var cut=t<.22 ? -.27-.94*Math.pow(t/.22,2) : t<.54 ?
      -1.21+2.26*(1-Math.pow(1-(t-.22)/.32,3)) : 1.05-1.32*easeOutBack((t-.54)/.46,1.6);
    len=52;
    if (!preview) c.rotate(sign*cut);
    if (third && motion) c.scale(1.14,1.14);
    if (motion && t>.2 && t<.74) {
      c.save(); c.scale(1,sign); c.globalAlpha*=Math.sin((t-.2)/.54*Math.PI);
      path("M53 4Q49 -35 3 -57Q51 -48 57 -3L61 -8L59 3Z",third?glow:ivory,k,1.2);
      line("M59 -13Q54 -35 34 -48M50 -8Q43 -29 22 -42",third?rust:k,1.1); c.restore();
    }
    /* 裁纸闸刀，断齿、铆钉与一截撕碎的红绸 */
    path("M-5 -2L14 -3L14 3L-6 2Z","#753c27");
    line("M-3 -1L-1 1M1 -1L3 1M5 -1L7 1",gold,1.3);
    path("M-3 0Q-7 7 -14 8L-9 9L-12 13Q-2 8 -2 1Z",rust,k,1.2);
    path("M10 -4L26 -6L30 -10L49 -12L45 -6L53 -8Q48 6 38 9L34 7L34 10L13 4Z",metal);
    path("M14 1Q38 7 50 -4Q45 5 38 7L33 5L32 8L14 3Z",ivory,false);
    path("M11 -8L15 -6L14 9L9 7Z",gold);
    line("M18 -2L31 -4L33 -7L42 -8M19 0L26 -1",k,1.2);
    line("M21 2L23 -4M24 3L26 -4M27 3L29 -4","#32231d",.65);
    rivet(37,-3,4,rust,1.2); line("M35 -4L40 -4M37 -6L37 -1M35 -1L39 -6",ivory,.85);
  } else if (id==="orbit") {
    len=32;
    if (!preview) c.rotate(Math.sin(now/115)*.10);
    line("M0 0Q10 17 24 1M-2 1Q9 -14 25 -1",k,3.7);
    line("M0 0Q10 17 24 1M-2 1Q9 -14 25 -1",rust,1.55);
    c.translate(29,0);
    c.rotate(preview ? -.21 : now/(attacking()?130:620));
    for (var arm=0;arm<3;arm++) {
      c.rotate(2*Math.PI/3);
      path("M1 -4L14 -6L18 1L19 8Q10 4 2 7Z",ivory,k,1.55);
      path("M4 -3L13 -5L14 -2L4 0Z",metal,false);
      rivet(11,1,1.8,k); line("M7 2L6 4M13 3L15 3",rust,1.25);
    }
    rivet(0,0,5.8,gold,1.8);rivet(0,0,2.3,k);
    c.rotate(preview ? .21 : -now/(attacking()?130:620));c.translate(-29,0);
  } else if (id==="stamp") {
    len=41;
    c.translate(7*kick,0);c.rotate(-.18*kick);
    path("M-6 -3Q-1 -9 6 -5Q14 -1 22 -9L21 9Q13 2 5 6Q-5 8 -6 -3Z","#853a29");
    line("M-3 -3Q0 -5 6 -2L14 -3",gold,1.3);
    path("M15 -7L21 -9L22 9L15 7Z",gold);
    path("M20 -10L27 -14L39 -14L38 14L26 13L20 8Z","#794020");
    path("M21 -7L35 -12L34 10L21 7Z",gold);
    path("M34 -14L41 -15L42 14L34 14Z",rust);
    line("M37 -12L38 11",ivory,1.2);
    line("M23 -4L32 -6M27 -7L27 5M23 4L32 3M25 -1L30 -2",k,1.45);
    if (flare) {c.save();c.globalAlpha*=flare;line("M45 -22L46 20M52 -14L52 15",glow,2.3);c.restore();}
  } else if (id==="charge") {
    len=47;
    var f=preview ? .62 : chargeFracNow();
    c.rotate(kick*-.16+Math.sin(now*.11)*f*f*.035);
    /* 走纸槽、弹簧压辊与可读的压力刻度 */
    path("M-5 -8L11 -9L19 -12L35 -10L39 -5L47 -6L47 8L34 8L30 12L-3 9Z",metal);
    path("M7 -5L1 -17L17 -16L25 -6Z",ivory);
    line("M6 -13L14 -13M8 -10L17 -10",k,.9);
    path("M-2 -3L19 -5L24 7L-3 6Z",k);
    for(var s=0;s<4;s++) {c.fillStyle=s<Math.ceil(f*4)?glow:"#604435";c.fillRect(1+s*4,-1,2.6,5);}
    path("M36 -9L46 -10L47 10L36 10Z",gold);
    line("M40 -7L43 -3M40 -2L43 2M40 3L43 7",k,1.4);
    rivet(28,-4,8,gold,1.7);rivet(28,-4,5.7,ivory,1);
    c.save();c.translate(28,-4);c.rotate(-1.32+2.55*f);line("M0 1L0 -4",rust,1.8);c.restore();
    if (f>0&&!preview) {
      rivet(47,0,3+f*6,glow,1.2);rivet(48,0,2+f*3,ivory);
      c.save();c.translate(47,0);c.rotate(now/(130-65*f));
      for (var j=0;j<6;j++) {c.rotate(Math.PI/3);line("M11 0L16 -1",rust,1.35);} c.restore();
    }
  } else {
    len=50;
    c.rotate(-.115*kick);
    path("M-7 7L-5 -4L9 -6L20 -3L42 -3L43 1L11 3L7 8L1 8L3 2Z","#673422");
    path("M3 -6L25 -6L29 2L6 3Z",metal);
    path("M24 -4L42 -5L43 0L26 1Z",k);
    line("M26 -3L42 -3",ivory,1.1);
    path("M39 -6L49 -7L50 3L40 4Z",gold);
    line("M42 -4L44 1M45 -5L47 0M6 -2L14 -2",k,1.3);
    path("M11 3L22 3L19 10L13 11Z",gold);
    line("M14 4L15 8M17 4L18 8",k);
    path("M8 -5L10 -12L24 -12L26 -5Z",k);
    path("M4 -9L5 -14L24 -13L30 -16L30 -7L23 -9Z",metal);
    rivet(17,-10,5.3,gold,1.5);rivet(17,-10,3,preview||snipeCharge>=.65?rust:k);rivet(16,-11,1.15,ivory);
    rivet(10,-1,1.35,gold);rivet(22,-2,1.35,ivory);
  }
  if (!preview) {
    if (flare && (id==="ranged"||id==="charge") && !reduceFlash) {
      c.save(); c.translate(len,-1);c.scale(id==="charge"?1.4:1,1); c.globalAlpha*=flare;
      path("M-1 -3L14 -12L10 -4L32 -2L12 1L19 9L3 3Z",glow,k,1);
      path("M0 -2L18 -2L3 2Z",ivory,false); c.restore();
    }
    drawWeaponFx(len,now);
  }
  c.restore();
}

/* 短瞬态先发，机械回响稍后到。音量、静音和音色细微变化统一交给现有音频总线。 */
var weaponSoundAt32=Object.create(null), contactAt32=-1e4, slamAt32=-1e4;
function fireSound32(formId, frac, extra) {
  if(muted) return;
  var at=performance.now(), f=clamp01(frac || 0), n=extra || 0;
  if(at-(weaponSoundAt32[formId]||-1e4)<(formId==="orbit"?180:68))return;
  weaponSoundAt32[formId]=at;
  if (formId==="charge") {
    /* 纸张撕裂，活塞下压，退膛 */
    noiseSfx(.095,.16,"highpass",1450,4100);
    tone(230+90*f,40,.20+.22*f,"sine",.19+.09*f);
    noiseSfx(.23+.19*f,.26,"lowpass",1680,105,.012);
    tone(380,112,.08,"triangle",.077,.12);
    noiseSfx(.085,.085,"bandpass",3600,1050,.18);
  } else if (formId==="melee") {
    /* 三连击由两次风切进入沉重闸刀落锁 */
    noiseSfx(.15+.035*n,.17+.02*n,"bandpass",2900+n*450,340);
    tone(610+n*170,79,.12+.028*n,"triangle",.088);
    if(n===2) {
      tone(188,36,.26,"sine",.155,.016);
      noiseSfx(.11,.14,"highpass",1850,5000,.022);
    }
  } else if (formId==="orbit") {
    noiseSfx(.22,.082,"bandpass",1370,390);
    tone(1030,430,.09,"sine",.039);
    tone(1610,850,.055,"sine",.026,.03);
  } else if (formId==="stamp") {
    /* 干木敲击后弹簧回弹 */
    tone(476,145,.08,"triangle",.128);
    tone(150,55,.17,"sine",.152);
    noiseSfx(.066,.17,"bandpass",2600,930);
    tone(880,468,.05,"triangle",.063,.079);
  } else {
    /* 枪膛脆响，抛壳，加压狙击的长低音 */
    noiseSfx(.082,.20,"highpass",1350,3800);
    tone(240,59,.14+.13*n,"sine",.148+.055*n);
    noiseSfx(.22,.18,"lowpass",1750,170,.014);
    tone(1510,620,.062,"triangle",.052,.094);
    if(n>=.65)tone(2400,1570,.14,"sine",.033,.115);
  }
}
function impact32(e,crit,opts) {
  var at=performance.now(), id=form.id;
  var slam=opts.explosion || id==="melee" && lastMeleeStep===2 || id==="stamp" && e.stampMarks>=2;
  var strong=crit || slam;
  if(at-contactAt32 < (strong?54:79)) return;
  contactAt32=at;
  if(!muted) {
    tone(strong?196:142,47,strong?.19:.12,"sine",strong?.157:.092);
    noiseSfx(.082,strong?.13:.084,"bandpass",id==="melee"?3310:1850,480);
    if(crit)tone(2350,850,.13,"triangle",.07,.008);
    else if(id==="orbit" || id==="melee")tone(1210,555,.067,"triangle",.04);
  }
  if (!strong || at-slamAt32<190) return;
  slamAt32=at;
  if (!crit)feedback("medium",e.x,e.y,"#ffc563",{parts:0,stop:.032,trauma:.115,flash:0});
  if (reduceFlash || particles.length>153) return;
  var angle=(opts.angle===undefined?player.aim:opts.angle)+.85;
  for(var i=0;i<2;i++) {
    var a=angle-i*1.57,r=i===0?30:15,x=Math.cos(a)*r,y=Math.sin(a)*r;
    particles.push({line:true,x:e.x-x,y:e.y-y,x2:e.x+x,y2:e.y+y,t:0,life:.11,
      color:i?"#fff3b8":"#8e3324",vx:0,vy:0,r:2});
  }
}
