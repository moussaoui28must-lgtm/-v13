// Build a portable version that opens directly in a browser.
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const data=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(__dirname,name)).toString('base64');
let html=read('index.html');
for(const name of ['style.css','adventure.css','family.css','chess.css','cinema.css','arena.css','v14.css']){
  let css=read(name).replace(/url\('([^']+\.svg)'\)/g,(_,file)=>'url("'+data(file,'image/svg+xml')+'")');
  html=html.replace('<link rel="stylesheet" href="'+name+'">',()=>'<style>\n'+css+'\n</style>');
}
for(const name of ['art.js','worlds.js','family.js','music.js','chess-engine.js','cinema.js','i18n.js','app.js','play.js','rewards.js','chess-ui.js','arena-engine.js','arena.js','xo.js','g2048.js','breaker.js','colorsprint.js','memoryduo.js','v14.js']){
  let js=read(name);
  if(name==='app.js')js=js.replace(/if\('serviceWorker' in navigator[\s\S]*?\n}\s*$/,'');
  js=js.replace(/<\/script/gi,'<\\/script');
  html=html.replace('<script src="'+name+'"></script>',()=>'<script>\n'+js+'\n</script>');
}
html=html.replace(/\s*<link rel="manifest"[^>]*>/,'')
  .replace(/(<link rel="(?:icon|apple-touch-icon)"[^>]*href=")icon-192\.png(".*?>)/g,
    (_,a,b)=>a+data('icon-192.png','image/png')+b);
fs.writeFileSync(path.join(__dirname,'dar-mani.html'),html,'utf8');
console.log('Built dar-mani.html');
