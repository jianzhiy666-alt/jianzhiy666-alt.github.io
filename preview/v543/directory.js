(() => {
  // Each primary link remains a direct route. Its neighbouring disclosure opens the chapter list.
  const groups = Array.from(document.querySelectorAll('.branch'));
  const pointer = matchMedia('(hover:hover) and (pointer:fine)');
  let current, timer, pinned;
  function show(group) {
    clearTimeout(timer);
    if(group!==current)pinned=null;
    current = group;
    groups.forEach(g => {
      g.querySelector('button').setAttribute('aria-expanded', String(g===group));
      g.querySelector('.branch-menu').hidden = g!==group;
    });
  }
  groups.forEach(group => {
    const trigger = group.querySelector('button');
    const links = [...group.querySelectorAll('.branch-menu a')];
    group.addEventListener('pointerenter', e => {
      if(pointer.matches && e.pointerType==='mouse') show(group);
    });
    group.addEventListener('pointerleave', () => {
      if (current===group && pinned!==group && !group.contains(document.activeElement)) timer=setTimeout(()=>show(null),150);
    });
    group.addEventListener('focusout',e=>{
      if(current===group && !group.contains(e.relatedTarget)) show(null);
    });
    trigger.onclick = () => {
      if(pinned===group)show(null);
      else {show(group);pinned=group;}
    };
    group.addEventListener('keydown', e => {
      if(e.key==='Escape'){show(null);trigger.focus();return;}
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      show(group);
      const pos=links.indexOf(e.target), n=links.length;
      links[pos<0 ? (e.key==='ArrowDown'?0:n-1) : (pos+(e.key==='ArrowDown'?1:n-1))%n].focus();
    });
  });
  document.addEventListener('pointerdown',e=>{if(current && !current.contains(e.target))show(null);});
  document.addEventListener('click',e=>{if(e.target.closest('.branch-menu a'))show(null);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'||(e.key==='k'&&(e.ctrlKey||e.metaKey)))show(null);});
  addEventListener('scroll',()=>{if(current&&!current.contains(document.activeElement)) show(null);},{passive:true});
  const library=document.querySelector('.paper-library');
  if(library) {
    const grid=library.querySelector('.records'), list=library.querySelector('.records-long');
    const filter=library.querySelector('.filter'), layout=library.querySelector('.display-mode');
    const input=library.querySelector('input'), count=library.querySelector('output');
    const keys={tone:'tone-matters',mh:'metahuman',momat:'momat',judge:'llm-judge'};
    const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
    const rows=Array.from(grid.children,small=>{
      const key=small.dataset.paperKey;
      const full=document.getElementById(keys[key]);
      return {key,small,full,all:clean(small.textContent+full.textContent)};
    });
    function render() {
      const isList=layout.value!=='gallery';
      list.classList.toggle('abridged',layout.value==='list');
      const term=clean(input.value);
      let visible=0;
      for (const row of rows) {
        const match=(!filter.value||filter.value===row.key)&&row.all.includes(term);
        row.small.hidden=row.full.hidden=!match;
        if (match) visible++;
      }
      grid.hidden=isList||!visible;
      list.hidden=!isList||!visible;
      count.value=String(visible).padStart(2,'0');
      library.querySelector('.no-results').hidden=visible!==0;
    }
    [input,filter,layout].forEach(el=>el.addEventListener('input',render));
    function restoreAnchor(){
      const dest=document.getElementById(location.hash.slice(1));
      if(dest && list.contains(dest)){
        filter.value='';input.value='';layout.value='full';
        render();
        requestAnimationFrame(()=>dest.scrollIntoView({behavior:'instant',block:'start'}));
      } else render();
    }
    addEventListener('hashchange',restoreAnchor);
    addEventListener('pageshow',restoreAnchor);
    restoreAnchor();
  }
  const photos=document.querySelector('.campuses');
  if(photos){
    const tabs=[...photos.querySelectorAll('.campus-tabs button')];
    const figures=photos.querySelectorAll('figure');
    const select=index=>{
      tabs.forEach((el,i)=>{
        el.setAttribute('aria-pressed',String(index===i));
        figures[i].hidden=i!==index;
      });
    };
    tabs.forEach((button,i)=>{
      button.onclick=()=>select(i);
      button.onkeydown=e=>{
        if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
        e.preventDefault();
        const next=(i+tabs.length+(e.key==='ArrowRight'?1:-1))%tabs.length;
        select(next);
        tabs[next].focus();
      };
    });
  }
})();
