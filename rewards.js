// Cheers and confetti shown after each game.
const CONFETTI=['#eeb55b','#a99be8','#80c799','#e7b0cb','#8bbbe9','#efa38d','#92d5d1','#e9cd79'];
const gameCheers={
  tap:['الأزرار تحتاج استراحة بعد هذه الجولة!','حتى البرق طلب منكما تخفيف السرعة!'],
  memory:['ذاكرتكما تستحق مكاناً في قاعة الأبطال!','المربعات تحاول تذكّر من غلبها!'],
  math:['الآلة الحاسبة رفعت لكما القبعة!','الأرقام لم تجد وقتاً لتلتقط أنفاسها!'],
  order:['الأرقام اصطفت الآن من دون أي احتجاج!','الرقم 9 وصل أخيراً وقال أحسنتم!'],
  color:['الألوان احتفلت بكل ألوان قوس قزح!','الكلمات حاولت خداعكما للمرة الأخيرة!'],
  reaction:['الإشارة الخضراء أعلنت إعجابها بسرعة ردّكما!','الإشارة الحمراء تقول إنها كانت تمزح فقط!'],
  timing:['حتى عقرب الساعة توقف ليتابع الجولة!','المؤشر يتدرّب على العودة في جولة جديدة!'],
  maze:['المستكشف الصغير وجد وقتاً ليرقص فرحاً!','الجواهر سعيدة بزيارة المستكشفين!'],
  sum:['الجواهر ترتب نفسها للجولة القادمة!','قطع الجواهر احتفلت بحساباتكما!'],
  mosaic:['الفسيفساء صارت جاهزة للعرض في المتحف!','الفنان يتفقد اللوحات ويصفق لكما!'],
};
function gameCheer(id){
  const lines=gameCheers[id]||['الجمهور يصفق لكما!'];
  return lines[Math.floor(Math.random()*lines.length)];
}
function zoneCheer(i,id){
  const zone=document.getElementById('zone'+i);
  if(!zone||!zone.appendChild)return;
  zone.querySelector('.zone-cheer')?.remove();
  const label=document.createElement('span');
  label.className='zone-cheer';label.setAttribute('aria-hidden','true');
  label.textContent=gameCheer(id);zone.appendChild(label);
  setTimeout(()=>label.remove(),1500);
}
function celebration(){
  return `<div class="celebration" aria-hidden="true">${Array.from({length:22},(_,i)=>
    `<i style="--x:${(i*37+11)%100}%;--delay:${(i%7)*.09}s;--turn:${(i%2?1:-1)*(150+i*17)}deg;--conf:${CONFETTI[i%CONFETTI.length]}"></i>`).join('')}</div>`;
}
