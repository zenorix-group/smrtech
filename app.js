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
// tapping the dimmed area beside the drawer closes it
bar.addEventListener('click',e=>{if(e.target===bar||e.target.classList.contains('wrap'))setMenu(false)});
lk.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
matchMedia('(max-width:1000px)').addEventListener('change',()=>setMenu(false));

// Tall cards scroll until their bottom edge is visible before they stick.
const stack=document.querySelector('.service-panels');
if(stack){
  const sizes=new ResizeObserver(entries=>{
    for(const {target} of entries){
      target.style.setProperty('--card-height',target.offsetHeight+'px');
    }
  });
  stack.querySelectorAll('.panel').forEach(panel=>sizes.observe(panel));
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

/* mobile: the section holds still while page scroll moves its photos from first to last */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var small=matchMedia('(max-width:600px)'),list=[];
  [['about','.vcards'],['elv','.shots']].forEach(function(c){
    var sec=document.getElementById(c[0]),row=sec&&sec.querySelector(c[1]);
    if(!row)return;
    var track=document.createElement('div');
    sec.parentNode.insertBefore(track,sec);track.appendChild(sec);
    list.push({id:c[0],sec:sec,row:row,track:track,top:0,dist:0});
  });
  /* layout position, ignoring the rise-in animation */
  function pageTop(el){var y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y}
  function move(){
    if(!small.matches)return;
    list.forEach(function(o){
      var done=o.top-o.track.getBoundingClientRect().top;
      /* short pause on the first and last photo */
      var p=Math.min(1,Math.max(0,(done-100)/(o.dist-200)));
      o.row.scrollLeft=p*(o.row.scrollWidth-o.row.clientWidth);
    });
  }
  function size(){
    var h=innerHeight;
    list.forEach(function(o){
      if(!small.matches){o.sec.style.position=o.sec.style.top=o.track.style.height='';return}
      var secTop=pageTop(o.sec),inRow=pageTop(o.row)-secTop;
      /* ELV: heading sits under the menu bar. About: photos sit at the bottom, text above */
      var head=o.id==='elv'&&o.sec.querySelector('.cat-h');
      o.top=head?84-(pageTop(head)-secTop):h-o.row.offsetHeight-24-inRow;
      o.dist=(o.row.scrollWidth-o.row.clientWidth)*1.2+200;
      o.sec.style.position='sticky';o.sec.style.top=o.top+'px';
      o.track.style.height=o.sec.offsetHeight+o.dist+'px';
    });
    move();
  }
  var width=innerWidth;
  addEventListener('scroll',move,{passive:true});
  /* phones resize when the address bar hides, so only react to width changes */
  addEventListener('resize',function(){if(innerWidth!==width){width=innerWidth;size()}});
  addEventListener('load',size);
  if(window.ResizeObserver){var ro=new ResizeObserver(size);list.forEach(function(o){ro.observe(o.sec)})}
  size();
  /* menu and jump links go to the start of a held section, not its end */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href*="#"]');
    if(!a||!small.matches||a.pathname!==location.pathname)return;
    list.forEach(function(o){
      if(a.hash!=='#'+o.id)return;
      e.preventDefault();
      scrollTo({top:scrollY+o.track.getBoundingClientRect().top-68,behavior:'smooth'});
    });
  });
})();

/* mobile: show all brands / clients */
[['brands','brands'],['clients','clients']].forEach(function(s){
  var box=document.getElementById(s[0]),btn=box&&box.querySelector('.more');
  if(!btn)return;
  var label=btn.textContent;
  btn.addEventListener('click',function(){
    var open=box.classList.toggle('all');
    btn.setAttribute('aria-expanded',open);
    btn.textContent=open?'Show fewer '+s[1]:label;
    if(!open)box.scrollIntoView();
  });
});

// services page, phones: tap a service to read about it
(function(){
  var lists=document.querySelectorAll('.items');
  if(!lists.length||!window.matchMedia('(max-width:600px)').matches)return;
  lists.forEach(function(ul){
    ul.classList.add('acc');
    ul.querySelectorAll('li').forEach(function(li,i){
      var h=li.querySelector('h3');
      h.setAttribute('role','button');h.tabIndex=0;
      function set(o){li.classList.toggle('open',o);h.setAttribute('aria-expanded',o)}
      set(i===0);
      li.addEventListener('click',function(){set(!li.classList.contains('open'))});
      h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();set(!li.classList.contains('open'))}});
    });
  });
})();
