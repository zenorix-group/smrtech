document.documentElement.classList.add('js');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bar=document.querySelector('nav.bar');
const bg=document.querySelector('.burger'),lk=document.querySelector('.links');
function setMenu(open){
  bar.classList.toggle('menu-open',open);
  document.body.classList.toggle('menu-active',open);
  lk.classList.toggle('open',open);
  bg.setAttribute('aria-expanded',String(open));
}
setMenu(false);
bg.addEventListener('click',()=>setMenu(!lk.classList.contains('open')));
lk.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
matchMedia('(max-width:1000px)').addEventListener('change',()=>setMenu(false));

// Keep every Explore link reachable when the cards are taller than the viewport.
const stack=document.querySelector('.service-panels');
if(stack){
  const panels=[...stack.querySelectorAll('.panel')];
  function fitPanels(){
    stack.classList.toggle('no-stack',panels.some((panel,i)=>
      panel.offsetHeight+92+i*18+16>innerHeight));
  }
  const sizes=new ResizeObserver(fitPanels);
  panels.forEach(panel=>sizes.observe(panel));
  addEventListener('resize',fitPanels);
  fitPanels();
}

// entrance on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv,.clip').forEach(el=>io.observe(el));

// statement text: split into words that light up as the reader scrolls
const scrub=document.querySelector('.scrub');let words=[];
if(scrub&&!calm){
  scrub.innerHTML=scrub.textContent.trim().split(/\s+/).map(w=>'<span>'+w+'</span>').join(' ');
  words=[...scrub.children];
}
const par=calm?[]:[...document.querySelectorAll('[data-par]')];

function frame(){
  bar.classList.toggle('s',scrollY>40);
  const vh=innerHeight;
  if(words.length){
    const r=scrub.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));
    const n=Math.round(p*words.length);
    words.forEach((w,i)=>w.classList.toggle('on',i<n));
  }
  par.forEach(el=>{
    const r=el.parentElement.getBoundingClientRect();
    if(r.bottom<0||r.top>vh)return;
    const p=(r.top+r.height/2-vh/2)/vh;
    el.style.transform='translate3d(0,'+(p*+el.dataset.par).toFixed(1)+'px,0)';
  });
}
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{frame();tick=false})}},{passive:true});
addEventListener('resize',frame);frame();

// contact form opens the visitor's email app, addressed to sales
const f=document.querySelector('form');
f&&f.addEventListener('submit',e=>{
  e.preventDefault();const d=new FormData(f);
  const body=`Name: ${d.get('name')}\nCompany: ${d.get('company')}\nPhone: ${d.get('phone')}\nRequest: ${d.get('request')}\n\n${d.get('message')}`;
  location.href='mailto:sales@smrtechsa.com?subject='+encodeURIComponent('Enquiry: '+d.get('request'))+'&body='+encodeURIComponent(body);
});
