// Short, illustrated gameplay previews for the opening screen.
const cinemaScenes=[
  ['tap','نبض السرعة','لمسات سريعة'],['maze','متاهة الأوبسيديان','خطوات بين الممرات'],
  
  ['memory','ذاكرة المربعات','راقب الضوء'],
  ['mosaic','ورشة الفسيفساء','ألوان وقطع متبادلة'],['reaction','إشارة الانتباه','انتظر الإشارة'],
  ['math','حساب خاطف','أرقام في الحركة'],
  ['timing','دقة التوقيت','مؤشر لا يتوقف'],['sum','بناء الجواهر','قطع من الجواهر'],
  ['color','لون وحرف','اختبار الألوان'],['order','رتب الأرقام','لوحة الأرقام'],
  ['chess','شطرنج تاج الأفق','قطع تتحرك على الرقعة']
];
const CINEMA_IDLE_MS=7*60*1000;
let cinemaTimer=null,cinemaIdleTimer=null,cinemaIndex=0,cinemaLayer=0,cinemaIdle=false,cinemaLastActivity=0,cinemaSuppressClick=0,cinemaLastMove=0;
function cinemaShot(id){
  const box=(x,y,w,h,cls='',r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}"/>`;
  const dot=(x,y,r,cls='')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
  const gem=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0-26 22-7 15 16 0 28-17 13-22-7Z" fill="#779bea"/><path d="M0-26 22-7 0 0-22-7Z" fill="#d2ebff"/><path d="M0 0 22-7 15 16 0 28Z" fill="#485db1"/></g>`;
  let art='';
  if(id==='tap')art=`<g class="cinema-pulse">${dot(230,145,65,'shot-ring')}${dot(230,145,45,'shot-gold')}</g><path d="m230 115 8 19 20 7-20 8-8 20-7-20-20-8 20-7Z" fill="#fff0b5"/>`;
  if(id==='memory'||id==='mosaic'||id==='color'||id==='order'){
    const colors=['#ddb479','#8b88d8','#7abca8','#d285aa','#78a7cf'];
    art=Array.from({length:9},(_,i)=>{
      const x=126+(i%3)*70,y=42+Math.floor(i/3)*70;
      if(id==='order')return `<g>${box(x,y,60,60,'shot-tile')}<text x="${x+30}" y="${y+39}" text-anchor="middle" fill="#ffe4a7" font-size="24">${[4,1,8,3,7,2,9,5,6][i]}</text></g>`;
      return `<g class="cinema-tile" style="--delay:${(i%4)*.38}s"><rect x="${x}" y="${y}" width="60" height="60" rx="9" fill="${colors[(i*3+1)%5]}" opacity=".8"/></g>`;
    }).join('');
  }
  if(id==='maze')art=`<path d="M108 40h244v218H108Z M108 92h71v-52m36 0v94h68V92h69m-244 55h71v50h-35m35 61v-29h69v-61h104m-107-34v-23m-35 69v-25m74 103v-49h68" class="shot-wall"/>
    <g class="cinema-walker"><circle cx="128" cy="65" r="9" fill="#f1be79"/><path d="m120 76 16 0 4 14-12 5-12-5Z" fill="#7ed2b5"/></g>`;
  if(id==='timing')art=`<rect x="65" y="102" width="330" height="77" rx="18" class="shot-track"/><path d="M230 106v69" stroke="#ffe098" stroke-width="4" class="shot-line"/><g class="cinema-beat">${dot(365,140,12,'shot-pink')}</g>`;
  if(id==='sum')art=Array.from({length:5},(_,i)=>`<g class="cinema-tile" style="--delay:${i*.3}s">${gem(110+i*60,145+(i%2)*20)}</g>`).join('');
  if(id==='reaction')art=[0,1,2].map(i=>`<g class="cinema-tile" style="--delay:${i*.45}s">${dot(150+i*80,142,28,'shot-gold')}<circle cx="${150+i*80}" cy="142" r="10" fill="#fff0aa"/></g>`).join('');
  if(id==='math')art=`<g class="cinema-float">${box(105,93,250,105,'shot-tile')}<text x="230" y="158" fill="#ffe3a7" font-size="39" text-anchor="middle" direction="ltr">7 + 4 = ?</text></g>`;
  if(id==='chess')art=`<g transform="translate(110 44)">${Array.from({length:36},(_,i)=>`<rect x="${i%6*40}" y="${Math.floor(i/6)*35}" width="40" height="35" fill="${(i%6+Math.floor(i/6))%2?'#41636a':'#b69a74'}"/>`).join('')}</g>
    <g class="cinema-float" fill="#ebce8b" stroke="#715538" stroke-width="3"><path d="m200 178 4-22 13-18-12 2-8-8 8-18 17-9 6-10 5 12q22 10 17 35l-6 36Z"/><path d="M194 176h59l5 14h-69Z"/><circle cx="219" cy="119" r="2" fill="#715538"/></g>`;
  if(!art)art=dot(230,145,40,'shot-gold');
  return `<svg viewBox="0 0 460 300" aria-hidden="true" class="cinema-svg"><defs><radialGradient id="cinemaGlow${id}"><stop stop-color="#f4cd87" stop-opacity=".28"/><stop offset="1" stop-color="#f4cd87" stop-opacity="0"/></radialGradient></defs>
    <rect x="48" y="20" width="364" height="258" rx="24" fill="#19182d" fill-opacity=".46" stroke="#e4bf8560" stroke-width="1.5"/>
    <path d="M62 54V43q0-9 10-9h16m284 0h16q10 0 10 9v11M62 244v11q0 9 10 9h16m284 0h16q10 0 10-9v-11" fill="none" stroke="#f6d197" stroke-opacity=".65" stroke-width="2"/>
    <ellipse cx="230" cy="150" rx="208" ry="135" fill="url(#cinemaGlow${id})"/>${art}</svg>`;
}
function fillCinemaFrame(frame,index){
  if(!frame)return;const [id,title,caption]=cinemaScenes[index];
  frame.style.setProperty('--cinema-world',worldScene(id==='chess'?'mosaic':id));
  frame.innerHTML=`<div class="cinema-landscape"></div><div class="cinema-visual">${cinemaShot(id)}
    <div class="cinema-caption"><strong>${title}</strong><span>${caption}</span></div></div>`;
}
let cinemaCycles=0;
function nextCinemaScene(){
  if(view!=='gate'||document.hidden)return;
  if(typeof arenaCine!=='undefined'&&arenaCine.active)return;
  if(cinemaIndex===cinemaScenes.length-1){
    cinemaCycles++;
    if(cinemaCycles>=1&&typeof startArenaCinematic==='function'){
      stopCinema();startArenaCinematic();return;
    }
  }
  cinemaIndex=(cinemaIndex+1)%cinemaScenes.length;const next=1-cinemaLayer;
  const frame=document.getElementById('cinemaFrame'+next),old=document.getElementById('cinemaFrame'+cinemaLayer);
  fillCinemaFrame(frame,cinemaIndex);
  if(frame)frame.className='cinema-frame';
  if(frame)void frame.offsetWidth;
  if(frame)frame.className='cinema-frame current';if(old)old.className='cinema-frame';cinemaLayer=next;
}
function setCinemaIdle(on){
  cinemaIdle=on;document.body.classList.toggle('cinema-idle',on);
  const controls=document.getElementById('gateControls');if(controls){controls.inert=on;controls.setAttribute('aria-hidden',String(on));}
}
function armCinemaIdle(){
  if(cinemaIdleTimer!==null)clearTimeout(cinemaIdleTimer);
  cinemaIdleTimer=setTimeout(()=>{cinemaIdleTimer=null;if(view==='gate')setCinemaIdle(true);},CINEMA_IDLE_MS);
}
function cinemaActivity(e){
  if(view!=='gate')return;
  const now=performance.now();
  if(e?.type==='pointermove'&&!cinemaIdle&&now-cinemaLastMove<1000)return;
  if(e?.type==='pointermove')cinemaLastMove=now;
  cinemaLastActivity=now;
  if(cinemaIdle){
    setCinemaIdle(false);
    if(e?.type==='pointerdown'||e?.type==='keydown'){
      cinemaSuppressClick=now+500;e.preventDefault();e.stopImmediatePropagation();
    }
  }else if(e?.type==='pointerdown')cinemaSuppressClick=0;
  armCinemaIdle();
}
function startCinema(){
  stopCinema();cinemaIndex=0;cinemaLayer=0;cinemaCycles=0;cinemaLastActivity=performance.now();
  const first=document.getElementById('cinemaFrame0');fillCinemaFrame(first,0);if(first)first.className='cinema-frame current';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  cinemaTimer=setInterval(nextCinemaScene,reduced?12000:7200);armCinemaIdle();
}
function stopCinema(){
  if(cinemaTimer!==null){clearInterval(cinemaTimer);cinemaTimer=null;}
  if(cinemaIdleTimer!==null){clearTimeout(cinemaIdleTimer);cinemaIdleTimer=null;}
  setCinemaIdle(false);cinemaSuppressClick=0;
}
document.addEventListener('pointerdown',cinemaActivity,true);
document.addEventListener('pointermove',cinemaActivity,{passive:true});
document.addEventListener('keydown',cinemaActivity,true);
document.addEventListener('wheel',cinemaActivity,{passive:true});
document.addEventListener('click',e=>{if(view==='gate'&&cinemaSuppressClick>performance.now()&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();cinemaSuppressClick=0;}},true);
document.addEventListener('visibilitychange',()=>{if(view==='gate'&&!document.hidden){
  if(performance.now()-cinemaLastActivity>=CINEMA_IDLE_MS)setCinemaIdle(true);else armCinemaIdle();
}});
