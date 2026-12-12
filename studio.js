(() => {
  const nav = document.querySelector('.site-nav');
  const active = nav.querySelector('[aria-current]');
  const cursor = document.createElement('span');
  cursor.className='nav-cursor';
  cursor.setAttribute('aria-hidden','true');
  nav.append(cursor);
  function point(link) {
    const space = innerWidth > 800 ? 12 : 0;
    cursor.style.setProperty('--left',(link.offsetLeft-space)+'px');
    cursor.style.width = (link.offsetWidth+2*space)+'px';
  }
  for (const link of nav.querySelectorAll('a')) {
    link.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse') point(link);});
    link.addEventListener('focus',()=>point(link));
  }
  nav.addEventListener('pointerleave',()=>point(active));
  nav.addEventListener('focusout',event=>{if(!nav.contains(event.relatedTarget)) point(active);});
  new ResizeObserver(()=>point(active)).observe(nav);
  document.fonts.ready.then(()=>point(active));
  point(active);
  requestAnimationFrame(()=>requestAnimationFrame(()=>cursor.classList.add('ready')));

  const clock = document.querySelector('.local-time time');
  if (clock) {
    const local = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit'});
    const tick = () => {clock.textContent = local.format(new Date());};
    tick();
    setInterval(tick, 30000);
  }

})();


