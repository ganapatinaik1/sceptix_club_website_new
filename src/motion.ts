import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// A tubular trefoil projected into the canvas, with a brushed metal finish.
function knot(canvas: HTMLCanvasElement, signal: AbortSignal, still: boolean) {
 const ctx=canvas.getContext('2d')!;
 const {sin,cos,PI}=Math;
 const points=Array.from({length:320},(_,i)=>{
  const t=2*PI*i/320;
  return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
 });
 const metal=document.createElement('canvas');
 metal.width=metal.height=210;
 const brush=metal.getContext('2d')!;
 const light=brush.createRadialGradient(62,39,0,105,105,105);
 const shades=['#fff','#eee','#666','#171717','#050505','#484848','#aaa','#161616','#777'];
 shades.forEach((v,i)=>light.addColorStop([0,.15,.37,.52,.64,.83,.91,.985,1][i],v));
 brush.fillStyle=light;
 brush.beginPath();brush.arc(105,105,104,0,2*PI);brush.fill();
 brush.strokeStyle='#ffffff99';brush.lineWidth=1.3;brush.stroke();
 let time=0,tx=0,ty=0,rx=0,ry=0,active=true;
 const turn={value:0};
 function draw(_:number,delta:number){
  if(!active)return;
  time+=Math.min(delta,48)*.001;
  rx+=(tx-rx)*.055;ry+=(ty-ry)*.055;
  const a=.36+sin(time*.48)*.43+rx+turn.value;
  const b=.22+cos(time*.41)*.28+ry;
  const roll=time*.125+.26+window.scrollY*.0015;
  ctx.clearRect(0,0,900,900);
  const projected=points.map(([x,y,z])=>{
    const u=x*cos(a)-z*sin(a),v=z*cos(a)+x*sin(a);
    const j=y*cos(b)-v*sin(b),depth=y*sin(b)+v*cos(b);
    const scale=107+depth*4;
    return [450+(u*cos(roll)-j*sin(roll))*scale,450+(u*sin(roll)+j*cos(roll))*scale,depth,scale*.89];
  });
  projected.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,z,r] of projected){
    ctx.globalAlpha=Math.min(1,.91+z*.045);
    ctx.drawImage(metal,x-r,y-r,r*2,r*2);
  }
 }
 draw(0,0);
 const button=canvas.parentElement!;
 if(still){button.disabled=true;return}
 button.disabled=false;
 const observer=new IntersectionObserver(([e])=>active=e.isIntersecting);
 observer.observe(canvas);
 window.addEventListener('pointermove',e=>{
  tx=(e.clientX/innerWidth-.5)*.82;ty=(e.clientY/innerHeight-.5)*.66;
 },{signal});
 button.addEventListener('click',()=>gsap.to(turn,{value:'+='+2*PI,duration:1.65,ease:'power3.inOut',overwrite:true}),{signal});
 gsap.ticker.add(draw);
 signal.addEventListener('abort',()=>{observer.disconnect();gsap.ticker.remove(draw);gsap.killTweensOf(turn)});
}

document.addEventListener('astro:page-load',()=>{
 const media=gsap.matchMedia();
 media.add({animate:'(prefers-reduced-motion: no-preference)',still:'(prefers-reduced-motion: reduce)'},context=>{
  const controller=new AbortController();
  const canvas=document.querySelector<HTMLCanvasElement>('.sculpture canvas');
  const still=!!context.conditions?.still;
  if(canvas)knot(canvas,controller.signal,still);
  if(!still){
   if(canvas){
    gsap.from('.intro > .line,.intro h1 span,.intro p',{y:48,rotationX:-45,transformPerspective:650,autoAlpha:0,stagger:.105,duration:1,ease:'power4.out'});
    gsap.from(canvas,{scale:.62,opacity:0,rotation:-35,duration:1.35,ease:'power3.out'});
    const scrollTrigger={trigger:'.hero',start:'top top',end:'bottom top',scrub:.5};
    gsap.to('.sculpture',{yPercent:35,scale:.78,ease:'none',scrollTrigger});
    gsap.to('.intro',{yPercent:-22,ease:'none',scrollTrigger});
   }
   ScrollTrigger.batch('main h2,.domain,.event,.tile,.pageTitle h1',{
     start:'top 96%',once:true,onEnter:items=>{
      gsap.from(items,{opacity:0,y:45,rotationX:-14,transformPerspective:800,duration:.85,stagger:.075,ease:'power3.out',clearProps:'transform,opacity'});
     }
   });
   document.querySelectorAll<HTMLElement>('a.tile').forEach(card=>{
    card.addEventListener('pointermove',e=>{
     if(e.pointerType==='touch')return;
     const box=card.getBoundingClientRect();
     card.style.transform='perspective(800px) rotateX('+((.5-(e.clientY-box.top)/box.height)*13)+'deg) rotateY('+(((e.clientX-box.left)/box.width-.5)*13)+'deg)';
    },{signal:controller.signal});
    card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'),{signal:controller.signal});
   });
  }
  return ()=>controller.abort();
 });
 document.addEventListener('astro:before-swap',()=>media.revert(),{once:true});
});
