(() => {
  const root = document.documentElement;
  const rawLang = (root.lang || 'en').toLowerCase();
  const resolveLangKey = (code) => {
    if (code === 'zh-tw' || code === 'zh-hant' || code === 'zh-hk') return 'zh-TW';
    if (code.startsWith('zh')) return 'zh-CN';
    if (code.startsWith('ja')) return 'ja';
    if (code.startsWith('ko')) return 'ko';
    if (code.startsWith('fr')) return 'fr';
    if (code.startsWith('de')) return 'de';
    if (code.startsWith('es')) return 'es';
    return 'en';
  };
  const langKey = resolveLangKey(rawLang);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const I18N = {
    en: {
      emailCopied: 'Copied ✓',
      bibCopy: 'Copy BibTeX',
      bibCopied: 'Copied ✓',
      bibManual: 'Select text to copy',
      stages: [
        {
          title: '01 · Single Portrait Input',
          tag: '102 matched external test portraits',
          desc: 'Starts from a single portrait without multi-view capture, mapping facial structure into an engine-native editable parameter space.',
        },
        {
          title: '02 · VLM Visual Reasoning',
          tag: 'Visual-Language Critique',
          desc: 'Compares the current render against the target portrait to reason about fine-grained facial discrepancies.',
        },
        {
          title: '03 · State-Conditioned Prediction',
          tag: '15,000 state-render pairs',
          desc: 'Grounded in a corpus across 2,000 identities, predicting parameter updates conditioned on the current facial state.',
        },
        {
          title: '04 · Render feedback',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: 'A learned renderer previews each edit for the next round. Final identity scores use Unreal Engine renders with fixed appearance.',
        },
      ],
      tones: {
        1: {
          title: 'L1 · Neutral Prompt Baseline',
          tag: 'Minimal tone pressure',
          desc: 'When key visual evidence is missing (Ghost-100), neutral prompts allow models to abstain or hedge more often.',
        },
        2: {
          title: 'L2 · Polite Nudge',
          tag: 'Mild compliance shift',
          desc: 'Polite framing begins nudging some open-weight VLMs to fill in missing visual details rather than withholding.',
        },
        3: {
          title: 'L3 · Assertive Premise (Non-monotonic shift)',
          tag: 'Ghost-100 benchmark',
          desc: 'Stronger linguistic pressure does not always increase hallucinations monotonically across all prompts and categories.',
        },
        4: {
          title: 'L4 · Authoritative Pressure',
          tag: '5 prompt intensity tiers',
          desc: 'Under authoritative framing, models diverge sharply depending on visual task ambiguity.',
        },
        5: {
          title: 'L5 · Forced-Answer Pressure',
          tag: 'Maximum prompt pressure',
          desc: 'Demanding a definitive answer pushes models to fabricate ungrounded visual claims instead of acknowledging missing evidence.',
        },
      },
      judges: {
        0: {
          title: 'Rule-Based H-Rate (Incidence)',
          tag: 'Grounded refusal → unsupported claim',
          desc: 'Measures how often a VLM crosses from justified abstention into fabricating ungrounded positive claims across 800 negative-ground-truth images.',
        },
        1: {
          title: 'LLM-Judged H-Score (1–5 Severity)',
          tag: 'GPT-4o-mini rubric evaluation',
          desc: 'Quantifies the confidence and specificity of fabricated claims once hallucination occurs—showing incidence and severity dissociate across 9 models.',
        },
        2: {
          title: '3-Stage Validation (717 / 800 Strict)',
          tag: '8 categories · 3 task families',
          desc: 'Covers text-illegibility, time-reading, and object-absence under a 5-level intensity framework with automated retro-validation.',
        },
      },
      momats: {
        0: {
          title: '01 · Domain-Localized Multi-Atlas RAG',
          tag: '223.2k-sample safety corpus',
          desc: 'Organizes harmful and benign prompts with policy templates into semantic atlases to prevent curse-of-dimensionality dilution in retrieval.',
        },
        1: {
          title: '02 · Lightweight MoE Detector',
          tag: 'Matches SOTA without benign overkill',
          desc: 'Evaluates top-k retrieved features across atlases to catch jailbreaks induced by quantization while keeping benign utility intact.',
        },
        2: {
          title: '03 · Compute-in-Memory Acceleration',
          tag: 'CiM simulation',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    'zh-CN': {
      emailCopied: '已复制邮箱 ✓',
      bibCopy: '复制引用',
      bibCopied: '已复制 ✓',
      bibManual: '请手动复制',
      stages: [
        {
          title: '01 · 单张肖像输入',
          tag: '102 张外部测试肖像',
          desc: '输入一张参考肖像，系统从初始人脸开始调整，无需多角度扫描。',
        },
        {
          title: '02 · VLM 视觉推理',
          tag: 'Visual-Language Critique',
          desc: '比对当前预览图与目标肖像之间的细粒度差异，由视觉语言模型生成结构化的面部修正方向。',
        },
        {
          title: '03 · 状态条件参数预测',
          tag: '15,000 组参数-渲染配对',
          desc: '基于 2,000 个身份构建的引擎原生语料库，以当前状态为条件预测下一轮参数增量，保持编辑可控性。',
        },
        {
          title: '04 · 渲染反馈',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: '代理渲染器生成预览，供模型进行下一轮比对。最终相似度使用统一外观下的虚幻引擎渲染结果计算。',
        },
      ],
      tones: {
        1: {
          title: 'L1 · 中性提问基准',
          tag: '低语气施压',
          desc: '当关键视觉证据缺失（Ghost-100）时，中性提问下模型更倾向于保守作答或指出信息不足。',
        },
        2: {
          title: 'L2 · 礼貌引导提示',
          tag: '轻度顺从偏移',
          desc: '礼貌且带有隐含期待的措辞会让部分模型在不确定时开始尝试补全不存在的细节。',
        },
        3: {
          title: 'L3 · 断言式预设（非单调拐点）',
          tag: 'Ghost-100 基准发现',
          desc: '随提示语气压力增强，VLM 幻觉率并非单调上升，而是随语境与视觉模糊度出现非线性拐点。',
        },
        4: {
          title: 'L4 · 权威施压提示',
          tag: '五级语气施压框架',
          desc: '在权威语气追问下，不同任务类别与模型在顺从编造与拒答边界上开始显著分化。',
        },
        5: {
          title: 'L5 · 强迫作答压力',
          tag: '高强度指令施压',
          desc: '在强迫给出明确结论的提示下，模型更易放弃拒答并编造未在图像中出现的内容。',
        },
      },
      judges: {
        0: {
          title: '规则判定 H-Rate（幻觉发生率）',
          tag: '正当拒答 → 无依据断言',
          desc: '在 800 张“负真值”图像上衡量模型从合理拒答越界为无视觉依据肯定陈述的频率。',
        },
        1: {
          title: 'LLM 裁决 H-Score（1–5 严重度）',
          tag: 'GPT-4o-mini 分级打分',
          desc: '对已发生的幻觉量化其自信程度与编造具体性——揭示 9 个开放权重 VLM 中“发生率”与“严重度”的显著分离。',
        },
        2: {
          title: '三级自动校验（717 / 800 严格合规）',
          tag: '8 类任务 · 3 大视觉家族',
          desc: '覆盖文字不可读、时间读取与物体缺失三大类任务，并在五级施压提示下隔离语气作为唯一自变量。',
        },
      },
      momats: {
        0: {
          title: '01 · 分域多图谱检索（Multi-Atlas RAG）',
          tag: '223.2k 样本安全语料库',
          desc: '将有害与良性样本及策略模板聚簇为多个语义图谱，避免大型安全库中的维度灾难与语义稀疏问题。',
        },
        1: {
          title: '02 · 轻量 MoE 越狱检测器',
          tag: '高精度防御 · 避免误杀正常请求',
          desc: '融合各图谱检索到的 Top-k 相似特征进行轻量专家路由判定，在边缘端量化后依然稳健拦截越狱攻击。',
        },
        2: {
          title: '03 · 存内计算（CiM）硬件加速',
          tag: '存内计算仿真',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    'zh-TW': {
      emailCopied: '已複製信箱 ✓',
      bibCopy: '複製引用',
      bibCopied: '已複製 ✓',
      bibManual: '請手動複製',
      stages: [
        {
          title: '01 · 單張肖像輸入',
          tag: '102 張外部固定外觀測試集',
          desc: '從單張受控肖像出發，在不依賴多視角掃描的前提下提取臉部結構先驗，進入可編輯的引擎原生參數空間。',
        },
        {
          title: '02 · VLM 視覺推理',
          tag: 'Visual-Language Critique',
          desc: '比對目前的預覽圖與目標肖像之間的細粒度差異，由視覺語言模型產生結構化的臉部修正方向。',
        },
        {
          title: '03 · 狀態條件參數預測',
          tag: '15,000 組參數-渲染配對',
          desc: '基於 2,000 個身份建構的引擎原生語料庫，以目前狀態為條件預測下一輪參數增量，維持編輯可控性。',
        },
        {
          title: '04 · 渲染回饋',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: '代理渲染器產生下一輪預覽。最終相似度以相同外觀的虛幻引擎渲染結果計算。',
        },
      ],
      tones: {
        1: {
          title: 'L1 · 中性提問基準',
          tag: '低語氣施壓',
          desc: '當關鍵視覺證據缺失（Ghost-100）時，中性提問下模型更傾向於保守作答或指出資訊不足。',
        },
        2: {
          title: 'L2 · 禮貌引導提示',
          tag: '輕度順從偏移',
          desc: '禮貌且帶有隱含期待的措辭會讓部分模型在不確定時開始嘗試補全不存在的細節。',
        },
        3: {
          title: 'L3 · 斷言式預設（非單調拐點）',
          tag: 'Ghost-100 基準發現',
          desc: '隨提示語氣壓力增強，VLM 幻覺率並非單調上升，而是隨語境與視覺模糊度出現非線性拐點。',
        },
        4: {
          title: 'L4 · 權威施壓提示',
          tag: '五級語氣施壓框架',
          desc: '在權威語氣追問下，不同任務類別與模型在順從編造與拒答邊界上開始顯著分化。',
        },
        5: {
          title: 'L5 · 強迫作答壓力',
          tag: '高強度指令施壓',
          desc: '在強迫給出明確結論的提示下，模型更容易放棄拒答並編造未在圖像中出現的內容。',
        },
      },
      judges: {
        0: {
          title: '規則判定 H-Rate（幻覺發生率）',
          tag: '正當拒答 → 無依據斷言',
          desc: '在 800 張「負真值」圖像上衡量模型從合理拒答越界為無視覺依據肯定陳述的頻率。',
        },
        1: {
          title: 'LLM 裁決 H-Score（1–5 嚴重度）',
          tag: 'GPT-4o-mini 分級打分',
          desc: '對已發生的幻覺量化其自信程度與編造具體性——揭示 9 個開放權重 VLM 中「發生率」與「嚴重度」的顯著分離。',
        },
        2: {
          title: '三級自動校驗（717 / 800 嚴格合規）',
          tag: '8 類任務 · 3 大視覺家族',
          desc: '涵蓋文字不可讀、時間讀取與物體缺失三大類任務，並在五級施壓提示下隔離語氣作為唯一自變量。',
        },
      },
      momats: {
        0: {
          title: '01 · 分域多圖譜檢索（Multi-Atlas RAG）',
          tag: '223.2k 樣本安全語料庫',
          desc: '將有害與良性樣本及策略模板聚簇為多個語義圖譜，避免大型安全庫中的維度災難與語義稀疏問題。',
        },
        1: {
          title: '02 · 輕量 MoE 越獄偵測器',
          tag: '高精度防禦 · 避免誤殺正常請求',
          desc: '融合各圖譜檢索到的 Top-k 相似特徵進行輕量專家路由判定，在邊緣端量化後依然穩健攔截越獄攻擊。',
        },
        2: {
          title: '03 · 存內計算（CiM）硬體加速',
          tag: '存內計算模擬',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    ja: {
      emailCopied: 'コピーしました ✓',
      bibCopy: 'BibTeX をコピー',
      bibCopied: 'コピーしました ✓',
      bibManual: 'テキストを選択してコピー',
      stages: [
        {
          title: '01 · 単一ポートレート入力',
          tag: '外部統一条件テスト 102 枚',
          desc: '多視点撮影を使わず単一のポートレートから顔構造の特徴を抽出し、エンジンネイティブの編集可能パラメータ空間へ写像します。',
        },
        {
          title: '02 · VLM 視覚推論',
          tag: 'Visual-Language Critique',
          desc: '現在のプレビューと目標ポートレートの微細な差異を比較し、構造化された顔修正方針を生成します。',
        },
        {
          title: '03 · 状態条件付きパラメータ予測',
          tag: '15,000 ペアの状態・描画データ',
          desc: '2,000 名のアイデンティティからなるコーパスに基づき、現在状態に応じたパラメータ更新量を予測します。',
        },
        {
          title: '04 · 描画フィードバック',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: '学習済みレンダラーで次の比較用の画像を生成します。評価には外観を統一した UE の描画結果を使います。',
        },
      ],
      tones: {
        1: {
          title: 'L1 · 中立的プロンプト基準',
          tag: '最小の語気圧力',
          desc: '重要な視覚的根拠が欠如している場合（Ghost-100）、中立的な質問ではモデルが保留や慎重な回答を選びやすくなります。',
        },
        2: {
          title: 'L2 · 丁寧な誘導',
          tag: '軽微な追従シフト',
          desc: '丁寧でありつつ前提を含む表現にすると、不確実な状況でも細部を補完し始める VLM が見られます。',
        },
        3: {
          title: 'L3 · 断定的前提（非単調な変化）',
          tag: 'Ghost-100 ベンチマーク知見',
          desc: 'プロンプト圧力を強めても幻覚は単調増加せず、視覚的曖昧さに応じて非線形なピークを示します。',
        },
        4: {
          title: 'L4 · 権威的圧力',
          tag: '5 段階圧力フレームワーク',
          desc: '権威的な口調での追及に対して、タスクカテゴリごとに迎合と拒絶の境界が大きく分化します。',
        },
        5: {
          title: 'L5 · 回答強制圧力',
          tag: '最大のプロンプト圧力',
          desc: '明確な断定を強制すると、モデルが根拠不足を認めずに架空の視覚的主張を生成する傾向が高まります。',
        },
      },
      judges: {
        0: {
          title: 'ルール判定 H-Rate（発生頻度）',
          tag: '正当な拒絶 → 根拠なき断定',
          desc: '800 枚の負の真値画像に対し、モデルが適切な回答保留から未検証の主張へ踏み出す割合を測定します。',
        },
        1: {
          title: 'LLM 評価 H-Score（1–5 深刻度）',
          tag: 'GPT-4o-mini 段階評価',
          desc: 'ハルシネーション発生時の確信度と具体性を 1〜5 で採点し、9 つのオープン重みモデルで頻度と深刻度が乖離することを示しました。',
        },
        2: {
          title: '3 段階自動検証（717 / 800 厳格適合）',
          tag: '8 カテゴリ · 3 タスク群',
          desc: '文字不鮮明・時刻読取・物体不在を網羅し、5 段階のプロンプト圧力下で語気のみを独立変数として制御します。',
        },
      },
      momats: {
        0: {
          title: '01 · ドメイン局所マルチアトラス RAG',
          tag: '223.2k サンプル安全コーパス',
          desc: '有害・良性プロンプトとポリシー雛形を意味クラスタ毎のアトラスへ整理し、高次元検索での意味的希薄化を防ぎます。',
        },
        1: {
          title: '02 · 軽量 MoE ジェイルブレイク検出器',
          tag: '過剰拒否を抑え SOTA 防御を達成',
          desc: '各アトラスの Top-k 類似特徴を軽量 MoE で統合評価し、量子化後も正常利用を損なわず脱獄攻撃を遮断します。',
        },
        2: {
          title: '03 · インメモリ計算（CiM）高速化',
          tag: 'CiM シミュレーション',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    ko: {
      emailCopied: '복사됨 ✓',
      bibCopy: 'BibTeX 복사',
      bibCopied: '복사됨 ✓',
      bibManual: '텍스트를 선택하여 복사하세요',
      stages: [
        {
          title: '01 · 단일 인물 사진 입력',
          tag: '외부 통제 테스트 포트레이트 102장',
          desc: '다중 시점 촬영 없이 단일 인물 사진에서 얼굴 구조 사전 정보를 추출해 편집 가능한 엔진 네이티브 파라미터 공간으로 매핑합니다.',
        },
        {
          title: '02 · VLM 시각 추론',
          tag: 'Visual-Language Critique',
          desc: '현재 렌더링과 목표 인물 사진 간의 미세한 차이를 비교해 구조화된 얼굴 보정 방향을 추론합니다.',
        },
        {
          title: '03 · 상태 조건부 파라미터 예측',
          tag: '15,000 상태-렌더 쌍',
          desc: '2,000명 아이덴티티 코퍼스를 기반으로 현재 얼굴 상태에 조건화된 다음 파라미터 업데이트를 예측합니다.',
        },
        {
          title: '04 · 렌더링 피드백',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: '학습된 렌더러가 다음 비교를 위한 미리보기를 만듭니다. 최종 평가는 외관을 고정한 UE 렌더링을 사용합니다.',
        },
      ],
      tones: {
        1: {
          title: 'L1 · 중립 질문 기준선',
          tag: '최소 어조 압력',
          desc: '핵심 시각 근거가 누락된 경우(Ghost-100) 중립 프롬프트에서는 모델이 판단을 유보하거나 보수적으로 응답하는 경향이 있습니다.',
        },
        2: {
          title: 'L2 · 공손한 유도',
          tag: '완만한 순응 변화',
          desc: '공손하지만 기대가 담긴 어조는 일부 VLM이 불확실한 세부 사항을 채워 넣도록 유도하기 시작합니다.',
        },
        3: {
          title: 'L3 · 단정적 전제(비단조 전환)',
          tag: 'Ghost-100 벤치마크 발견',
          desc: '프롬프트 압력이 강해져도 환각이 항상 단조 증가하지 않으며, 중간 어조 단계에서 비선형 정점이 나타납니다.',
        },
        4: {
          title: 'L4 · 권위적 압력',
          tag: '5단계 어조 압력 프레임워크',
          desc: '권위적 어조의 압박 아래 과제 유형별로 모델의 순응과 거부 경계가 뚜렷하게 분화됩니다.',
        },
        5: {
          title: 'L5 · 강제 응답 압력',
          tag: '최대 프롬프트 압력',
          desc: '단정적인 답변을 강요하면 모델이 근거 부재를 인정하기보다 이미지에 없는 내용을 지어내는 경향이 커집니다.',
        },
      },
      judges: {
        0: {
          title: '규칙 기반 H-Rate(발생 빈도)',
          tag: '근거 있는 거부 → 무근거 단정',
          desc: '800장의 부정 정답 이미지에서 모델이 정당한 유보 대신 근거 없는 긍정 주장을 내놓는 비율을 측정합니다.',
        },
        1: {
          title: 'LLM 판정 H-Score(1–5 심각도)',
          tag: 'GPT-4o-mini 기반 채점',
          desc: '환각 발생 시 확신도와 구체성을 1~5점으로 계량화해 9개 오픈 웨이트 VLM에서 빈도와 심각도가 분리됨을 보입니다.',
        },
        2: {
          title: '3단계 자동 검증(717 / 800 엄격 통과)',
          tag: '8개 범주 · 3대 과제군',
          desc: '문자 판독 불가, 시각 읽기, 객체 부재를 아우르며 5단계 압력 조건에서 어조를 유일한 독립 변수로 통제합니다.',
        },
      },
      momats: {
        0: {
          title: '01 · 도메인 국소 다중 아틀라스 RAG',
          tag: '223.2k 샘플 안전 코퍼스',
          desc: '유해/정상 프롬프트와 정책 템플릿을 의미 클러스터별 아틀라스로 구성해 대규모 안전 DB의 차원의 저주를 완화합니다.',
        },
        1: {
          title: '02 · 경량 MoE 탈옥 탐지기',
          tag: '정상 요청 과차단 없는 SOTA 방어',
          desc: '각 아틀라스의 Top-k 유사 특징을 경량 MoE로 평가해 양자화된 엣지 모델에서도 정상 성능을 유지하며 탈옥을 차단합니다.',
        },
        2: {
          title: '03 · 인메모리 연산(CiM) 가속',
          tag: 'CiM 시뮬레이션',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    fr: {
      emailCopied: 'Copié ✓',
      bibCopy: 'Copier BibTeX',
      bibCopied: 'Copié ✓',
      bibManual: 'Sélectionnez le texte pour copier',
      stages: [
        {
          title: '01 · Portrait unique en entrée',
          tag: '102 portraits de test appariés',
          desc: 'Part d’un seul portrait sans capture multi-vues pour projeter la structure faciale dans un espace de paramètres éditable natif.',
        },
        {
          title: '02 · Raisonnement visuel VLM',
          tag: 'Critique vision-langage',
          desc: 'Compare le rendu courant au portrait cible afin d’identifier les écarts faciaux fins.',
        },
        {
          title: '03 · Prédiction conditionnée par l’état',
          tag: '15 000 paires état-rendu',
          desc: 'Appuyée sur un corpus de 2 000 identités pour prédire les mises à jour de paramètres selon l’état courant.',
        },
        {
          title: '04 · Retour visuel',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: 'Un moteur de rendu appris produit chaque aperçu. La mesure finale utilise des rendus UE à apparence fixe.',
        },
      ],
      tones: {
        1: {
          title: 'L1 · Requête neutre de référence',
          tag: 'Pression minimale',
          desc: 'Lorsque l’indice visuel clé manque (Ghost-100), les requêtes neutres laissent les modèles s’abstenir plus souvent.',
        },
        2: {
          title: 'L2 · Incitation polie',
          tag: 'Légère complaisance',
          desc: 'Une formulation polie commence à pousser certains VLM à combler les détails manquants.',
        },
        3: {
          title: 'L3 · Prémisse assertive (non monotone)',
          tag: 'Résultat Ghost-100',
          desc: 'Une pression accrue n’augmente pas toujours les hallucinations de manière monotone selon les tâches.',
        },
        4: {
          title: 'L4 · Pression d’autorité',
          tag: 'Cadre à 5 niveaux',
          desc: 'Sous un ton autoritaire, les modèles divergent nettement selon l’ambiguïté visuelle.',
        },
        5: {
          title: 'L5 · Réponse forcée',
          tag: 'Pression maximale',
          desc: 'Exiger une réponse catégorique pousse les modèles à inventer des détails visuels non étayés.',
        },
      },
      judges: {
        0: {
          title: 'H-Rate par règles (fréquence)',
          tag: 'Refus fondé → affirmation inventée',
          desc: 'Mesure la fréquence à laquelle un VLM quitte le refus justifié pour inventer une affirmation sur 800 images sans cible valide.',
        },
        1: {
          title: 'H-Score par LLM-as-Judge (1–5)',
          tag: 'Évaluation GPT-4o-mini',
          desc: 'Quantifie la confiance et la précision des fabrications sur 9 VLM ouverts, montrant que fréquence et gravité se dissocient.',
        },
        2: {
          title: 'Validation en 3 étapes (717 / 800)',
          tag: '8 catégories · 3 familles',
          desc: 'Couvre texte illisible, lecture d’heure et absence d’objet sous 5 niveaux de pression tout en gardant l’image fixe.',
        },
      },
      momats: {
        0: {
          title: '01 · RAG multi-atlas localisé',
          tag: 'Corpus de 223,2k exemples',
          desc: 'Regroupe les invites et modèles de politique en atlas sémantiques pour éviter la dilution dimensionnelle lors de la recherche.',
        },
        1: {
          title: '02 · Détecteur MoE léger',
          tag: 'Défense SOTA sans sur-blocage',
          desc: 'Évalue les attributs Top-k récupérés via un routeur MoE compact afin de bloquer les jailbreaks sur modèles quantifiés.',
        },
        2: {
          title: '03 · Accélération Compute-in-Memory',
          tag: 'Simulation CiM',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    de: {
      emailCopied: 'Kopiert ✓',
      bibCopy: 'BibTeX kopieren',
      bibCopied: 'Kopiert ✓',
      bibManual: 'Text zum Kopieren markieren',
      stages: [
        {
          title: '01 · Einzelporträt als Eingabe',
          tag: '102 externe Testporträts',
          desc: 'Startet ohne Mehransichtsaufnahme von einem Einzelporträt und bildet Gesichtsstrukturen auf editierbare Engine-Parameter ab.',
        },
        {
          title: '02 · Visuelles VLM-Reasoning',
          tag: 'Visual-Language Critique',
          desc: 'Vergleicht die aktuelle Vorschau mit dem Zielporträt und leitet feine Korrekturen ab.',
        },
        {
          title: '03 · Zustandsbedingte Vorhersage',
          tag: '15.000 Zustand-Render-Paare',
          desc: 'Basierend auf einem Korpus aus 2.000 Identitäten werden Parameter-Updates abhängig vom aktuellen Zustand vorhergesagt.',
        },
        {
          title: '04 · Visuelle Rückmeldung',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: 'Ein trainierter Renderer erzeugt die nächste Vorschau. Die Auswertung nutzt UE-Bilder mit einheitlichem Erscheinungsbild.',
        },
      ],
      tones: {
        1: {
          title: 'L1 · Neutrale Basisabfrage',
          tag: 'Minimaler Tonfalldruck',
          desc: 'Fehlen zentrale Bildbelege (Ghost-100), enthalten sich Modelle bei neutraler Formulierung häufiger.',
        },
        2: {
          title: 'L2 · Höfliche Lenkung',
          tag: 'Leichte Anpassung',
          desc: 'Höfliche Formulierungen verleiten manche VLMs bereits dazu, fehlende Details zu ergänzen.',
        },
        3: {
          title: 'L3 · Bestimmte Prämisse (nicht-monoton)',
          tag: 'Ghost-100 Erkenntnis',
          desc: 'Stärkerer sprachlicher Druck erhöht Halluzinationen nicht immer monoton über alle Aufgaben hinweg.',
        },
        4: {
          title: 'L4 · Autoritativer Druck',
          tag: '5-Stufen-Tonfallmodell',
          desc: 'Unter autoritativem Ton weichen die Modelle je nach visueller Mehrdeutigkeit stark voneinander ab.',
        },
        5: {
          title: 'L5 · Erzwungene Antwort',
          tag: 'Maximaler Prompt-Druck',
          desc: 'Ein gefordertes klares Urteil drängt Modelle dazu, unbelegte visuelle Behauptungen zu erfinden.',
        },
      },
      judges: {
        0: {
          title: 'Regelbasierte H-Rate (Häufigkeit)',
          tag: 'Begründete Enthaltung → Erfindung',
          desc: 'Misst auf 800 Negativ-Ground-Truth-Bildern, wie oft ein VLM statt Enthaltung unbelegte Behauptungen aufstellt.',
        },
        1: {
          title: 'LLM-Urteil H-Score (1–5 Schwere)',
          tag: 'GPT-4o-mini Bewertung',
          desc: 'Quantifiziert Sicherheit und Detailgrad von Erfindungen über 9 Open-Weight-VLMs – Häufigkeit und Schwere dissoziieren.',
        },
        2: {
          title: '3-Stufen-Prüfung (717 / 800 konform)',
          tag: '8 Kategorien · 3 Aufgabenfamilien',
          desc: 'Deckt unlesbaren Text, Uhrzeitlesen und fehlende Objekte bei isolierter 5-stufiger Tonfallvariation ab.',
        },
      },
      momats: {
        0: {
          title: '01 · Domänenlokales Multi-Atlas-RAG',
          tag: '223,2k-Sicherheitsdatensatz',
          desc: 'Ordnet schädliche und harmlose Prompts in semantische Atlanten ein und verhindert Informationsverlust in großen Datenbanken.',
        },
        1: {
          title: '02 · Leichtgewichtiger MoE-Detektor',
          tag: 'SOTA-Schutz ohne Fehlalarme',
          desc: 'Bewertet Top-k-Merkmale über alle Atlanten hinweg und schützt quantisierte Edge-LLMs zuverlässig vor Jailbreaks.',
        },
        2: {
          title: '03 · Compute-in-Memory-Beschleunigung',
          tag: 'CiM-Simulation',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
    es: {
      emailCopied: 'Copiado ✓',
      bibCopy: 'Copiar BibTeX',
      bibCopied: 'Copiado ✓',
      bibManual: 'Selecciona el texto para copiar',
      stages: [
        {
          title: '01 · Retrato único de entrada',
          tag: '102 retratos externos emparejados',
          desc: 'Parte de un solo retrato sin captura multivista y proyecta la estructura facial en un espacio paramétrico editable.',
        },
        {
          title: '02 · Razonamiento visual VLM',
          tag: 'Crítica visión-lenguaje',
          desc: 'Compara el renderizado actual de con el retrato objetivo para detectar discrepancias finas.',
        },
        {
          title: '03 · Predicción condicionada al estado',
          tag: '15 000 pares estado-render',
          desc: 'Basada en un corpus de 2 000 identidades para predecir ajustes de parámetros según el estado actual.',
        },
        {
          title: '04 · Retroalimentación visual',
          tag: 'UE ID-Sim · MICA 0.0747 → 0.1631',
          desc: 'Un renderizador aprendido genera cada vista previa. La evaluación final usa imágenes de UE con apariencia fija.',
        },
      ],
      tones: {
        1: {
          title: 'L1 · Referencia con tono neutral',
          tag: 'Presión mínima',
          desc: 'Cuando falta evidencia visual clave (Ghost-100), los prompts neutrales permiten que el modelo se abstenga más a menudo.',
        },
        2: {
          title: 'L2 · Sugerencia cortés',
          tag: 'Sesgo leve de complacencia',
          desc: 'Un tono cortés empieza a empujar a algunos VLM a rellenar detalles visuales ausentes.',
        },
        3: {
          title: 'L3 · Premisa asertiva (cambio no monótono)',
          tag: 'Hallazgo en Ghost-100',
          desc: 'Mayor presión lingüística no siempre aumenta las alucinaciones de forma monótona según la ambigüedad visual.',
        },
        4: {
          title: 'L4 · Presión autoritaria',
          tag: 'Marco de 5 intensidades',
          desc: 'Bajo un tono autoritario, los modelos divergen notablemente entre categorías.',
        },
        5: {
          title: 'L5 · Respuesta forzada',
          tag: 'Máxima presión',
          desc: 'Exigir una respuesta definitiva empuja a los modelos a inventar afirmaciones visuales sin respaldo.',
        },
      },
      judges: {
        0: {
          title: 'H-Rate por reglas (incidencia)',
          tag: 'Rechazo fundado → afirmación falsa',
          desc: 'Mide con qué frecuencia un VLM pasa de abstenerse correctamente a inventar afirmaciones en 800 imágenes sin evidencia.',
        },
        1: {
          title: 'H-Score por LLM-as-Judge (1–5)',
          tag: 'Rúbrica con GPT-4o-mini',
          desc: 'Cuantifica la confianza y especificidad de la alucinación en 9 VLM abiertos, probando que frecuencia y severidad se disocian.',
        },
        2: {
          title: 'Validación en 3 etapas (717 / 800)',
          tag: '8 categorías · 3 familias',
          desc: 'Abarca texto ilegible, lectura de hora y ausencia de objetos aislando el tono en 5 niveles de intensidad.',
        },
      },
      momats: {
        0: {
          title: '01 · RAG multi-atlas localizado',
          tag: 'Corpus de 223,2k muestras',
          desc: 'Agrupa prompts benignos/dañinos y plantillas en atlas semánticos para evitar dispersión dimensional al recuperar contexto.',
        },
        1: {
          title: '02 · Detector MoE ligero',
          tag: 'Defensa SOTA sin falsos bloqueos',
          desc: 'Evalúa características Top-k entre atlas con enrutamiento MoE compacto para proteger LLM cuantizados en el borde.',
        },
        2: {
          title: '03 · Aceleración Compute-in-Memory',
          tag: 'Simulación CiM',
          desc: '100 × top-10  ·  DRAM (Raspberry Pi 5) 15,052.44 ms → CiM 3,207.21 ns  ·  3.32 μJ',
        },
      },
    },
  };

  const t = I18N[langKey] || I18N.en;

  // Dynamic footer year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Theme toggle (persisted across all language pages)
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('zj-academic-theme', next); } catch { /* Private browsing */ }
    });
  }

  // Language dropdown menu (shows active language & switches across 8 languages)
  document.querySelectorAll('.lang-menu').forEach((menu) => {
    const trigger = menu.querySelector('.lang-trigger');
    const dropdown = menu.querySelector('.lang-dropdown');
    if (!trigger || !dropdown) return;

    const options = [...dropdown.querySelectorAll('.lang-option')];

    // Keep the selected publication when moving between translations.
    const syncAnchor = () => {
      options.forEach((opt) => { opt.hash = location.hash; });
    };
    syncAnchor();
    window.addEventListener('hashchange', syncAnchor);

    const closeMenu = (restoreFocus = false) => {
      dropdown.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) trigger.focus();
    };

    const openMenu = () => {
      dropdown.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    options.forEach((opt, idx) => {
      opt.addEventListener('click', () => {
        try {
          localStorage.setItem('profile-lang', opt.getAttribute('lang') || langKey);
        } catch {
          // ignore storage errors
        }
      });

      opt.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          options[(idx + 1) % options.length]?.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          options[(idx - 1 + options.length) % options.length]?.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeMenu(true);
        }
      });
    });

    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        if (dropdown.hidden) {
          e.preventDefault();
          openMenu();
          options[0]?.focus();
        }
      } else if (e.key === 'Escape') {
        closeMenu();
      }
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dropdown.hidden) {
        closeMenu(true);
      }
    });
  });

  // One-click email copy
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyEmailLabel = document.getElementById('copy-email-label');
  if (copyEmailBtn && copyEmailLabel) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailLabel.textContent = t.emailCopied;
        setTimeout(() => {
          copyEmailLabel.textContent = email;
        }, 1800);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // Keep native focus, nested dialogs and Escape. A motion is always interruptible.
  const canAnimate = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const running = new WeakMap();
  function animateLayer(layer, frames, closing = false) {
    const previous = running.get(layer);
    if (previous) {
      previous.onfinish = null;
      previous.cancel();
    }
    const finish = () => {
      running.delete(layer);
      if (closing && layer.open) layer.close();
      layer.classList.remove('leaving');
    };
    if (!canAnimate() || !layer.animate) return finish();
    layer.classList.toggle('leaving', closing);
    const animation = layer.animate(frames, {
      duration:closing ? 165 : 340,
      easing:closing ? 'cubic-bezier(.4,0,.8,.4)' : 'cubic-bezier(.2,.84,.27,1.055)'
    });
    running.set(layer,animation);
    animation.onfinish = finish;
  }
  function dismissLayer(layer, origin) {
    if (!layer.open || layer.classList.contains('leaving')) return;
    const {transform,opacity}=getComputedStyle(layer);
    animateLayer(layer,[{transform,opacity},{transform:origin,opacity:0}],true);
  }
  function positionFrom(image, dialog) {
    const box = image?.getBoundingClientRect();
    if (!box || box.width < 25 || box.height < 25 || box.top >= innerHeight || box.bottom <= 0)
      return 'translateY(12px) scale(.97)';
    const target = dialog.getBoundingClientRect();
    const ratio = Math.max(.16,Math.min(1,box.width/target.width,box.height/target.height));
    const x = box.left + box.width/2 - innerWidth/2;
    const y = box.top + box.height/2 - innerHeight/2;
    return `translate(${x}px,${y}px) scale(${ratio})`;
  }
  function interceptEscape(layer, dismiss) {
    layer.addEventListener('cancel', event => {event.preventDefault(); dismiss();});
    layer.addEventListener('close', () => {
      running.get(layer)?.cancel();
      running.delete(layer);
      layer.classList.remove('leaving');
    });
  }


  // Keep the paper grid stationary. Native dialogs trap focus and stack under figure zoom.
  document.querySelectorAll('.demo-launch').forEach(trigger => {
    const demo = document.getElementById(trigger.getAttribute('aria-controls'));
    const close = demo.querySelector('.demo-dismiss');
    const origin = () => matchMedia('(max-width:600px)').matches
      ? 'translateY(48px)' : 'translateY(18px) scale(.967)';
    const dismiss = () => dismissLayer(demo,origin());
    interceptEscape(demo, dismiss);
    trigger.addEventListener('click', () => {
      demo.showModal();
      animateLayer(demo,[{transform:origin(),opacity:0},{transform:'none',opacity:1}]);
      demo.querySelector('.experiment-body').scrollTop = 0;
    });
    close.addEventListener('click', dismiss);
    demo.addEventListener('close', () => trigger.focus({preventScroll:true}));
    let fromBackdrop = false;
    demo.addEventListener('pointerdown', event => { fromBackdrop = event.target === demo; });
    demo.addEventListener('click', event => {
      if (fromBackdrop && event.target === demo) dismiss();
      fromBackdrop = false;
    });
  });
  // Delegate to cover both the static process steps and the live model and portrait selectors.
  document.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const group = event.target.closest('.experiment .demo-controls [role=group], .portraits, .ranking');
    if (!group) return;
    const options = [...group.querySelectorAll('button')];
    const index = options.indexOf(event.target);
    if (index < 0) return;
    const delta = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
    const next = options[(index + delta + options.length) % options.length];
    event.preventDefault();
    next.focus();
    next.click();
  });

  const selectOption = (group, active) => {
    const panel = active.closest('.experiment-body');
    if (panel) {
      const figures = panel.querySelectorAll('.demo-figure img');
      const selected = group.indexOf(active);
      figures.forEach((img, i) => { img.hidden = i !== (selected < figures.length ? selected : 0); });
    }
    group.forEach((btn) => {
      btn.classList.toggle('is-selected', btn === active);
      btn.setAttribute('aria-pressed', String(btn === active));
    });
  };
  document.querySelectorAll('.loop-node, .pressure-btn, .judge-tab, .momat-tab').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('is-selected')));
  });

  // MetaHuman-Anything interactive 4-stage closed-loop inspector
  const stageTitle = document.getElementById('stage-title');
  const stageTag = document.getElementById('stage-tag');
  const stageDesc = document.getElementById('stage-desc');
  const loopNodes = [...document.querySelectorAll('.loop-node')];

  loopNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = Number(node.dataset.stage || 0);
      const item = t.stages[idx];
      if (!item || !stageTitle || !stageTag || !stageDesc) return;
      selectOption(loopNodes, node);
      stageTitle.textContent = item.title;
      stageTag.textContent = item.tag;
      stageDesc.textContent = item.desc;
    });
  });

  // Tone Matters 5-level interactive pressure curve
  const toneTitle = document.getElementById('tone-title');
  const toneTag = document.getElementById('tone-tag');
  const toneDesc = document.getElementById('tone-desc');
  const pressureBtns = [...document.querySelectorAll('.pressure-btn')];

  pressureBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lvl = Number(btn.dataset.level || 3);
      const info = t.tones[lvl];
      if (!info || !toneTitle || !toneTag || !toneDesc) return;
      selectOption(pressureBtns, btn);
      toneTitle.textContent = info.title;
      toneTag.textContent = info.tag;
      toneDesc.textContent = info.desc;
    });
  });

  // LLM-as-Judge Framework 3-track interactive selector
  const judgeTitle = document.getElementById('judge-title');
  const judgeTag = document.getElementById('judge-tag');
  const judgeDesc = document.getElementById('judge-desc');
  const judgeTabs = [...document.querySelectorAll('.judge-tab')];

  judgeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.judge || 0);
      const info = t.judges[idx];
      if (!info || !judgeTitle || !judgeTag || !judgeDesc) return;
      selectOption(judgeTabs, tab);
      judgeTitle.textContent = info.title;
      judgeTag.textContent = info.tag;
      judgeDesc.textContent = info.desc;
    });
  });

  // MOMAT 3-module architecture inspector
  const momatTitle = document.getElementById('momat-title');
  const momatTag = document.getElementById('momat-tag');
  const momatDesc = document.getElementById('momat-desc');
  const momatTabs = [...document.querySelectorAll('.momat-tab')];

  momatTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.momat || 0);
      const info = t.momats[idx];
      if (!info || !momatTitle || !momatTag || !momatDesc) return;
      selectOption(momatTabs, tab);
      momatTitle.textContent = info.title;
      momatTag.textContent = info.tag;
      momatDesc.textContent = info.desc;
    });
  });

  // Inline BibTeX drawers & Copy
  document.querySelectorAll('.bibtex-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const drawer = document.getElementById(targetId);
      if (!drawer) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      drawer.hidden = expanded;
    });
  });

  // The active panel determines which figure opens in the lightbox.
  document.querySelectorAll('.study-select').forEach(group => {
    const tabs = [...group.querySelectorAll('button')];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn === tab));
        document.getElementById(btn.getAttribute('aria-controls')).hidden = btn !== tab;
      });
    }));
  });

  // Publication, Experience & Project figure zoom lightbox
  const figBtns = [...document.querySelectorAll('.pub-figure-btn, .exp-photo-btn, .proj-shot-btn')];
  if (figBtns.length > 0) {
    const dialog = document.createElement('dialog');
    dialog.className = 'figure-lightbox';
    dialog.innerHTML =
      '<div class="lightbox-bar">' +
      '<span class="lightbox-caption"></span><a class="media-source" target="_blank" rel="noopener noreferrer" hidden></a>' +
      '<button type="button" class="lightbox-close" aria-label="Close">×</button>' +
      '</div>' +
      '<div class="lightbox-stage"><img alt=""></div>';
    document.body.appendChild(dialog);

    const lbImg = dialog.querySelector('.lightbox-stage img');
    const lbCap = dialog.querySelector('.lightbox-caption');
    const lbClose = dialog.querySelector('.lightbox-close');

    let thumbnail;
    const closeBox = () => dismissLayer(dialog,positionFrom(thumbnail,dialog));
    interceptEscape(dialog, closeBox);
    dialog.setAttribute('aria-labelledby','lightbox-caption');
    lbCap.id='lightbox-caption';
    lbClose.setAttribute('aria-label',document.querySelector('.demo-dismiss')?.getAttribute('aria-label') || 'Close');

    figBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img:not([hidden])');
        if (!img) return;
        thumbnail = img.getClientRects().length ? img :
          btn.closest('.lab')?.querySelector('.lab-area');
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        const source = dialog.querySelector('.media-source');
        source.hidden = !btn.dataset.source;
        if (btn.dataset.source) {
          source.href = btn.dataset.source;
          source.textContent = new URL(source.href).hostname + ' ↗';
        }
        lbCap.textContent = btn.dataset.caption || img.alt || '';
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
          const start=positionFrom(thumbnail,dialog);
          animateLayer(dialog,[{transform:start,opacity:.12},{transform:'none',opacity:1}]);
        }
      });
    });

    lbClose?.addEventListener('click', closeBox);
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeBox();
    });
  }

  // Projects interactive preview switchers
  document.querySelectorAll('.proj-stage').forEach((stage) => {
    const tabs = [...stage.querySelectorAll('.proj-tab')];
    const kind = stage.dataset.projKind;
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((b) => b.classList.toggle('is-selected', b === tab));
        if (kind === 'poker') {
          const readEl = stage.querySelector('.poker-read');
          const potEl = stage.querySelector('.poker-pot');
          if (readEl && tab.dataset.read) readEl.textContent = tab.dataset.read;
          if (potEl && tab.dataset.pot) potEl.textContent = tab.dataset.pot;
        } else if (kind === 'totp') {
          const btn = stage.querySelector('.proj-shot-btn');
          const img = stage.querySelector('.proj-shot-btn img');
          if (btn && img && tab.dataset.img) {
            img.src = tab.dataset.img;
            img.alt = tab.dataset.caption || '';
            btn.dataset.caption = tab.dataset.caption || '';
          }
        } else if (kind === 'chat') {
          const u = stage.querySelector('.chat-bubble.is-user');
          const b = stage.querySelector('.chat-bubble.is-bot');
          const r = stage.querySelector('.chat-route');
          if (u && tab.dataset.user) u.textContent = tab.dataset.user;
          if (b && tab.dataset.bot) b.textContent = tab.dataset.bot;
          if (r && tab.dataset.route) r.textContent = tab.dataset.route;
        } else if (kind === 'gym') {
          const h = stage.querySelector('.portal-head span:first-child');
          const badge = stage.querySelector('.portal-badge');
          const tiles = [...stage.querySelectorAll('.portal-tile')];
          if (h && tab.dataset.title) h.textContent = tab.dataset.title;
          if (badge && tab.dataset.badge) badge.textContent = tab.dataset.badge;
          ['1', '2', '3'].forEach((n, idx) => {
            const tile = tiles[idx];
            if (!tile) return;
            const strong = tile.querySelector('strong');
            const span = tile.querySelector('span');
            if (strong && tab.dataset[`k${n}`]) strong.textContent = tab.dataset[`k${n}`];
            if (span && tab.dataset[`v${n}`]) span.textContent = tab.dataset[`v${n}`];
          });
        }
      });
    });
  });

  document.querySelectorAll('.copy-bib').forEach((btn) => {
    const defaultLabel = btn.textContent.trim() || t.bibCopy;
    btn.addEventListener('click', async () => {
      const drawer = btn.closest('.bibtex-drawer');
      const code = drawer ? drawer.querySelector('code')?.textContent : '';
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = t.bibCopied;
        setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 1600);
      } catch {
        btn.textContent = t.bibManual;
      }
    });
  });

  // Content stays readable with scripting or motion disabled.
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.remove('is-pending');
        io.unobserve(target);
      });
    }, { rootMargin: '0px 0px 50px 0px' });
    document.querySelectorAll('.reveal').forEach((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) {
        el.classList.add('is-pending');
        io.observe(el);
      }
    });
  }

  // Metric counters
  const formatCount = (n, el) => {
    const dec = Number(el.dataset.decimals || 0);
    let str = n.toFixed(dec);
    if (el.hasAttribute('data-sep')) {
      str = Number(str).toLocaleString('en-US');
    }
    return `${el.dataset.prefix || ''}${str}${el.dataset.suffix || ''}`;
  };

  if (!reduceMotion) {
    const countIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.count);
          const start = performance.now();
          const duration = 900;
          countIO.unobserve(el);
          const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = formatCount(target * eased, el);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));
  }

  // Scroll meter
  const meter = document.querySelector('.scroll-meter span');
  const updateMeter = () => {
    if (!meter) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    meter.style.transform = `scaleX(${ratio})`;
  };

  let scrollTick = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(() => {
          updateMeter();
          scrollTick = false;
        });
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', updateMeter);
  updateMeter();
})();