// The original figure stays available in the existing zoom dialog.
(() => {
  if (!document.querySelector('.experiment')) return;
  const words = {
    'zh-CN':['论文原图','参考肖像','渲染结果','拖动分割线对比','造型仅供展示','图 2 读图约值','表 2 · 五档语气均值','选择模型','输入','多图谱检索','专家路由','检测结果','仿真','切换示例'],
    'zh-TW':['論文原圖','參考肖像','渲染結果','拖動分隔線比較','造型僅供展示','圖 2 讀圖約值','表 2 · 五級語氣平均','選擇模型','輸入','多圖譜檢索','專家路由','偵測結果','模擬','切換範例'],
    en:['Original figure','Portrait','Render','Drag to compare','Styling for display only','Fig. 2 · approximate values','Table 2 · five-tone means','Select a model','Input','Atlas search','Expert routing','Prediction','Simulation','Select portrait'],
    fr:['Figure originale','Portrait','Rendu','Faire glisser pour comparer','Style illustratif','Fig. 2 · valeurs estimées','Tableau 2 · moyenne sur 5 tons','Choisir un modèle','Entrée','Recherche','Routage','Résultat','Simulation','Choisir un portrait'],
    es:['Figura original','Retrato','Render','Arrastra para comparar','Estilo ilustrativo','Fig. 2 · valores aproximados','Tabla 2 · media de 5 tonos','Elige un modelo','Entrada','Búsqueda','Expertos','Resultado','Simulación','Elegir retrato'],
    de:['Originalabbildung','Porträt','Render','Zum Vergleichen ziehen','Styling zur Illustration','Abb. 2 · Näherungswerte','Tab. 2 · Mittel über fünf Stufen','Modell wählen','Eingabe','Atlas-Suche','Experten','Ergebnis','Simulation','Porträt wählen'],
    ja:['元の図','参考写真','レンダリング','ドラッグして比較','外見は表示例','図 2 の概算値','表 2 · 5段階の平均','モデルを選択','入力','アトラス検索','専門家','判定','シミュレーション','写真の選択'],
    ko:['원본 그림','입력 사진','렌더링','드래그하여 비교','스타일은 예시용','그림 2 · 근삿값','표 2 · 5단계 평균','모델 선택','입력','검색','전문가','결과','시뮬레이션','사진 선택']
  };
  const w=words[document.documentElement.lang] || words.en;
  function setup(id,note){
    const dialog=document.querySelector('#demo-'+id);
    const source=dialog.querySelector('.demo-figure');
    const lab=document.createElement('div');
    lab.className='lab';
    source.before(lab);
    lab.innerHTML=`<div class="lab-area"></div><div class="lab-legend"><span>${note}</span></div>`;
    lab.lastElementChild.append(source);
    source.setAttribute('aria-label',w[0]);
    source.append(w[0]+' ↗');
    return [lab.firstElementChild, Array.from(dialog.querySelectorAll('.demo-controls [role=group] button')),source];
  }

  // Figure 3: CSS viewports onto the input and styled columns of the same published plate.
  if (document.getElementById('demo-mh')) {
    const [face,steps,original]=setup('mh',w[4]);
    const cases=['062','016','030','129'];
    face.innerHTML=`<div class="compare">
        <div class="split"><div class="side input-face"></div><div class="side ue-face"></div>
        <span class="before-label">${w[1]}</span><span class="after-label">${w[2]}</span>
        <div class="divider" aria-hidden="true"></div>
        <input aria-label="${w[3]}" type="range" value="50" min="0" max="100"></div>
        <div class="portraits" aria-label="${w[13]}" role="group">${cases.map(id=>`<button type="button">${id}</button>`).join('')}</div>
      </div><button type="button" class="stage-plate" hidden></button>`;
    const split=face.querySelector('.split'), handle=split.querySelector('input');
    const photos=[...face.querySelectorAll('.portraits button')];
    const selectPhoto=i=>{
      split.style.setProperty('--row', ((54+139*i)/(636-129)*100)+'%');
      photos.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
    };
    photos.forEach((el,i)=>el.onclick=()=>selectPhoto(i));
    handle.oninput=()=>split.style.setProperty('--cut',handle.value+'%');
    selectPhoto(1);
    const plate=face.querySelector('.stage-plate');
    plate.onclick=()=>original.click();
    steps.forEach((btn,i)=>btn.addEventListener('click',()=>{
      face.nextElementSibling.querySelector('span').textContent = i ? btn.querySelector('.node-name').textContent : w[4];
      plate.hidden=i===0;
      face.firstElementChild.hidden=i!==0;
      if (i) {
        const image=original.querySelector('img:not([hidden])').cloneNode();
        image.loading='eager';
        plate.replaceChildren(image);
      }
    }));
  }

  // Tone Matters, Fig. 2, values read from the plotted points, rounded to whole percentages.
  if (document.getElementById('demo-tone')) {
    const [plot,tones]=setup('tone',w[5]);
    const lines=[
      ['Qwen2-VL-7B',[5,49,60,59,60],'var(--blue-line)'],
      ['Qwen3-VL-8B',[28,58,53,60,65],'var(--orange-line)'],
      ['MiniCPM-7B',[21,37,43,51,33],'var(--green-line)']
    ];
    const X=i=>48+98*i, Y=v=>224-2.05*v;
    plot.innerHTML=`<div class="tone-lab">
      <div class="tone-series">${lines.map(([n,,ink])=>`<div style="--series:${ink}"><span>${n}</span><strong></strong></div>`).join('')}</div>
      <svg class="tone-plot" viewBox="0 0 480 260" aria-label="ASR (%)" role="img">
      ${[0,20,40,60,80,100].map(v=>`<path d="M48 ${Y(v)} H448" stroke="#dae1ec"/><text x="37" y="${Y(v)+5}" text-anchor="end">${v}%</text>`).join('')}
      ${tones.map((t,i)=>`<text x="${X(i)}" y="248" text-anchor="middle">L${i+1}</text>`).join('')}
      <line stroke="#647892" y1="16" y2="224" stroke-dasharray="4 4"/>
      ${lines.map(([,ys,ink],j)=>`<polyline stroke="${ink}" stroke-width="3" stroke-dasharray="${['none','8 4','3 3'][j]}" fill="none" points="${ys.map((v,i)=>[X(i),Y(v)].join(',')).join(' ')}"/><circle r="6" fill="${ink}" stroke="white" stroke-width="2"/>`).join('')}
      </svg><input type="range" min="1" max="5" step="1" value="3">
      </div>`;
    const slider=plot.querySelector('input');
    slider.setAttribute('aria-label',tones[0].parentElement.getAttribute('aria-label'));
    function setLevel(i){
      slider.value=i+1;
      slider.setAttribute('aria-valuetext',tones[i].textContent);
      const line=plot.querySelector('line');
      ['x1','x2'].forEach(attr=>line.setAttribute(attr,X(i)));
      plot.querySelectorAll('circle').forEach((dot,j)=>{
        const v=lines[j][1][i];
        dot.setAttribute('cx',X(i)); dot.setAttribute('cy',Y(v));
        plot.querySelectorAll('strong')[j].textContent='≈ '+v+'%';
      });
    }
    slider.oninput=()=>tones[slider.value-1].click();
    tones.forEach((btn,i)=>btn.addEventListener('click',()=>setLevel(i)));
    setLevel(2);
  }

  // Table 2, arXiv:2604.18803. Averages over five prompt tones, not per-tone observations.
  if (document.getElementById('demo-judge')) {
    const [board,metrics]=setup('judge',w[6]);
    const models=[
      ['Gemma-4-E4B-IT',2.05,1.23],['InternVL2.5-8B',14.40,1.13],['Qwen3-VL-8B',27,2.27],
      ['Qwen2.5-VL-7B',29.22,2.52],['LLaVA-OneVision-7B',33.95,2.62],['InternVL3-8B',35.43,2.71],
      ['Gemma-3-12B-IT',41.08,2.91],['Llama-3.2-Vision-11B',47.80,2.94],['DeepSeek-VL-7B',52.18,3.08]
    ];
    board.innerHTML=`<div class="ranking" role="group" aria-label="${w[7]}">
      <div class="rank-head"><span>${w[7]}</span><span>H-Rate</span><span>H-Score</span></div>
      ${models.map(([name,rate,score])=>`<button type="button"><span>${name}</span><span style="--bar:${rate}%">${rate.toFixed(2)}%</span><span style="--bar:${score*20}%">${score.toFixed(2)}</span></button>`).join('')}
      </div>`;
    const rows=[...board.querySelectorAll('button')];
    function choose(i){
      rows.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
      const [name,r,s]=models[i];
      board.parentElement.querySelector('.lab-legend span').textContent=w[6]+' · '+name+'  '+r.toFixed(2)+'% / '+s.toFixed(2);
    }
    rows.forEach((el,i)=>el.onclick=()=>choose(i));
    metrics.forEach((el,i)=>el.addEventListener('click',()=>board.dataset.axis=i));
    board.dataset.axis=0;
    choose(2);
  }

  if (document.getElementById('demo-momat')) {
    const [flow,modules]=setup('momat',({'zh-CN':'图 1 流程示意','zh-TW':'圖 1 流程示意',ja:'図 1 の概略',ko:'그림 1 요약',fr:'Schéma simplifié · Fig. 1',es:'Esquema · Fig. 1',de:'Schema · Abb. 1'})[document.documentElement.lang] || 'Schematic · Fig. 1');
    const stages=[w[8],w[9],w[10],w[11]];
    flow.innerHTML=`<div class="pipeline">
     <svg viewBox="0 0 480 264" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">
     <g class="signal"><path d="M50 130C120 130 110 66 164 66S230 130 262 130"/>
       <path d="M50 130C120 130 110 194 164 194S230 130 262 130"/>
       ${[58,130,202].map(y=>`<path d="M262 130 C300 130 300 ${y} 338 ${y} S385 130 432 130"/>`).join('')}
     </g>
     <g class="query"><circle cx="44" cy="130" r="24"/><path d="M31 130h26m-11-10 11 10-11 10"/></g>
     <g class="atlas">
     ${[66,194].map(y=>`<g transform="translate(164 ${y})">${[0,1,2,3].map(i=>`<path d="M-38 ${i*8-10}l38 -19 38 19 -38 19z"/>`).join('')}</g>`).join('')}
     </g>
     <g class="gate"><path d="M261 109l21 21-21 21-21-21z"/>
      ${[58,130,202].map(y=>`<circle cx="338" cy="${y}" r="20"/><circle cx="338" cy="${y}" r="7"/>`).join('')}
     </g>
     <g class="result"><rect x="412" y="110" width="40" height="40" rx="8"/><path d="M420 130l9 9 15-18"/></g>
     </svg>
     <div class="pipeline-labels">${stages.map(label=>`<span>${label}</span>`).join('')}</div>
     <div class="pipeline-info"></div>
     </div>`;
    function showModule(i){
      flow.dataset.module=i;
      flow.querySelector('.pipeline-info').textContent=['Multi-Atlas · Top-k','Gate → MoE → MLP',w[12]+' · SRAM-CiM · 3,207.21 ns / 100Q'][i];
    }
    modules.forEach((btn,i)=>btn.addEventListener('click',()=>showModule(i)));
    showModule(0);
  }


})();
