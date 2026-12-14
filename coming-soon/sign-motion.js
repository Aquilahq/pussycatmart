// Preserve the static original if images fail or reduced motion is preferred.
const hero = document.querySelector('.hero-art');
const motionToggle = hero?.querySelector('.motion-toggle');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
async function initializeMotion(){
  if(!hero || !motionToggle || preference.matches) return;
  try {
    await Promise.all(Array.from(hero.querySelectorAll('img'), img=>img.decode()));
    if(preference.matches)return;
    hero.classList.add('motion-ready');
    motionToggle.hidden=false;
    motionToggle.addEventListener('click',()=>{
      const paused=hero.classList.toggle('motion-paused');
      motionToggle.textContent=paused?'Resume animation':'Pause animation';
      motionToggle.setAttribute('aria-pressed',String(paused));
    });
  }catch{/* static artwork remains intact */}
}
initializeMotion();
