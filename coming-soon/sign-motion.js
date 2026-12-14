// Preserve static artwork when reduced motion is preferred or images fail.
const hero = document.querySelector('.hero-art');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
async function initializeMotion(){
  if(!hero || preference.matches) return;
  try {
    await Promise.all(Array.from(hero.querySelectorAll('img'), img=>img.decode()));
    if(!preference.matches) hero.classList.add('motion-ready');
  }catch{/* static artwork remains intact */}
}
initializeMotion();
