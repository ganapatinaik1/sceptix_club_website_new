import generated from './pip-reactions.json';

const reactions = {
 ...generated,
 down: [
  {text:'Coming with you!',face:'happy',move:'wave'},
  {text:'What’s down here?',face:'curious',move:'tilt'},
  {text:'Next stop…',face:'wink',move:'bounce'},
 ],
 up: [
  {text:'Going up!',face:'stars',move:'hop'},
  {text:'Missed something?',face:'curious',move:'tilt'},
 ],
 rush: [
  {text:'Wheeee!',face:'squint',move:'wobble'},
  {text:'Warp speed!',face:'surprised',move:'float'},
 ],
};

type Cue = keyof typeof reactions;
// Draw the eyes directly in Pip's 40 × 46 coordinate system.
const eyes: Record<string,string> = {
 hearts:'M11 18h1v-1h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z',
 stars:'M14 16h1v2h1v1h2v1h-2v1h-1v2h-1v-2h-1v-1h-2v-1h2v-1h1z',
 dizzy:'M11 16h7v7h-7v-5h5v3h-2v-1h-1v2h4v-5h-6z',
 sleepy:'M11 20h1v1h5v-1h1v2h-1v1h-5v-1h-1z',
 happy:'M11 20h1v-1h1v-1h3v1h1v1h1v2h-2v-1h-1v-1h-1v1h-1v1h-2z',
 surprised:'M13 16h3v1h1v5h-1v1h-3v-1h-1v-5h1z M14 18h1v3h-1z',
 angry:'M11 17h2v1h2v1h2v3h-4v-1h-1v-1h-1z',
 squint:'M12 16h2v1h2v1h2v3h-2v1h-2v1h-2v-2h2v-1h1v-1h-1v-1h-2z',
 curious:'M13 17h3v5h-3z',
 flat:'M11 19h7v2h-7z',
 worried:'M11 19h2v-1h2v-1h2v2h-1v3h-4v-1h-1z',
 confused:'M12 17h5v3h-2v1h-2v-2h2v-1h-3z M13 22h2v1h-2z',
};
const gestures:Record<string,string[]>={
 hop:['scale(1.1,.85)','translateY(-46%) rotate(8deg)','scale(1.1,.9)'],
 bounce:['translateY(-28%)','translateY(0)','translateY(-15%)'],
 wobble:['rotate(-16deg)','rotate(16deg)','rotate(-11deg)','rotate(8deg)'],
 tilt:['rotate(-12deg)','rotate(-12deg)'],nod:['scaleY(.86)','scaleY(1)','scaleY(.91)'],
 squash:['scale(1.18,.75)','scale(.95,1.1)'],float:['translateY(-18%)','translateY(-15%)'],
};

export function personality(pet:HTMLButtonElement){
 const tag=pet.querySelector<HTMLElement>('.caption')!;
 const sprite=pet.querySelector<SVGElement>('.jump')!;
 const [left,right]=pet.querySelectorAll<SVGPathElement>('.expression path');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let clear=0, sleep=0, hold=0, taps=0, lastTap=0, stroke=0;
 let held=false, shaken=false, first=true, asleep=false, carrying=false;
 let prev='', anim:Animation|undefined;
 let pivot=0, sign=0, reversals=0, lastTurn=0;
 let tagWidth=0;
 function align(x:number,y:number){
  if(!tagWidth)return;
  const center=x+pet.offsetWidth/2;
  const shift=Math.max(5+tagWidth/2-center,Math.min(0,innerWidth-5-tagWidth/2-center));
  tag.style.left='calc(50% + '+shift+'px)';
  tag.classList.toggle('below',y<34);
 }
 function react(cue:Cue){
  if(pet.inert)return;
  const variants=reactions[cue].filter(item=>item.text!==prev);
  const item=cue==='welcome' ? reactions.welcome.find(v=>v.text.startsWith('Welcome'))??reactions.welcome[0]
   : variants[Math.floor(Math.random()*variants.length)]??reactions[cue][0];
  prev=item.text;
  tag.textContent=item.text;
  tagWidth=tag.offsetWidth;
  const rect=pet.getBoundingClientRect();
  align(rect.x,rect.y);
  left.setAttribute('d',eyes[item.face==='wink'?'curious':item.face]);
  right.setAttribute('d',eyes[item.face==='wink'||item.face==='confused'?'flat':item.face]);
  pet.dataset.mood=item.face;
  pet.classList.toggle('waving',item.move==='wave');
  anim?.cancel();
  const poses=gestures[item.move];
  if(poses&&!reduced.matches){
   const frames=['none',...poses,'none'].map(transform=>({transform}));
   anim=sprite.animate(frames,{duration:cue==='dizzy'?1100:680,easing:'ease-in-out'});
   if(!tag.classList.contains('below')&&['hop','bounce','float'].includes(item.move)){
    tag.animate(frames.map(({transform})=>({transform:transform.startsWith('translateY')?'translateY(-24px)':'none'})),{duration:680,easing:'ease-in-out'});
   }
  }
  clearTimeout(clear);
  clear=window.setTimeout(()=>{
   pet.classList.remove('waving');
   if(!asleep)delete pet.dataset.mood;
   tag.textContent='';tagWidth=0;
  },cue==='welcome'?3500:2200);
 }
 function activity(){
  if(asleep){asleep=false;delete pet.dataset.mood;react('wake')}
  clearTimeout(sleep);
  sleep=window.setTimeout(()=>{
   if(!pet.inert&&!document.hidden&&!carrying){asleep=true;react('sleep')}
  },45000);
 }
 for(const event of ['pointerdown','keydown','scroll','pointermove'])window.addEventListener(event,activity,{passive:true});
 document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  if(e.target.closest('.hero-logo'))react('spin');
  if(e.target.closest('[data-choice]'))react('filter');
 });
 return {
  align,react,
  arrive(){
   activity();
   const [,page,slug]=location.pathname.split('/');
   react(slug?'detail':page==='projects'||page==='events'||page==='members'?page:first?'welcome':'home');
   first=false;
  },
  stroke(){if(++stroke===16)react('pet')},
  resetStroke(){stroke=0},
  start(){
   carrying=true;
   held=shaken=false;sign=reversals=0;
   hold=window.setTimeout(()=>{held=true;react('hold')},650);
  },
  carry(x:number,started:boolean){
   clearTimeout(hold);
   if(started){pivot=x;react('grab');return}
   if(shaken||Math.abs(x-pivot)<22)return;
   const now=performance.now(), next=Math.sign(x-pivot);
   if(now-lastTurn>430)reversals=0;
   if(sign&&next!==sign)reversals++;
   pivot=x;sign=next;lastTurn=now;
   if(reversals>=3){shaken=true;react('dizzy')}
  },
  release(moved:boolean){
   carrying=false;
   activity();
   clearTimeout(hold);
   if(moved&&!shaken)react('land');
  },
  tap(){
   if(held){held=false;return}
   const now=performance.now();
   taps=now-lastTap<520?taps+1:1;lastTap=now;
   react(taps===1?'hop':taps===2?'love':'spam');
  }
 };
}
