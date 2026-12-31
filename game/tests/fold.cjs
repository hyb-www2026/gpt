const {chromium}=require("playwright"),assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.25}), errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href+'?manual');
 await p.keyboard.press('Enter');await p.keyboard.press('Enter');await p.evaluate(()=>advanceTime(1780));
 // Touch both banks in both directions. Portals must never open inside a solid.
 const result=await p.evaluate(()=>{
  const out={};
  for(const y of [651,1340])for(const x of night.canals){
   const test={x:x-55,y,r:15};move(test,430,0);out['bridge'+x+'_'+y]=test.x>x+322;
  }
  for(const x of night.canals){
   const test={x:x-55,y:961,r:15};move(test,430,0);out['bank'+x]=Math.abs(test.x-x+15)<1;
  }
  for(let a of walls){if(a.type!=='canal')continue;crease(a.x+86,a.y+84);if(fold)throw Error('wet portal')}
  enemies=[];projectiles=[];eprojectiles=[];
  Object.assign(player,{x:898,y:980,invuln:0,cd:0});
  updateCamera(1);render();
  out.losBlocked=!arena.clear(player,{x:1394,y:980});
  out.targetSpawned=spawnAt('clock',1435,980);
  enemies[0].spawnT=0;enemies[0].cd=8;
  const p={x:1319,y:980};
  return {out,x:p.x-cam.x,y:p.y-cam.y};
 });
 console.log(result.out);assert(Object.values(result.out).every(Boolean));
 await p.mouse.click(result.x,result.y,{button:'right'});await p.evaluate(()=>advanceTime(50));
 await p.mouse.click(result.x+55,result.y);await p.evaluate(()=>advanceTime(114));
 const hit=await p.evaluate(()=>[fold?.length,enemies[0].hp<155,player.hp]);
 assert.deepEqual(hit,[2,true,100]);
 await p.evaluate(()=>{enemyShot({x:1390,y:980},Math.PI,270,11);advanceTime(167)});
 assert.equal(await p.evaluate(()=>player.hp),89);
 await p.screenshot({path:'canal.png'});
 await p.keyboard.down('d');await p.keyboard.press('Space');await p.evaluate(()=>advanceTime(310));await p.keyboard.up('d');
 assert(await p.evaluate(()=>player.x>1330&&canStand(player.x,player.y,15)));
 await p.evaluate(()=>advanceTime(5200));assert(await p.evaluate(()=>!fold));assert.deepEqual(errors,[]);
 console.log('Fold PASS. Enemy shot returned. Dodge crossed. No embedded player.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
