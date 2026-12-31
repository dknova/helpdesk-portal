(()=>{
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
document.documentElement.classList.add('motion');
const bar=document.createElement('div');bar.className='scrollbar';document.body.append(bar);
const prog=()=>bar.style.scale=`${Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))} 1`;
addEventListener('scroll',prog,{passive:true});prog();
const count=n=>{const end=+n.textContent;if(!end)return;const t0=performance.now();let last=n.textContent;
 const tick=now=>{if(n.textContent!==last)return;const k=Math.min(1,(now-t0)/900);last=n.textContent=String(Math.round(end*(1-(1-k)**3)));if(k<1)requestAnimationFrame(tick)};
 last=n.textContent='0';requestAnimationFrame(tick)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');e.target.querySelectorAll('#total,#split strong').forEach(count)}),{rootMargin:'0px 0px -40px'});
document.querySelectorAll('main>section:not(.hero)>*,main>footer,.hero>.chips').forEach(n=>{n.classList.add('rise');io.observe(n)});
const list=document.querySelector('#list');
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!list.classList.contains('seen')){list.classList.add('seen');
 [...list.children].forEach((r,n)=>r.animate([{opacity:0,transform:'translateX(-60px)'},{opacity:1,transform:'none'}],{duration:500,delay:Math.min(n,4)*180,easing:'ease-out',fill:'backwards'}))}
 else if(!e.isIntersecting&&e.intersectionRatio===0)list.classList.remove('seen')}),{rootMargin:'0px 0px -80px'}).observe(list);
})();
