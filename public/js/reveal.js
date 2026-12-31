(()=>{const s=document.getElementById('split');if(!s||!window.IntersectionObserver)return;s.classList.add('wait');
new IntersectionObserver(([e])=>{if(e.intersectionRatio>=.5)s.classList.remove('wait');else if(!e.isIntersecting)s.classList.add('wait')},{threshold:[0,.5]}).observe(s)})();
