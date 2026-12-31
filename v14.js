/* V14: سحب النرد إلى الأعلى لرميه */
let dieY=null;
document.addEventListener('pointerdown',e=>{dieY=e.target.closest('.ludo-die[data-action]')?e.clientY:null;});
document.addEventListener('pointerup',e=>{if(dieY!==null&&dieY-e.clientY>30)ludoRoll();dieY=null;});
