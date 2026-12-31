/* hold a list and its details on screen, showing one item per scroll step */
(()=>{
const wide=matchMedia('(min-width:861px) and (min-height:560px)'),TOP=92;
const hold=(list,box,noun,q=wide)=>{
 const track=document.createElement('div'),pin=document.createElement('div'),hint=document.createElement('p');
 track.className='ttrack';pin.className='tpin';hint.className='thint';box.before(track);pin.append(hint,box);track.append(pin);
 let last=-1,step=0,on=false,count=-1;
 const rows=()=>[...list.querySelectorAll('button')];
 const label=()=>{const r=rows(),i=r.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  hint.textContent=r.length>1?`${noun} ${i+1} of ${r.length} · ${i<r.length-1?'scroll for the next one':'scroll to continue'}`:''};
 /* shrink a tall panel so that all of it stays visible */
 const fit=()=>{box.style.zoom='';if(!on)return;const room=innerHeight-TOP-48;if(box.offsetHeight>room)box.style.zoom=Math.max(.6,room/box.offsetHeight)};
 const size=()=>{const n=rows().length;on=q.matches&&n>1;track.classList.toggle('on',on);pin.style.minHeight=track.style.height='';fit();
  if(!on)return;pin.style.minHeight=innerHeight-TOP-8+'px';step=innerHeight*.65;track.style.height=pin.offsetHeight+step*n+'px'};
 const scroll=()=>{if(!on)return;const d=TOP-track.getBoundingClientRect().top;if(d<0){last=-1;return}
  const r=rows(),i=Math.min(r.length-1,Math.floor(d/step));if(i===last)return;last=i;
  if(r[i].getAttribute('aria-pressed')!=='true')r[i].click()};
 /* a click by hand moves the page to that item's step */
 list.addEventListener('click',e=>{const b=e.target.closest('button');if(!on||!e.isTrusted||!b)return;const i=rows().indexOf(b);
  requestAnimationFrame(()=>{last=i;scrollTo({top:track.getBoundingClientRect().top+scrollY-TOP+step*(i+.5),behavior:'instant'})})},true);
 new MutationObserver(()=>{label();if(rows().length!==count){count=rows().length;last=-1;size()}else fit()}).observe(list,{childList:true});
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{size();scroll()});
 count=rows().length;label();size()};
const list=document.querySelector('#list'),arts=document.querySelector('#articles');
hold(list,list.closest('.two'),'Ticket',matchMedia('(min-height:560px)'));
hold(arts,arts.closest('.kbx'),'Article',matchMedia('(min-height:560px)'));
})();
