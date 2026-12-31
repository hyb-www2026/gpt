const {chromium}=require("playwright"),assert=require("assert");
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
try{
const page=await b.newPage({viewport:{width:1280,height:720}}),errs=[];
page.on("pageerror",e=>{errs.push(e.message);if(errs.length<4)console.log(e.stack)});
const go=async t=>page.evaluate(t=>advanceTime(t),t),key=async k=>{await page.keyboard.press(k);await go(180)},shot=async name=>page.screenshot({path:name+'.png'}),state=()=>page.evaluate(()=>JSON.parse(render_game_to_text())),check=async s=>assert.equal((await state()).state,s);
await page.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href+'?manual');await page.evaluate(()=>{seed=20261230;return document.fonts.ready});await go(400);
await key('Enter');await shot('equip');await key('1');await key('Enter');await go(1750);await shot('study');await page.keyboard.down('Tab');await go(400);await check('atlas');await shot('atlas');await page.keyboard.up('Tab');await go(220);await check('playing');
await page.keyboard.down('a');await page.keyboard.down('w');await go(470);await page.keyboard.up('a');await page.keyboard.up('w');console.log('stand', (await state()).player);
await key('q');assert(await page.evaluate(()=>used&&enemies.some(e=>e.queue>0)));await page.keyboard.down('w');await key('Space');await go(280);await page.keyboard.up('w');assert(await page.evaluate(()=>player.y>=360.98&&player.y<362));await key('p');await check('pause');await key('p');await key('e');
if((await state()).state==='playing')await key('e');await check('bind');await key('1');await key('3');await shot('bind');await key('e');assert.equal((await state()).order,'CBP');
await page.mouse.click(804,618,{button:'right'});await go(90);assert(await page.evaluate(()=>!!fold));await shot('folding');await page.keyboard.down('j');await go(2500);await shot('fight');await key('Space');assert(await page.evaluate(()=>player.x>600));await page.keyboard.up('j');
for(let i=0;i<5;i++){
 await page.evaluate(i=>{practice=true;start(i)},i);await go(1800);await page.keyboard.down('j');await go(1130);await page.keyboard.up('j');await go(168);await shot('boss'+i);
 await go(1760);console.log(i,await page.evaluate(()=>[player.hp,boss.hp,projectiles.length,boss.skill]));await go(48000);await check('end')
}
await shot('death');await key('r');await go(1600);await check('playing');
for(let id of ['canteen','print','exam','fair','board']){
 await page.evaluate(id=>{practice=false;player.hp=100;enter(id)},id);await go(2470);await shot(id)
}
await page.evaluate(()=>{damageEnemy(boss,50000);});await go(420);await shot('shift');await go(2550);
await page.evaluate(()=>{damageEnemy(boss,50000);});await go(2700);await shot('last');
await go(2850);assert(await page.evaluate(()=>!!boss.hand));await shot('overtime');await page.evaluate(()=>damageEnemy(boss,50000));await go(3333);await check('end');await shot('win');await page.mouse.click(729,536);await go(350);await check('menu');
console.log("errors",errs);assert(!errs.length)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
