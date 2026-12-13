(() => {
  const lang = document.documentElement.lang;
  const copy = {
    'zh-CN': ['和我聊聊吧','致远的 AI 分身','站内检索','嗨，想聊点什么？你可以问我怎么用一张照片做数字人，也可以聊聊我的实习经历。','你平时都在研究什么？','一张照片就能做出数字人吗？','你都在哪儿实习过？','想问我什么？','发送','清空对话','关闭','当前仅检索本站资料，未连接 AI。','本标签页暂存 3 轮，提问时连同上文发给 OpenCode。请勿填写隐私信息。','没有找到匹配的资料。试试论文名、实习或联系方式。','AI 暂不可用，以下是站内检索结果。','资料加载失败，请重试。','联系致远'],
    'zh-TW': ['和我聊聊吧','致遠的 AI 分身','站內搜尋','嗨，想聊點什麼？你可以問我怎麼用一張照片做數位人，也可以聊聊我的實習經驗。','你平常在研究什麼？','一張照片就能做出數位人嗎？','你都在哪裡實習過？','輸入問題…','傳送','清空對話','關閉','目前僅搜尋本站資料，未連接 AI。','此分頁暫存 3 輪，提問時連同上文傳至 OpenCode。請勿輸入隱私資訊。','沒有找到相關資料。試試論文名稱、實習或聯絡方式。','AI 暫時無法使用，以下是站內搜尋結果。','資料載入失敗，請重試。','聯絡致遠'],
    en: ['Let’s chat','Zhiyuan’s AI twin','Site search','Hey! Curious about how I turn a photo into a digital human, or what I worked on during my internships?','What do you work on?','Can you build a face from one photo?','Where did you intern?','Ask a question…','Send','Clear chat','Close','Searching this site only. AI is offline.','Up to 4 turns are sent to OpenCode. Keep personal details private.','No match. Try a paper title, internships or contact details.','AI is unavailable. Showing site results.','Couldn’t load this page. Try again.','Contact Zhiyuan'],
    ja: ['話しましょう','研究案内','サイト内検索','こんにちは。研究やインターンの経験について質問してください。','研究テーマは？','MetaHuman とは？','インターン先は？','質問を入力…','送信','履歴を消す','閉じる','サイト内検索のみ。AI はオフラインです。','直近の会話を最大4往復 OpenCode に送ります。個人情報は入力しないでください。','該当なし。論文名や連絡先で検索してください。','AI に接続できないためサイト内を検索しました。','読み込めません。再試行してください。','連絡先'],
    ko: ['대화하기','연구 도우미','사이트 검색','안녕하세요! 연구나 인턴 경험에 대해 질문해 주세요.','연구 주제가 뭔가요?','MetaHuman 소개','인턴 경험은?','질문 입력…','보내기','대화 지우기','닫기','사이트 검색만 가능합니다. AI 연결 안 됨.','최근 대화 4회까지 OpenCode로 전송합니다. 개인정보를 입력하지 마세요.','결과가 없습니다. 논문 제목이나 연락처를 검색하세요.','AI에 연결할 수 없어 사이트 검색 결과를 표시합니다.','다시 시도해 주세요.','연락처'],
    fr: ['Discutons','Assistant de Zhiyuan','Recherche locale','Bonjour ! Que souhaitez-vous savoir sur les travaux ou le parcours de Zhiyuan ?','Quels sont ses sujets de recherche ?','Expliquer MetaHuman','Où a-t-il fait ses stages ?','Votre question…','Envoyer','Effacer','Fermer','Recherche sur ce site uniquement. IA hors ligne.','OpenCode reçoit jusqu’à 4 échanges récents. Évitez les données privées.','Aucun résultat. Essayez un titre ou les coordonnées.','IA indisponible. Résultats du site.','Échec du chargement. Réessayez.','Contact'],
    de: ['Lass uns reden','Zhiyuans Assistent','Seitensuche','Hallo! Was möchten Sie über Zhiyuans Forschung oder Werdegang wissen?','Woran forscht er?','MetaHuman erklären','Wo hat er Praktika gemacht?','Ihre Frage…','Senden','Chat löschen','Schließen','Nur Seitensuche. KI ist offline.','OpenCode erhält bis zu 4 Gesprächsrunden. Keine privaten Daten eingeben.','Keine Treffer. Versuchen Sie einen Titel oder Kontakt.','KI nicht verfügbar. Ergebnisse der Seitensuche.','Laden fehlgeschlagen. Bitte erneut versuchen.','Kontakt'],
    es: ['Hablemos','Asistente de Zhiyuan','Búsqueda local','¡Hola! ¿Qué te gustaría saber sobre la investigación o la trayectoria de Zhiyuan?','¿Qué investiga?','Explica MetaHuman','¿Dónde hizo prácticas?','Tu pregunta…','Enviar','Borrar chat','Cerrar','Solo búsqueda en el sitio. IA desconectada.','OpenCode recibe hasta 4 intercambios recientes. Evita datos privados.','Sin resultados. Prueba con un título o datos de contacto.','IA no disponible. Resultados del sitio.','Error de carga. Inténtalo de nuevo.','Contacto'],
  };
  const [ask, title, local, hello, intro, meta, jobs, hint, send, clear, close, offline, online, missing, fallback, error, contact] = copy[lang] || copy.en;
  // A production API URL is public. Only the Python process may read the key.
  const endpoint = document.currentScript.dataset.endpoint ||
    (['localhost', '127.0.0.1'].includes(location.hostname) ? '/api/chat' : '');
  const portrait = new URL('assets/zhiyuan-384.webp', document.currentScript.src).href;
  const status = {
    'zh-CN': '和我聊聊吧', 'zh-TW': '和我聊聊吧', en: 'Let’s chat', ja: 'AI アシスタント',
    ko: 'AI 도우미', fr: 'Assistant IA', de: 'KI-Assistent', es: 'Asistente de IA',
  };
  const photo = `<img class="guide-avatar" src="${portrait}" alt="" width="38" height="38">`;
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.3c0 4.7-4 8.2-9 8.2-1.5 0-2.8-.2-4.1-.8L3 20.5l1.4-4.7A7.7 7.7 0 0 1 3 11.3C3 6.7 7 3 12 3s9 3.7 9 8.3Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/></svg>';
  const widget = document.createElement('aside');
  widget.className = 'guide';
  widget.setAttribute('aria-label', title);
  widget.innerHTML = `
    <button class="guide-launch" aria-label="${ask}" aria-controls="guide-panel" aria-expanded="false">${photo}<span>${ask}</span>${icon}</button>
    <section id="guide-panel" role="dialog" aria-label="${title}" hidden>
      <div class="guide-head">
        <div class="guide-symbol">${photo}</div>
        <div><strong>${title}</strong><small>${local}</small></div>
        <button class="guide-reset" title="${clear}" aria-label="${clear}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.3 7M4 4v6h6"/></svg></button>
        <button class="guide-hide" aria-label="${close}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
      </div>
      <div class="guide-body" role="log" aria-live="polite" tabindex="0"></div>
      <div class="guide-bottom">
        <form><textarea rows="1" required maxlength="500" autocomplete="off" placeholder="${hint}" aria-label="${hint}"></textarea>
          <button type="submit" aria-label="${send}" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button>
        </form>
        <small>${offline}</small>
      </div>
    </section>`;
  document.body.append(widget);
  const find = selector => widget.querySelector(selector);
  const launch = find('.guide-launch'), panel = find('section'), log = find('.guide-body');
  const input = find('textarea'), submit = find('[type=submit]');
  function sizeInput() {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  }
  let ready = false, data, pending, turns = [], session, probe;

  function mode(enabled) {
    ready = enabled;
    find('.guide-head small').textContent = ready ? (status[lang] || ask) : local;
    widget.classList.toggle('connected', ready);
    find('.guide-bottom small').textContent = ready ? online : offline;
  }

  function bubble(text, type = 'answer') {
    const item = document.createElement('div');
    item.className = 'guide-' + type;
    item.textContent = text;
    log.append(item);
    log.scrollTop = log.scrollHeight;
    return item;
  }

  // Keep data and figure controls readable on narrow screens.
  const introBlock = document.querySelector('.front, .paper-intro, .overview, .career-intro, .case');
  if (introBlock && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => widget.classList.toggle('compact',
      !entry.isIntersecting || !!document.querySelector('main[data-paper]')
    ), {rootMargin:"-110px 0px 0px"}).observe(introBlock);
  }
  const memory = 'zj.chat.v1';
  const topics = {mh:'MetaHuman-Anything', tone:'Tone Matters', judge:'LLM-as-Judge', momat:'MOMAT'};
  let draftTopic;
  function currentTopic() {
    const study = document.querySelector('main[data-paper]');
    if (study) return study.dataset.paper;
    if (document.querySelector('main[data-project]')) return 'projects';
    const page = location.pathname.match(/\/(research|experience|projects)\.html$/)?.[1] || 'home';
    if (page !== 'research') return page;
    const focus = innerHeight * .42;
    for (const item of document.querySelectorAll('.spotlight, .pub-item')) {
      const {top, bottom} = item.getBoundingClientRect();
      if (top <= focus && bottom >= focus)
        return Object.keys(topics).find(id => (id === 'mh' && item.id === 'metahuman') || item.classList.contains(id)) || page;
    }
    return page;
  }

  function suggestions() {
    const topic = currentTopic();
    const project = {
      'zh-CN':'你做过哪些好玩的项目？','zh-TW':'你做過哪些有趣的專案？',en:'What have you built?',
      ja:'どんなプロジェクトを作ったの？',ko:'어떤 프로젝트를 만들었나요?',fr:'Quels projets as-tu réalisés ?',
      es:'¿Qué proyectos has creado?',de:'Welche Projekte hast du entwickelt?'
    }[lang];
    const options = find('.guide-options');
    if (!options) return;
    options.replaceChildren();
    const first = topics[topic] ? prompt.replace('$', topics[topic]) :
      topic === 'experience' ? jobs : topic === 'projects' ? project : intro;
    const questions = topics[topic] ? [first, intro, jobs] : [...new Set([first, intro, meta, jobs])];
    for (const q of questions.slice(0,3)) {
      const button = document.createElement('button');
      button.textContent = q;
      button.onclick = () => respond(q);
      options.append(button);
    }
  }

  function reset(restore = false) {
    pending?.abort();
    pending = null;
    turns = [];
    draftTopic = undefined;
    session = window.crypto.randomUUID?.().replaceAll('-', '');
    log.replaceChildren();
    input.value = '';
    sizeInput();
    submit.disabled = true;
    try {
      if (!restore) sessionStorage.removeItem(memory);
      const saved = restore && JSON.parse(sessionStorage.getItem(memory));
      if (saved && /^[a-f0-9]{32}$/.test(saved.session) && Array.isArray(saved.turns) &&
          saved.turns.length && saved.turns.length <= 3 && saved.turns.every(pair =>
            Array.isArray(pair) && pair.length === 2 && pair.every((v,i) =>
              typeof v === 'string' && v.trim() && v.length <= (i ? 1800 : 500)))) {
        turns = saved.turns;
        session = saved.session;
        for (const [q,a] of turns) { bubble(q, 'question'); bubble(a); }
        return;
      }
    } catch { /* Storage may be unavailable in private browsing. */ }
    bubble(hello);
    bubble('', 'options');
    suggestions();
    log.scrollTop = 0;
  }

  async function readAnswer(response, reply, controller) {
    if (!response.headers.get('content-type')?.includes('ndjson')) return (await response.json()).reply;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '', answer = '';
    while (true) {
      const {value, done} = await reader.read();
      if (pending !== controller || done) throw Error();
      buffer += decoder.decode(value, {stream:true});
      const records = buffer.split('\n');
      buffer = records.pop();
      for (const raw of records) {
        const event = JSON.parse(raw);
        if (event.done) return answer.trim();
        if (typeof event.text !== 'string') throw Error();
        const following = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
        answer += event.text;
        reply.classList.remove('guide-thinking');
        reply.textContent = answer;
        if (following) log.scrollTop = log.scrollHeight;
      }
    }
  }

  function lookup(q) {
    const {papers, intro: bio, links, experience, email, projects} = data;
    const research = './research.html';
    const phrases = {
      mh: /meta\s*-?human|数字人|數位人|肖像|虚幻|unreal|portrait|iclr/i,
      tone: /tone|语气|語氣|ghost.?100|wacv/i,
      judge: /judge|评审|評審|h-rate|h-score/i,
      momat: /momat|量化|quantiz|越狱|越獄|jailbreak/i,
    };
    for (const [id, pattern] of Object.entries(phrases)) {
      if (!pattern.test(q) && !(q === meta && id === 'mh')) continue;
      const [name, hash, venue, abstract] = papers[id];
      const role = data.cofirst.includes(name) ? ' · ' + data.cofirstLabel : '';
      return [name + role + ' · ' + venue + '\n\n' + abstract, './' + hash + '.html', name];
    }
    if (/共一|共同第一|一作|co-?first|equal contribution/i.test(q))
      return [data.cofirstLabel + ' · ' + data.cofirst.join(' · '), research + '#papers', links.research];
    if (/邮件|联系|联络|邮箱|郵|聯|mail|contact|kontakt|coordonn|連絡|연락/.test(q.toLowerCase()))
      return [email, 'mailto:' + email, contact];
    if (/github/i.test(q)) return ['jianzhiy666-alt', 'https://github.com/jianzhiy666-alt', 'GitHub'];
    if (/scholar|谷歌学术/i.test(q)) return ['Zhiyuan Jiang', 'https://scholar.google.com/citations?user=HbSKj2oAAAAJ', 'Google Scholar'];
    if (/casia|自動化|自动化|中科院|wku|温州肯恩|温肯|溫肯|溫州肯恩|bjca|佳音/i.test(q)) {
      const index = /casia|自動化|自动化|中科院/i.test(q) ? 0 : /bjca/i.test(q) ? 1 : /佳音/.test(q) ? 3 : 4;
      return [experience[index], './experience.html', links.experience];
    }
    if (q === jobs || /实习|實習|intern|práctic|praktik|stage|インターン|인턴/i.test(q))
      return [[0,1,3].map(i => experience[i]).join('\n\n'), './experience.html', links.experience];
    if (/经历|經歷|教育|学历|experience|wku|casia|温肯|自動化|自动化|中科院|大学|學|kean|交换|parcours|werdegang|trayectoria|경력|経歴/i.test(q))
      return [experience.join('\n\n'), './experience.html', links.experience];
    if (/项目|項目|project|projet|proyect|projekt|프로젝트|プロジェクト|poker|totp|wechatbot|健身|專案/i.test(q) || q === 'What have you built?')
      return [projects.join('\n\n'), './projects.html', links.projects];
    if (q === intro || /研究|科研|文章|论文|論文|方向|介绍|介紹|你好|是谁|你是|jiang|致[远遠]|paper|hi\b|hello|who|research|study|publicat|recherche|forsch|investiga|연구/i.test(q))
      return [bio + '\n\n' + Object.values(papers).map(p => p[0]).join(' · '), research, links.research];
    return [missing, './index.html#contact', contact];
  }

  async function respond(question) {
    if (!question || pending) return;
    const topic = draftTopic || currentTopic();
    draftTopic = undefined;
    const useAI = ready;
    const controller = pending = new AbortController();
    if (find('.guide-options')) log.replaceChildren();
    if (panel.contains(document.activeElement) && !matchMedia('(pointer: coarse)').matches) input.focus();
    const currentQuestion = bubble(question, 'question');
    const reply = bubble('•••');
    reply.classList.add('guide-thinking');
    reply.setAttribute('aria-busy','true');
    submit.disabled = true;
    input.value = '';
    sizeInput();
    try {
      if (!data) {
        const r = await fetch('./guide.json', {signal: controller.signal});
        if (!r.ok) throw Error();
        data = await r.json();
      }
      if (pending !== controller) return;
      let [answer, url, label] = lookup(question);
      if (topics[topic] && (answer === missing || url === './research.html') &&
          /这篇|這篇|这项|這項|this (paper|work|study)|この論文|이 논문|cet article|diese Arbeit|este artículo/i.test(question)) {
        [answer, url, label] = lookup(topics[topic]);
      }
      if (useAI) {
        const timeout = setTimeout(() => controller.abort(), 23000);
        try {
          const r = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'},
            body: JSON.stringify({lang, session, topic, question, turns, stream:true}), signal:controller.signal, credentials:'omit'});
          if (!r.ok) throw Error();
          const result = await readAnswer(r, reply, controller);
          if (!result?.trim()) throw Error();
          if (pending !== controller) return;
          answer = result.trim();
          turns = [...turns, [question, answer]].slice(-3);
          try { sessionStorage.setItem(memory, JSON.stringify({session, turns})); } catch {}
          // Link only to verified site destinations, even for model-generated text.
          if (answer.includes(data.email)) {
            url = 'mailto:' + data.email;
            label = contact;
          } else if (url.startsWith('./index') || (url === './research.html' && question !== intro)) {
            url = null;
          }
        } catch {
          if (pending !== controller) return;
          mode(false);
          answer = fallback + '\n\n' + answer;
        } finally { clearTimeout(timeout); }
      }
      reply.textContent = answer;
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label + ' →';
        reply.append(link);
      }
    } catch { reply.textContent = error; }
    finally {
      reply.removeAttribute('aria-busy');
      reply.classList.remove('guide-thinking');
      if (pending === controller) {
        pending = null;
        submit.disabled = !input.value.trim();
        log.scrollTop = Math.min(log.scrollHeight - log.clientHeight, currentQuestion.offsetTop - log.offsetTop - 10);
      }
    }
  }

  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  let closing;
  function toggle(open) {
    if (closing) {
      if (!open) return;
      closing.onfinish = null;
      closing.cancel();
      closing = null;
    }
    if (!open && !panel.hidden && motion.matches && panel.animate) {
      probe?.abort();
      panel.inert = true;
      launch.setAttribute('aria-expanded','false');
      const restore = panel.contains(document.activeElement);
      closing = panel.animate([
        {opacity:1,transform:'none'},
        {opacity:0,transform:'translateY(8px) scale(.92)'}
      ], {duration:145,easing:'ease-in'});
      closing.onfinish = () => {
        closing = null;
        panel.hidden = true;
        launch.hidden = false;
        widget.style.marginBottom = '';
        if (restore && document.activeElement === document.body) launch.focus({preventScroll:true});
      };
      return;
    }
    panel.inert = false;
    panel.hidden = !open;
    launch.hidden = open;
    launch.setAttribute('aria-expanded', String(open));
    widget.style.marginBottom = '';
    if (!open) {
      probe?.abort();
      if (document.activeElement === document.body) launch.focus({preventScroll:true});
      return;
    }
    handleKeyboard();
    sizeInput();
    if (!log.childElementCount) reset(true);
    else suggestions();
    (matchMedia('(pointer: coarse)').matches ? find('.guide-hide') : input).focus({preventScroll:true});
    if (endpoint && !pending) {
      const check = probe = new AbortController();
      const timeout = setTimeout(() => check.abort(), 3500);
      fetch(endpoint, {cache:'no-store', credentials:'omit', signal:check.signal})
        .then(r => r.ok ? r.json() : null)
        .then(info => { if (probe === check) mode(info?.enabled === true); })
        .catch(() => { if (probe === check) mode(false); })
        .finally(() => clearTimeout(timeout));
    }
  }
  function handleKeyboard() {
    const viewport = window.visualViewport;
    if (panel.hidden || !viewport) return;
    widget.style.marginBottom = Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px';
    panel.style.maxHeight = Math.max(150, viewport.height - 32) + 'px';
  }
  window.visualViewport?.addEventListener('resize', handleKeyboard);
  window.visualViewport?.addEventListener('scroll', handleKeyboard);
  // Open a draft about this paper. Never send on behalf of the visitor.
  const [discuss, prompt] = {
    'zh-CN': ['聊聊这篇', '能用一个例子讲讲 $ 吗？'],
    'zh-TW': ['聊聊這篇', '能用一個例子說明 $ 嗎？'],
    en: ['Discuss this paper', 'Can you explain $ with an example?'],
    ja: ['この論文について話す', '$ を例を挙げて説明してくれる？'],
    ko: ['논문 이야기', '$ 내용을 예시로 설명해 줄래요?'],
    fr: ['En discuter', 'Peux-tu expliquer $ avec un exemple ?'],
    de: ['Darüber sprechen', 'Kannst du $ an einem Beispiel erklären?'],
    es: ['Comentar el artículo', '¿Puedes explicar $ con un ejemplo?'],
  }[lang] || ['Discuss this paper', 'Can you explain $ with an example?'];
  let previewDraft;
  document.querySelectorAll('.experiment').forEach(demo => {
    const foot = demo.querySelector('.work-panel-foot');
    const chat = document.createElement('button');
    chat.type = 'button';
    chat.className = 'demo-chat';
    chat.innerHTML = icon;
    chat.append(discuss);
    foot.insertBefore(chat, foot.querySelector('a'));
    chat.addEventListener('click', () => {
      const openDraft = () => {
        toggle(true);
        if (!input.value.trim() || input.value === previewDraft) {
          const paper = topics[demo.id.slice(5)];
          draftTopic = demo.id.replace('demo-', '');
          previewDraft = prompt.replace('$', paper);
          input.value = previewDraft;
          sizeInput();
          submit.disabled = !!pending;
          input.focus({preventScroll:true});
          input.setSelectionRange(input.value.length, input.value.length);
        }
      };
      if (!demo.matches('dialog')) return openDraft();
      demo.addEventListener('close', openDraft, {once:true});
      demo.close();
    });
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !pending && log.childElementCount) reset(true);
  });
  launch.onclick = () => toggle(true);
  find('.guide-hide').onclick = () => toggle(false);
  find('.guide-reset').onclick = () => { reset(); input.focus(); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden && !e.isComposing) toggle(false);
  });
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !widget.contains(e.target)) toggle(false);
  });
  let composing = false;
  input.oncompositionstart = () => { composing = true; };
  input.oncompositionend = () => { composing = false; };
  input.onkeydown = e => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || composing || e.keyCode === 229) return;
    e.preventDefault();
    if (!submit.disabled) input.form.requestSubmit();
  };
  input.oninput = () => { if (!input.value.trim()) draftTopic = undefined; sizeInput(); submit.disabled = !!pending || !input.value.trim(); };
  find('form').onsubmit = e => { e.preventDefault(); if (!composing) respond(input.value.trim()); };
})();
