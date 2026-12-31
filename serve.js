const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const port = Number(process.env.PORT || 8080);
const host = process.argv[2] || '127.0.0.1';
const files = {
  '/':'index.html','/index.html':'index.html','/dar-mani.html':'dar-mani.html','/style.css':'style.css',
  '/art.js':'art.js','/app.js':'app.js','/hero.svg':'hero.svg','/celestial.svg':'celestial.svg',
  '/play.js':'play.js','/worlds.js':'worlds.js','/rewards.js':'rewards.js','/adventure.css':'adventure.css','/studio.svg':'studio.svg',
  '/family.js':'family.js','/family.css':'family.css',
  '/music.js':'music.js','/chess-engine.js':'chess-engine.js','/chess-ui.js':'chess-ui.js','/chess.css':'chess.css',
  '/cinema.js':'cinema.js','/cinema.css':'cinema.css',
  '/manifest.webmanifest':'manifest.webmanifest','/sw.js':'sw.js',
  '/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png',
  '/mobile-preview.html':'mobile-preview.html'
};
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
http.createServer((req,res)=>{
  const file=files[new URL(req.url,'http://localhost').pathname];
  if(!file){res.writeHead(404);res.end();return;}
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    if(err){res.writeHead(500);res.end();return;}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]});res.end(data);
  });
}).listen(port,host,()=>console.log(`دار ماني: http://${host}:${port}`));
