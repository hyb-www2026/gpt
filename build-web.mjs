import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const out=path.resolve(process.argv[2]||'dist')
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
fs.mkdirSync(out,{recursive:true})
const read=n=>fs.readFileSync('ink/'+n,'utf8')
let site=read('shell.html').replace('/*CODE*/',()=>['play.js','art.js','ui.js'].map(read).join('\n')).replace('</style>',()=>read('print.css')+'</style>').replace('</head>','<meta name="description" content="夜班档案室的怪物逃出来了。牵住红线，松手剪爆怪群，带着偷来的招式挑战总审官。"><meta name="theme-color" content="#131514"><link rel="icon" href="data:,"><link rel="preload" href="title.png" as="image" fetchpriority="high"><link rel="preload" href="MaShanZheng.woff2" as="font" type="font/woff2" crossorigin></head>').replace('#hand#','MaShanZheng.woff2').replace('id="cover"','id="cover" fetchpriority="high"')
// Weapon choices can open before the first network requests finish.
site=site.replace('</style>', '.paper:after{background-color:#f2deae}</style>')
  .replace('</head>', '<link rel="preload" href="tools.png" as="image"><link rel="preload" href="paper.png" as="image"></head>')
for(const n of ['floor','title','tools','paper'])site=site.replace('#'+n+'#',n+'.png')
for(const n of ['floor.png','title.png','tools.png','paper.png','MaShanZheng.woff2','OFL.txt'])fs.copyFileSync('ink/'+n,path.join(out,n))
fs.writeFileSync(path.join(out,'index.html'),site)
const notes=fs.readFileSync('想法总结.md','utf8').trim().split(/\r?\n\r?\n/).map(s=>{
const tag=s.startsWith('## ')?'h2':s.startsWith('# ')?'h1':'p'
return '<'+tag+'>'+s.replace(/^#+ /,'').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</'+tag+'>'
}).join('\n')
fs.writeFileSync(path.join(out,'ideas.html'),`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>一笔勾销 · 创作手记</title>
<style>@font-face{font-family:Ink;src:url(MaShanZheng.woff2)}body{background:#f5e6c9;color:#30201c;font:1.14rem/1.9 "Microsoft YaHei",sans-serif;margin:0}main{max-width:41em;padding:1.6em 6vw 5em;margin:auto}nav{display:flex;justify-content:space-between;align-items:center;color:#903320;font-weight:bold;border-bottom:1px solid #9f814d;padding-bottom:1em}a{background:#832d21;color:#fff4da;padding:.45em 1.3em;text-decoration:none;border-radius:4px}h1,h2{font:normal clamp(3.2rem,10vw,5.5rem)/1.18 Ink,KaiTi,serif;margin:.6em 0 .2em}h2{font-size:clamp(1.65rem,4.4vw,2.2rem);margin-top:1.7em;color:#872b1b}img{width:100%;display:block;margin:1.8em 0;box-shadow:0 5px 14px #46270822}p{margin:.86em 0}footer{margin-top:2.7em}</style>
<main><nav>夜班档案室　/　创作手记<a href="./">开始游戏</a></nav>${notes.replace('</p>','</p><img src="title.png" alt="夜班裁纸人拉起红线，缠住四只档案袋">')}<footer><a href="./">进入档案室</a></footer></main></html>`)
