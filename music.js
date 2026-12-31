// Original, quiet generative background music. Audio starts after a user gesture.
let musicContext=null,musicMaster=null,musicTimer=null,musicNext=0,musicStep=0,musicUnlocked=false;
const musicChords=[[48,55,62,64],[45,52,59,60],[53,60,67,69],[43,50,57,62]];
const musicMelody=[0,2,null,3,null,2,1,null,2,null,3,2,null,1,null,2];
const midiHz=n=>440*2**((n-69)/12);
function musicVoice(note,at,duration,level,type){
  if(!musicContext||!musicMaster)return;
  const osc=musicContext.createOscillator(),gain=musicContext.createGain();
  osc.type=type;osc.frequency.setValueAtTime(midiHz(note),at);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(level,at+(type==='sine'?.28:.025));
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(gain);gain.connect(musicMaster);osc.onended=()=>{osc.disconnect();gain.disconnect();};
  osc.start(at);osc.stop(at+duration+.03);
}
function scheduleMusic(){
  if(!musicContext||!musicMaster)return;
  const stepSeconds=60/76/2;
  if(musicNext<musicContext.currentTime)musicNext=musicContext.currentTime+.08;
  while(musicNext<musicContext.currentTime+.55){
    const bar=Math.floor(musicStep/8),step=musicStep%8,chord=musicChords[bar%4],at=musicNext;
    if(step===0){musicVoice(chord[0],at,2.8,.055,'sine');musicVoice(chord[1],at,2.7,.025,'sine');}
    if(step%2===0){const choice=musicMelody[(bar*4+step/2)%musicMelody.length];
      if(choice!==null)musicVoice(chord[choice]+12,at,1.05,.06,'triangle');}
    if(step===3||step===7)musicVoice(chord[(bar+step)%3]+12,at,.65,.024,'sine');
    musicNext+=stepSeconds;musicStep=(musicStep+1)%32;
  }
}
function syncMusic(){
  if(!musicUnlocked||!musicContext||!musicMaster)return;
  const on=saved.music!==false&&!document.hidden;
  const volume=Math.max(0,Math.min(100,Number(saved.musicVolume??45)||0))/100;
  musicMaster.gain.setTargetAtTime(on?volume*.7:0,musicContext.currentTime,.08);
  if(on&&!musicTimer){musicNext=musicContext.currentTime+.1;musicStep=0;scheduleMusic();musicTimer=setInterval(scheduleMusic,200);}
  if(!on&&musicTimer){clearInterval(musicTimer);musicTimer=null;}
}
function unlockMusic(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!musicContext){musicContext=new AC();musicMaster=musicContext.createGain();musicMaster.gain.value=0;musicMaster.connect(musicContext.destination);}
    if(musicContext.state==='suspended')musicContext.resume().catch(()=>{});
    musicUnlocked=true;syncMusic();
  }catch{}
}
document.addEventListener('pointerdown',unlockMusic,{passive:true});
document.addEventListener('keydown',unlockMusic);
document.addEventListener('visibilitychange',syncMusic);
