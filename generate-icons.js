// Generate the app icons using only Node's built-in modules.
const fs=require('node:fs'), zlib=require('node:zlib');
const table=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
function crc(buf){let c=0xffffffff;for(const b of buf)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,data){
  const t=Buffer.from(type), out=Buffer.alloc(data.length+12);
  out.writeUInt32BE(data.length,0);t.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([t,data])),8+data.length);return out;
}
function pixel(x,y){
  let c=[105+Math.round(20*(1-y)),70+Math.round(14*(1-y)),205+Math.round(22*(1-y))];
  const ellipse=(cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  const body=ellipse(.5,.46,.25,.145)||ellipse(.32,.52,.105,.15)||ellipse(.68,.52,.105,.15);
  const notch=ellipse(.5,.69,.13,.13);
  if(body&&!notch)c=[255,250,235];
  if((Math.abs(x-.34)<.025&&Math.abs(y-.46)<.075)||(Math.abs(x-.34)<.075&&Math.abs(y-.46)<.025))c=[105,70,205];
  if(ellipse(.65,.43,.027,.027)||ellipse(.71,.49,.027,.027))c=[105,70,205];
  return c;
}
for(const size of [192,512]){
  const raw=Buffer.alloc((size*3+1)*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const sums=[0,0,0];
    for(const dy of [.25,.75])for(const dx of [.25,.75]){
      const c=pixel((x+dx)/size,(y+dy)/size);for(let k=0;k<3;k++)sums[k]+=c[k];
    }
    const offset=y*(size*3+1)+1+x*3;for(let k=0;k<3;k++)raw[offset+k]=Math.round(sums[k]/4);
  }
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=2;
  fs.writeFileSync('icon-'+size+'.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
