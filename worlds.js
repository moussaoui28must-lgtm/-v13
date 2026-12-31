// Original illustrated scenery. Each location has its own palette and silhouettes.
const worldSpecs={
  tap:['#211d41','#57366d','#17152c','#cc83ed','arcade'],
  memory:['#173832','#426c55','#122e29','#a4d6a2','forest'],
  math:['#342333','#805144','#2a202b','#eeb787','library'],
  order:['#243653','#658ca4','#192b46','#ace5f2','ice'],
  color:['#402447','#9b567b','#29203f','#f3a4c6','paint'],
  reaction:['#202b48','#4c6581','#19243d','#a4f0cc','aurora'],
  timing:['#3d3026','#806144','#282331','#f3d381','observatory'],
  maze:['#142b30','#285353','#112526','#7ad3b0','cavern'],
  sum:['#263927','#59724a','#192e24','#c2df85','garden'],
  mosaic:['#492b2a','#a8674b','#33232b','#f4bd75','mosaic'],
};
const worldCache=new Map();
function worldScene(id){
  if(worldCache.has(id))return worldCache.get(id);
  const [sky,horizon,ground,glow,kind]=worldSpecs[id]||worldSpecs.tap;
  let seed=Array.from(id).reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,127);
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const range=(a,b)=>a+rand()*(b-a);
  let scenery='';
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const circle=(x,y,r,c,opacity=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${opacity}"/>`;
  const path=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
  const peak=(x,y,w,h,c)=>path(`M${x} ${y}l${w/2} -${h} ${w/2} ${h}Z`,c);
  for(let n=0;n<100;n++)scenery+=circle(range(0,1440),range(0,440),range(.5,2),glow,range(.15,.65));
  scenery+=`<circle cx="${kind==='dunes'?250:1130}" cy="200" r="115" fill="url(#halo)"/>`;
  if(['arcade','neon'].includes(kind)){
    for(let layer=0;layer<2;layer++){
      let x=-20;
      while(x<1460){
        const w=range(45,105),h=range(70,250)*(layer?1:.7),y=520-h+layer*30;
        scenery+=rect(x,y,w,h+30,layer?ground:sky,3);
        scenery+=rect(x+3,y,3,h,glow,1);
        for(let yy=y+14;yy<510;yy+=19)for(let xx=x+13;xx<x+w-8;xx+=18)if(rand()>.35)scenery+=rect(xx,yy,7,3,glow,1);
        if(rand()>.6)scenery+=rect(x+w/2,y-18,3,18,glow);
        x+=w+range(4,13);
      }
    }
  }else if(kind==='dunes'||kind==='paint'){
    for(let n=0;n<5;n++){
      const y=350+n*52;
      scenery+=path(`M0 ${y} Q220 ${y-100} 460 ${y+4} T950 ${y-12} T1440 ${y+2} V820 H0Z`,n%2?ground:horizon,`opacity="${.32+n*.12}"`);
    }
    if(kind==='paint')for(let n=0;n<23;n++){
      const x=range(0,1440),y=range(80,400);
      scenery+=circle(x,y,range(6,24),glow,.23)+circle(x+22,y-15,4,glow,.5);
    }
    if(kind==='dunes')for(const x of [55,1240,1360]){
      scenery+=path(`M${x} 535q14-74 8-132l10-4q10 71-4 136Z`,ground);
      scenery+=path(`M${x+12} 405q-40-46-71-8 38-8 71 8q25-56 69-25-35 0-69 25q-36-10-52 30 30-18 52-30Z`,ground);
    }
  }else if(['forest','garden','lantern'].includes(kind)){
    for(let n=0;n<40;n++){
      const x=range(-35,1470),y=range(410,570),h=range(48,150);
      scenery+=rect(x-3,y-h*.4,6,h*.4,ground);
      if(kind==='forest')scenery+=peak(x-29,y-h*.2,58,h*.8,ground)+peak(x-22,y-h*.5,44,h*.6,horizon);
      else{
        scenery+=circle(x,y-h*.6,range(13,29),ground)+circle(x+8,y-h*.7,6,glow,.75);
        if(kind==='lantern')scenery+=`<path d="M${x} ${y-h*.6}v-30" stroke="${glow}" opacity=".6"/>`+rect(x-8,y-h*.6-42,16,17,glow,5);
        if(kind==='garden')scenery+=circle(x-7,y-h*.68,4,glow,.8);
      }
    }
  }else if(['ice','cavern','geode'].includes(kind)){
    for(let n=0;n<32;n++){
      const x=range(-60,1450),y=range(440,570),w=range(40,150),h=range(65,250);
      if(kind==='ice')scenery+=peak(x,y,w,h,ground)+path(`M${x+w*.5} ${y-h}l${w*.22} ${h*.44}-${w*.22} -${h*.13}-${w*.19} ${h*.15}Z`,glow,'opacity=".45"');
      else scenery+=path(`M${x} ${y}l${w*.2} -${h*.72} ${w*.42} -${h*.28} ${w*.38} ${h*.3} -${w*.18} ${h*.7}Z`,n%2?ground:horizon)+path(`M${x+w*.62} ${y-h}l${w*.38} ${h*.3}-${w*.18} ${h*.7}Z`,glow,'opacity=".25"');
    }
    if(kind==='cavern')for(let n=0;n<24;n++){const x=range(0,1440);scenery+=path(`M${x} 0h55l-25 ${range(30,150)}Z`,ground);}
  }else if(kind==='library'||kind==='mosaic'){
    for(let x=0;x<1440;x+=100){
      const y=range(250,350);
      scenery+=rect(x,y,89,560-y,ground,9)+rect(x+5,y+5,79,550-y,horizon,6);
      if(kind==='library'){
        for(let row=0;row<3;row++){
          const yy=y+12+row*65;
          for(let k=0;k<5;k++)scenery+=rect(x+9+k*14,yy+range(0,12),10,45, k%2?glow:sky,2);
          scenery+=rect(x+5,yy+51,79,5,ground);
        }
      }else for(let yy=y+9;yy<550;yy+=21)for(let xx=x+9;xx<x+76;xx+=21)
        scenery+=path(`M${xx+8} ${yy}l8 8-8 8-8-8Z`,rand()>.5?glow:sky,'opacity=".65"');
    }
  }else if(kind==='aurora'){
    for(let n=0;n<5;n++)scenery+=path(`M0 ${130+n*42}Q300 ${-10+n*35} 650 ${160+n*28}T1440 ${70+n*45}v32Q900 ${260+n*23} 640 ${192+n*28}T0 ${165+n*42}Z`,glow,`opacity="${.07+n*.025}"`);
    for(let x=0;x<1440;x+=70)scenery+=peak(x,555,range(90,180),range(40,120),ground);
  }else if(kind==='observatory'){
    for(const x of [80,1130]){
      scenery+=rect(x,385,220,150,ground,5)+`<path d="M${x} 385a110 110 0 0 1 220 0Z" fill="${horizon}"/>`;
    scenery+=`<path d="M${x+110} 275q-48 40-48 110m48-110q48 40 48 110" fill="none" stroke="${glow}" opacity=".5" stroke-width="4"/>`;
    }
    scenery+=`<circle cx="740" cy="180" r="100" fill="none" stroke="${glow}" opacity=".3" stroke-width="2"/><ellipse cx="740" cy="180" rx="150" ry="35" fill="none" transform="rotate(-20 740 180)" stroke="${glow}" opacity=".4"/>`;
  }
  scenery+=path('M0 560Q240 515 470 558T940 548T1440 542V820H0Z',ground);
  for(let n=0;n<9;n++)scenery+=`<path d="M0 ${578+n*28}Q360 ${550+n*27} 720 ${576+n*28}T1440 ${567+n*28}" fill="none" stroke="${glow}" stroke-opacity=".13"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".6" stop-color="${horizon}"/><stop offset="1" stop-color="${ground}"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
    <path d="M0 0h1440v820H0Z" fill="url(#sky)"/>${scenery}</svg>`;
  const result='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  worldCache.set(id,result);return result;
}
