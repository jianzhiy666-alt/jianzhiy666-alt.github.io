// Tiny, isolated simulations. No account, messaging, or game service is contacted.
(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hover=matchMedia('(hover:hover) and (pointer:fine)');
  for(const frame of document.querySelectorAll('.simulation')){
    const $=s=>frame.querySelector(s);
    const run=$('.run'), stage=$('.play'), replay=$('.restart');
    const timers=new Set();
    let pinned=false, pending, suppress=false;
    function later(fn,delay) {
      const id=setTimeout(()=>{timers.delete(id);fn()},delay);
      timers.add(id);
    }
    function reset(){
      clearTimeout(pending);
      timers.forEach(clearTimeout);
      timers.clear();
    }
    function hand(){
      const message=$('.hand'), options=$('.moves'), word=message.dataset;
      const button=(name)=>options.querySelector('[data-act="'+name+'"]');
      $('.cards i:last-child').hidden=true;
      message.textContent='AI · · ·';
      options.style.visibility='hidden';
      const ready=()=>{
        message.textContent=word.read+' '+word.turn;
        options.style.visibility='';
      };
      if(reduced.matches)ready();else later(ready,780);
      options.onclick=event=>{
        const move=event.target.dataset.act;
        if(!move)return;
        const paid=move==='bet';
        options.style.visibility='hidden';
        message.textContent='AI · · ·';
        const finish=()=>{
          $('.cards i:last-child').hidden=false;
          message.textContent='AI · '+(paid?word.call+' 20 BB':word.check)+'   /   '+(paid?'460':'420')+' BB';
          replay.focus({preventScroll:true});
        };
        if(reduced.matches)finish();else later(finish,480);
      };
    }
    function clock(){
      const code=$('.sample-code'), seconds=$('.countdown b'), ring=$('circle');
      // A deliberately non-authenticating example, refreshed every 30 seconds.
      let round=-1;
      const origin=performance.now();
      function tick(){
        const time=Math.floor((performance.now()-origin)/1000);
        const remaining=30-time%30;
        if(round!==Math.floor(time/30)){
          round=Math.floor(time/30);
          const digits=String((604381+round*172033)%1000000).padStart(6,'0');
          code.textContent=digits.slice(0,3)+' '+digits.slice(3);
        }
        seconds.textContent=remaining+'s';
        ring.style.strokeDasharray=remaining+' 30';
        later(tick,1000);
      }
      tick();
    }
    function reply(){
      const bubble=$('.messages p:last-child');
      bubble.hidden=!reduced.matches;
      if(bubble.hidden)later(()=>bubble.hidden=false,930);
    }
    function reserve(){
      const btn=$('.book'), label=$('.seats b');
      function display(state){
        btn.setAttribute('aria-pressed',String(state));
        label.textContent=state?'12 / 12 ✓':'11 / 12';
        btn.textContent=state?btn.dataset.cancel:btn.dataset.book;
      }
      display(false);
      btn.onclick=()=>display(btn.getAttribute('aria-pressed')!=='true');
    }
    function start(){
      reset();
      stage.hidden=false;
      run.textContent='× '+run.dataset.stop;
      run.setAttribute('aria-expanded','true');
      ({poker:hand,totp:clock,chat:reply,gym:reserve})[frame.dataset.kind]();
    }
    function stop(){
      reset();
      pinned=false;
      stage.hidden=true;
      run.setAttribute('aria-expanded','false');
      run.textContent='▶ '+run.dataset.start;
    }
    run.hidden=false;
    run.onclick=()=>{
      if(!stage.hidden){suppress=true;stop();return;}
      pinned=true;start();
      if(!hover.matches){
        const r=frame.getBoundingClientRect();
        if(r.top<document.querySelector('.site-header').offsetHeight || r.bottom>innerHeight)
          frame.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
      }
    };
    frame.addEventListener('click',e=>{
      if(e.target===frame||e.target.tagName==='IMG')run.click();
    });
    replay.onclick=start;
    stage.addEventListener('pointerdown',()=>pinned=true);
    frame.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!stage.hidden){
        suppress=true;stop();run.focus({preventScroll:true});
      }
    });
    frame.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse'||!hover.matches||reduced.matches||pinned||suppress)return;
      pending=setTimeout(()=>{if(stage.hidden&&!run.matches(':hover'))start();},450);
    });
    frame.addEventListener('pointerleave',()=>{
      clearTimeout(pending);
      suppress=false;
      if(!pinned&&!stage.contains(document.activeElement))stop();
    });
    frame.addEventListener('focusout',e=>{
      if(!frame.contains(e.relatedTarget)&&!pinned&&!frame.matches(':hover'))stop();
    });
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting&&!stage.hidden&&!frame.contains(document.activeElement))stop();
    }).observe(frame);
    addEventListener('pagehide',stop);
  }
})();
