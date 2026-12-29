import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const src=name=>fs.readFileSync('ink/'+name,'utf8');
let html=src('shell.html').replace('/*CODE*/',()=>['play.js','art.js','ui.js'].map(src).join('\n'));
html=html.replace('</style>',()=>src('print.css')+'</style>').replace('</head>',()=>'<!-- '+src('OFL.txt')+' -->\n</head>');
html=html.replace('#hand#',()=> 'data:font/woff2;base64,'+fs.readFileSync('ink/MaShanZheng.woff2').toString('base64'));
for(const file of ['floor','title','tools','paper'])html=html.replace('#'+file+'#',()=> 'data:image/png;base64,'+fs.readFileSync('ink/'+file+'.png').toString('base64'));
fs.writeFileSync('index.html',html);
