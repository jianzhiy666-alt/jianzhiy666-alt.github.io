// The two surviving letters are part of the name, so their positions follow the live font.
(() => {
  const header = document.querySelector('.site-header');
  const mark = header.querySelector('.signature');
  const a = mark.querySelector('.first-a'), i = mark.querySelector('.last-i');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const picture = document.querySelector('.panorama');
  const toc = document.querySelector('.contents');
  const chapters = toc ? Array.from(toc.querySelectorAll('a'), el => document.querySelector(el.hash)) : [];
  const dark = document.querySelectorAll('.dark-rail,.colophon');
  const smooth = t => (t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));
  let pending=false, bleed=0, end=240, previous=-1, previousSection=-1;
  let wordProgress=null, prevTime=0;
  function update(now) {
    pending=false;
    const scroll=Math.max(0,scrollY);
    const target=Math.min(1,scroll/Math.min(end,225));
    if(reduce.matches)wordProgress=+(scroll>110);
    else if(wordProgress===null||Math.abs(target-wordProgress)<.0005)wordProgress=target;
    else {
      wordProgress+=(target-wordProgress)*(1-Math.exp(-Math.min(34,now-prevTime)/67));
      frame();
    }
    prevTime=now;
    const p=wordProgress;
    if(p!==previous){
      const travel = smooth((p-.29)/.71);
      const fade = 1-smooth((p-.02)/.34);
      mark.style.setProperty('--fade',fade);
      mark.style.setProperty('--travel',travel);
      header.classList.toggle('compact',p>.95);
      previous=p;
    }
    if(picture){
      const progress=reduce.matches?0:smooth(scroll/end);
      picture.style.setProperty('--bleed',bleed*progress+'px');
      picture.style.setProperty('--crop',progress);
    }
    const edge=header.offsetHeight;
    const launcher=document.querySelector('.guide');
    if(launcher && picture) {
      const byline=picture.parentElement.querySelector('.byline').getBoundingClientRect();
      launcher.classList.toggle('near-links', byline.top<innerHeight && byline.bottom>innerHeight-92);
    }
    header.classList.toggle('on-ink',[...dark].some(el=>{
      const r=el.getBoundingClientRect();
      return r.top<edge*.6 && r.bottom>edge*.6;
    }));
    if(toc){
      let active=0;
      chapters.forEach((el,n)=>{if(el.getBoundingClientRect().top<edge+100)active=n;});
      if(innerHeight+scroll>=document.documentElement.scrollHeight-12)active=chapters.length-1;
      if(active!==previousSection) {
        const links=toc.querySelectorAll('nav a');
        links.forEach((link,n)=>n===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
        toc.querySelector('summary span').textContent=links[active].firstChild.textContent;
        toc.querySelector('summary b').textContent=links[active].lastChild.textContent;
        previousSection=active;
      }
    }
  }
  function frame(){
    if(!pending){pending=true;requestAnimationFrame(update);}
  }
  function measure(){
    a.style.setProperty('--dx',-a.offsetLeft+'px');
    i.style.setProperty('--dx',a.offsetWidth-i.offsetLeft+1+'px');
    document.documentElement.style.setProperty('--bar',header.offsetHeight+'px');
    if(picture){
      bleed=picture.parentElement.getBoundingClientRect().left;
      end=Math.max(120,picture.getBoundingClientRect().top+scrollY-header.offsetHeight);
    }
    frame();
  }
  addEventListener('scroll',frame,{passive:true});
  addEventListener('resize',measure);
  addEventListener('pageshow',measure);
  reduce.addEventListener('change',measure);
  document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(mark);
  measure();
  if(toc){
    document.addEventListener('click',e=>{if(!toc.contains(e.target)||e.target.closest('a'))toc.open=false;});
    toc.addEventListener('keydown',e=>{if(e.key==='Escape'){toc.open=false;toc.querySelector('summary').focus();}});
  }
  // A plate over the print. Grid points shift in the direction of the eye.
  if(picture) {
    const canvas=picture.querySelector('canvas'), ctx=canvas.getContext('2d');
    const motion=picture.querySelector('.motion');
    let running=!reduce.matches,visible=false,timer=0,last=0,phase=0,w=0,h=0;
    let x=0,y=0,tx=0,ty=0;
    picture.addEventListener('pointermove',event=>{
      if(event.pointerType!=='mouse'||!running||reduce.matches)return;
      const r=canvas.getBoundingClientRect();
      tx=((event.clientX-r.left)/r.width-.5)*62;
      ty=((event.clientY-r.top)/r.height-.5)*42;
    });
    picture.addEventListener('pointerleave',()=>{tx=ty=0;});
    const draw=()=>{
      const small=matchMedia('(max-width:680px)').matches;
      const sheet=small?610:1320;
      const width=Math.min(sheet,560*w/h);
      const x0=(small?480:0)+(sheet-width)/2;
      const height=Math.min(560,sheet*h/w);
      ctx.setTransform(w/width,0,0,h/height,-x0*w/width,(height-560)*h/(2*height));
      ctx.clearRect(x0,(560-height)/2,width,height);
      ctx.strokeStyle=ctx.fillStyle='#171818';
      ctx.lineWidth=small?1.75:1.35;
      const focus=small?544:344;
      x+=(tx-x)*.15;
      y+=(ty-y)*.15;
      const theta=phase*.4, cx=focus+x+17*Math.sin(theta), cy=213+y+30*Math.cos(theta*.83);
      const warp=(x,y)=>{
        const distance=Math.hypot(x-cx,y-cy);
        const k=1+.3*Math.sin(theta*1.26-distance/89)*Math.exp(-distance*distance/47000);
        return [cx+(x-cx)*k,cy+(y-cy)*k];
      };
      const trace=(x1,y1,x2,y2)=>{
        ctx.beginPath();
        for(let n=0;n<=90;n++){
          const t=n/90;
          ctx.lineTo(...warp(x1+(x2-x1)*t,y1+(y2-y1)*t));
        }
        ctx.stroke();
      };
      for(let m=0;m<7;m++){
        const y=50+66*m;
        const x=49+78*m;
        if(m<6)trace(-100,y,570-12*m*m+26*Math.sin(theta*1.6+m*.54),y);
        trace(x,-90,x,401-m*m*7+19*Math.cos(theta*1.73+m*.54));
      }
      function circle(x,y,r,solid=false){
        ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);if(solid)ctx.fill();else ctx.stroke();
      }
      const radius=72+9*Math.sin(theta*2);
      circle(cx,cy,radius);circle(cx,cy,7,true);
      circle(...warp(127,314),5,true);circle(...warp(517,50),5,true);
      const phi=Math.atan2(280-cy,778-cx);
      ctx.setLineDash([4,5]);ctx.lineDashOffset=-phase*6;
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(778,280);ctx.stroke();ctx.setLineDash([]);
      circle(778,280,4.5,true);
      circle(cx+radius*Math.cos(phi),cy+radius*Math.sin(phi),4,true);
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(638+28*Math.sin(theta),-12);ctx.stroke();
    };
    function loop(now){
      timer=0;
      if(!visible||!running||document.hidden)return;
      if(now-last>=32){
        phase+=Math.min(.08,(now-last)*.001);last=now;
        draw();
      }
      timer=requestAnimationFrame(loop);
    }
    function sync(){
      if(timer)cancelAnimationFrame(timer);
      motion.dataset.still=String(!running);
      motion.setAttribute('aria-label',running?motion.dataset.pause:motion.dataset.play);
      if(running&&visible&&!document.hidden){last=performance.now();timer=requestAnimationFrame(loop);}
    }
    motion.hidden=false;
    const caption=picture.querySelector('.folio-tag');
    new ResizeObserver(()=>picture.style.setProperty('--caption',caption.offsetWidth+'px')).observe(caption);
    motion.onclick=()=>{running=!running;sync();};
    document.addEventListener('visibilitychange',sync);
    reduce.addEventListener('change',()=>{running=!reduce.matches;x=y=tx=ty=0;sync();draw();});
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(picture);
    new ResizeObserver(([{contentRect:r}])=>{
      const scale=Math.min(devicePixelRatio,1.65);
      w=canvas.width=Math.round(r.width*scale);
      h=canvas.height=Math.round(r.height*scale);
      if(w&&h)draw();
    }).observe(canvas);
  }

  document.querySelectorAll('.rail').forEach(rail=>{
    const items=rail.querySelectorAll('.feature');
    if(items.length<2)return;
    let current=0;
    const step=n=>{
      items[current].hidden=true;
      current=(current+n+items.length)%items.length;
      items[current].hidden=false;
      rail.querySelector('.paging span').textContent=[current+1,items.length].map(v=>String(v).padStart(2,'0')).join(' / ');
    };
    rail.querySelectorAll('button').forEach(btn=>btn.onclick=()=>step(+btn.dataset.step));
    rail.addEventListener('keydown',ev=>{
      if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
        ev.preventDefault();
        const wasLink=ev.target.closest('a');
        step(ev.key==='ArrowLeft'?-1:1);
        if(wasLink)items[current].focus({preventScroll:true});
      }
    });
    let start=null;
    rail.addEventListener('touchstart',e=>{start=e.touches[0];},{passive:true});
    rail.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      if(Math.abs(dx)>Math.max(45,1.6*Math.abs(dy)))step(dx<0?1:-1);
      start=null;
    });
  });
  const dialog=document.querySelector('#index-dialog');
  const search=dialog.querySelector('input');
  const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  function filter(){
    const term=normalize(search.value);
    let hits=0;
    dialog.querySelectorAll('section').forEach(group=>{
      const label=normalize(group.querySelector('h3').textContent);
      group.querySelectorAll('a').forEach(link=>{
        link.hidden=!(label+normalize(link.textContent)).includes(term);
        if(!link.hidden)hits++;
      });
      group.hidden=!group.querySelector('a:not([hidden])');
    });
    dialog.querySelector('p').hidden=!!hits;
  }
  const open=()=>{search.value='';filter();dialog.showModal();search.focus();};
  document.querySelector('.lookup').onclick=open;
  search.oninput=filter;
  search.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();dialog.querySelector('a:not([hidden])')?.click();}
  };
  dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close();};
  dialog.addEventListener('close',()=>{search.value='';filter();});
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){
      e.preventDefault();open();
    }
  });
})();
