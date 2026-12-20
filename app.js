(() => {
  const STORAGE_KEY = 'quest_board_autonomous_v1';
  const AI_KEY_STORAGE = 'quest_board_gemini_key';
  const AI_MODEL_STORAGE = 'quest_board_gemini_model';
  const THEME_STORAGE = 'quest_board_theme';

  const CATEGORIES = {
    all: { label: 'Все', icon: '🗂️' },
    urgent: { label: 'Срочно', icon: '⚡' },
    shopping: { label: 'Покупки / Ozon', icon: '🛒' },
    fun: { label: 'Кайф / Еда', icon: '🍮' },
    home: { label: 'Дом и вещи', icon: '🏠' },
    health: { label: 'Здоровье', icon: '🩺' },
    system: { label: 'Система / Сон', icon: '⏰' }
  };

  const RANKS = [
    { lvl: 1, title: 'Новичок в Избранном', icon: '⚔️' },
    { lvl: 2, title: 'Охотник на Списки', icon: '🗡️' },
    { lvl: 3, title: 'Мастер Дробления', icon: '🪓' },
    { lvl: 4, title: 'Укротитель Боссов', icon: '🛡️' },
    { lvl: 5, title: 'Повелитель Порядка', icon: '👑' },
    { lvl: 6, title: 'Легенда Кайфа', icon: '🌟' }
  ];

  const STEP_XP = 25;
  const QUEST_CLEAR_BONUS = 50;

  const AI_SYSTEM_PROMPT = `Ты — умный игровой планировщик на русском языке. Дроби большие или хаотичные бытовые задачи на понятные, конкретные микро-шаги по 2–10 минут, чтобы человеку было легко начать без перегруза.
Отвечай строго в заданной JSON-схеме.
Категории: urgent (срочно), shopping (покупки/Ozon), system (система/сон/время), home (дом/вещи), health (здоровье), fun (еда/кайф).
Пиши коротко, практично, живым русским языком, без воды.`;

  function uid() {
    return Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  }

  function createDefaultQuests() {
    return [
      {
        id: uid(),
        title: 'Сварить облепиховый кисель и желе из морозилки',
        category: 'fun',
        badge: 'Облепиха + крахмал + желатин',
        expanded: true,
        rewardClaimed: false,
        steps: [
          { id: uid(), text: 'Взять 150–200 г замороженной облепихи + 850 мл воды, проварить 5 мин', done: false },
          { id: uid(), text: 'Раздавить ягоды толкушкой и процедить через сито (убрать косточки!)', done: false },
          { id: uid(), text: 'Добавить 4–5 ст. л. сахара и попробовать на сладость', done: false },
          { id: uid(), text: 'Кисель: размешать 3 ст. л. картофельного крахмала в 150 мл холодной воды → тонкой струйкой в кипяток → через 30 сек выключить', done: false },
          { id: uid(), text: 'Желе: замочить 25 г желатина в 100 мл холодной воды (10 мин) → растопить (НЕ кипятить!) → смешать с процеженным соком и в холодильник на 3–4 ч', done: false }
        ]
      },
      {
        id: uid(),
        title: 'Вывести пятна со шмоток через ИИ',
        category: 'home',
        badge: 'Не стирать в горячей!',
        expanded: false,
        rewardClaimed: false,
        steps: [
          { id: uid(), text: 'Собрать все вещи с пятнами в одну стопку', done: false },
          { id: uid(), text: 'Отфоткать каждое пятно + бирку с составом ткани', done: false },
          { id: uid(), text: 'Кинуть фотки ИИ и получить точные рецепты выведения', done: false },
          { id: uid(), text: 'Обработать пятна и постирать вещи', done: false }
        ]
      },
      {
        id: uid(),
        title: 'Сделать очки максимально дёшево',
        category: 'health',
        badge: 'до ~100 BYN',
        expanded: false,
        rewardClaimed: false,
        steps: [
          { id: uid(), text: 'Записаться на проверку зрения (поликлиника или бесплатно в оптике)', done: false },
          { id: uid(), text: 'Получить рецепт с диоптриями и межзрачковым (PD)', done: false },
          { id: uid(), text: 'Сравнить цены в Халва Оптик / Оптика 38 (базовые линзы без накруток)', done: false },
          { id: uid(), text: 'Заказать очки в пределах 100 BYN и забрать', done: false }
        ]
      },
      {
        id: uid(),
        title: 'Убрать небольшой шрам с руки максимально дёшево',
        category: 'health',
        badge: 'Зима — лучший сезон',
        expanded: false,
        rewardClaimed: false,
        steps: [
          { id: uid(), text: 'Глянуть прайс / позвонить в центр на Богдановича, 53 (clinicalcenter.by)', done: false },
          { id: uid(), text: 'Узнать цену платного лазера в городском кожвендиспансере', done: false },
          { id: uid(), text: 'Записаться на консультацию дерматокосметолога', done: false },
          { id: uid(), text: 'Уточнить план: лазерная шлифовка или силиконовый гель/пластырь', done: false }
        ]
      },
      {
        id: uid(),
        title: 'Кайфовые будильники и контроль времени на двоих',
        category: 'system',
        badge: '⏸️ На паузе пока',
        expanded: false,
        rewardClaimed: false,
        steps: [
          { id: uid(), text: 'Обсудить с Машей: умная лампа / LED-часы / почасовой сигнал / общие напоминалки', done: false },
          { id: uid(), text: 'Выбрать 1–2 простых варианта на тест и настроить', done: false }
        ]
      },
      {
        id: uid(),
        title: 'Подписка GPT — отключить автопродление',
        category: 'urgent',
        badge: 'до 22 дек ✅',
        expanded: false,
        rewardClaimed: true,
        steps: [
          { id: uid(), text: 'Открыть настройки биллинга GPT', done: true },
          { id: uid(), text: 'Отключить автопродление (доступ сохранится до 22 дек)', done: true },
          { id: uid(), text: 'Ждать возможного промо до 22 дек', done: true }
        ]
      },
      {
        id: uid(),
        title: 'Ozon для сна и Маши: меховая маска + беруши',
        category: 'system',
        badge: 'Заказано ✅',
        expanded: false,
        rewardClaimed: true,
        steps: [
          { id: uid(), text: 'Проверить меховую маску для Маши (ozon.by/t/EB26bd3)', done: true },
          { id: uid(), text: 'Проверить и заказать беруши для сна', done: true },
          { id: uid(), text: 'Оформить заказ на Ozon', done: true }
        ]
      },
      {
        id: uid(),
        title: 'Шнур на Ozon для оригинал-зарядки MacBook M1',
        category: 'shopping',
        badge: 'PandaByte 100W · 7,30 BYN ✅',
        expanded: false,
        rewardClaimed: true,
        steps: [
          { id: uid(), text: 'Найти USB-C → USB-C 100W PD, 2 м, нейлон', done: true },
          { id: uid(), text: 'Проверить характеристики и отзывы (4.9★ · 6 834 отзыва)', done: true },
          { id: uid(), text: 'Заказать на Ozon', done: true }
        ]
      },
      {
        id: uid(),
        title: 'База для тонн желе и киселя за копейки',
        category: 'fun',
        badge: 'Крахмал 7 BYN/кг + желатин ✅',
        expanded: false,
        rewardClaimed: true,
        steps: [
          { id: uid(), text: 'Взять картофельный крахмал (7 BYN/кг — пушка!)', done: true },
          { id: uid(), text: 'Попросить маму купить желатин', done: true },
          { id: uid(), text: 'Найти облепиху в морозилке', done: true }
        ]
      }
    ];
  }

  function createDefaultRewards() {
    return [
      { id: uid(), title: '🍊 Огромная миска облепихового желе / киселя', cost: 40 },
      { id: uid(), title: '🎮 Час полного чилла без чувства вины', cost: 80 },
      { id: uid(), title: '🍕 Вкусняшка или доставка еды', cost: 150 },
      { id: uid(), title: '🎬 Уютный киновечер с Машей', cost: 200 }
    ];
  }

  function createDefaultState() {
    return {
      xp: 500,
      coins: 240,
      combo: 4,
      soundOn: true,
      quests: createDefaultQuests(),
      rewards: createDefaultRewards()
    };
  }

  // Fallback templates (offline / no API key)
  function buildSplitTemplate(type, titleRaw) {
    const name = (titleRaw || 'задачу').trim();
    const short = name.length > 36 ? name.slice(0, 36) + '…' : name;
    switch (type) {
      case 'shopping':
        return [
          `Определить 2–3 главных параметра и бюджет для «${short}»`,
          'Найти 3 лучших варианта и сравнить отзывы',
          'Добавить лучший вариант в корзину',
          'Оформить заказ и забрать в ПВЗ'
        ];
      case 'service':
        return [
          `Найти 2–3 проверенных места и сравнить цены («${short}»)`,
          'Позвонить / написать и уточнить детали',
          'Записаться на удобное время',
          'Подготовить всё нужное и сходить'
        ];
      case 'home':
        return [
          `Микро-старт (2 мин): собрать всё по «${short}» в одном месте`,
          'Рассортировать: сделать сейчас / отложить / выкинуть',
          'Выполнить основную часть (таймер на 15 мин)',
          'Довести до финала и убрать на место'
        ];
      case 'idea':
        return [
          `Выписать 3 простых варианта решения для «${short}»`,
          'Выбрать самый кайфовый и лёгкий вариант',
          'Протестировать 1 день',
          'Подкрутить то, что неудобно'
        ];
      case 'micro':
      default:
        return [
          `Старт (2 мин): открыть и подготовить всё для «${short}»`,
          'Сделать самый лёгкий первый кусочек',
          'Сделать основную половину дела',
          'Закрыть хвосты и забрать опыт'
        ];
    }
  }

  function detectCategoryAndTemplate(text) {
    const t = (text || '').toLowerCase();
    if (/(озон|ozon|wb|вайлд|купи|заказ|шнур|кабел|маск|беруш|товар|корзин|дешев)/.test(t)) return { category: 'shopping', template: 'shopping' };
    if (/(врач|шрам|очки|зрен|зуб|клиник|лазер|анализ|аптек|здоров)/.test(t)) return { category: 'health', template: 'service' };
    if (/(убр|пятн|стир|шмот|комнат|балкон|мыть|посуд|разобр|вещ)/.test(t)) return { category: 'home', template: 'home' };
    if (/(желе|кисел|облепих|еда|готов|вкусн|рецепт|чай|кофе|торт)/.test(t)) return { category: 'fun', template: 'micro' };
    if (/(будиль|сон|время|придум|настро|систем|план|бот|прилож)/.test(t)) return { category: 'system', template: 'idea' };
    if (/(срочн|до |подписк|оплат|дедлайн|сегодня|завтра)/.test(t)) return { category: 'urgent', template: 'micro' };
    return { category: 'system', template: 'micro' };
  }

  // AI Integration (Server /api/ai-split OR direct Gemini Interactions REST v1)
  let serverAiAvailable = false;

  async function probeServerAi() {
    try {
      const res = await fetch('./api/ai-split', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        serverAiAvailable = Boolean(data && data.serverAi);
      }
    } catch (e) {
      serverAiAvailable = false;
    }
    updateAiStatusUI();
  }

  function getClientApiKey() {
    try { return (localStorage.getItem(AI_KEY_STORAGE) || '').trim(); } catch { return ''; }
  }

  function getSelectedModel() {
    try { return localStorage.getItem(AI_MODEL_STORAGE) || 'gemini-helium'; } catch { return 'gemini-helium'; }
  }

  function hasAiReady() {
    return serverAiAvailable || Boolean(getClientApiKey());
  }

  function getAiSchema(mode) {
    if (mode === 'inbox') {
      return {
        type: 'object',
        properties: {
          quests: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                category: { type: 'string', enum: ['urgent', 'shopping', 'system', 'home', 'health', 'fun'] },
                badge: { type: 'string' },
                steps: { type: 'array', items: { type: 'string' } }
              },
              required: ['title', 'category', 'steps']
            }
          }
        },
        required: ['quests']
      };
    }
    if (mode === 'micro') {
      return {
        type: 'object',
        properties: { steps: { type: 'array', items: { type: 'string' } } },
        required: ['steps']
      };
    }
    return {
      type: 'object',
      properties: {
        title: { type: 'string' },
        category: { type: 'string', enum: ['urgent', 'shopping', 'system', 'home', 'health', 'fun'] },
        badge: { type: 'string' },
        steps: { type: 'array', items: { type: 'string' } }
      },
      required: ['title', 'category', 'steps']
    };
  }

  function buildAiPrompt(mode, text) {
    if (mode === 'inbox') {
      return `Разбери эту хаотичную заметку / свалку из Избранного на отдельные квесты (задачи). Каждую задачу раздроби на 2–5 конкретных микро-шагов.\n\nТекст:\n${text}`;
    }
    if (mode === 'micro') {
      return `Этот шаг кажется слишком большим или ленивым. Раздроби его на 2–4 крошечных элементарных действия по 1–5 минут, чтобы легко начать:\n\n${text}`;
    }
    return `Преврати эту задачу в понятный квест и раздроби её на 3–6 конкретных, практичных микро-шагов:\n\n${text}`;
  }

  function extractInteractionText(data) {
    if (!data) return '';
    if (typeof data.output_text === 'string') return data.output_text;
    const chunks = [];
    for (const step of data.steps || []) {
      if (step.type === 'model_output') {
        for (const item of step.content || []) {
          if (item.type === 'text' && item.text) chunks.push(item.text);
        }
      }
    }
    return chunks.join('');
  }

  async function callAi(mode, text) {
    const selectedModel = getSelectedModel();

    if (serverAiAvailable) {
      const res = await fetch('./api/ai-split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, text, model: selectedModel })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Ошибка сервера (${res.status})`);
      }
      return await res.json();
    }

    const key = getClientApiKey();
    if (!key) throw new Error('NO_KEY');

    const chain = [...new Set([
      selectedModel,
      'gemini-helium',
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-4-hydrogen'
    ])];

    let lastErr = null;
    for (const m of chain) {
      const res = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key
        },
        body: JSON.stringify({
          model: m,
          system_instruction: AI_SYSTEM_PROMPT,
          input: buildAiPrompt(mode, text.slice(0, 4000)),
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: getAiSchema(mode)
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = extractInteractionText(data);
        return JSON.parse(rawText);
      }

      const errData = await res.json().catch(() => ({}));
      const msg = errData?.error?.message || `Gemini API ошибка (${res.status})`;
      lastErr = new Error(msg);

      // Stop immediately on auth/key errors; retry next model on 404/429/500/503/high demand
      const retryable = [404, 429, 500, 502, 503, 504].includes(res.status)
        || /high demand|overload|unavailable|not found|resource exhausted/i.test(msg);
      if (!retryable) throw lastErr;
    }

    throw lastErr || new Error('Все модели Gemini временно перегружены');
  }

  // URL Share import/export
  function encodeShareState(st) {
    const json = JSON.stringify(st);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeShareState(hashStr) {
    try {
      const b64 = hashStr.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json);
      if (parsed && Array.isArray(parsed.quests)) return parsed;
    } catch (e) {}
    return null;
  }

  // State init
  let state = loadState();
  let activeFilter = 'all';
  let showCompleted = true;
  let focusTarget = null;
  let editingQuestId = null;
  let splittingStepRef = null;
  let undoSnapshot = null;
  let toastTimer = null;

  function loadState() {
    if (window.location.hash.startsWith('#board=')) {
      const shared = decodeShareState(window.location.hash.slice(7));
      if (shared) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(shared)); } catch {}
        history.replaceState(null, '', window.location.pathname + window.location.search);
        setTimeout(() => showToast('🔗 Доска загружена из ссылки!'), 300);
        return {
          xp: shared.xp || 0,
          coins: shared.coins || 0,
          combo: shared.combo || 0,
          soundOn: shared.soundOn !== false,
          quests: shared.quests,
          rewards: Array.isArray(shared.rewards) ? shared.rewards : createDefaultRewards()
        };
      }
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.quests)) {
          return {
            xp: parsed.xp || 0,
            coins: parsed.coins || 0,
            combo: parsed.combo || 0,
            soundOn: parsed.soundOn !== false,
            quests: parsed.quests,
            rewards: Array.isArray(parsed.rewards) ? parsed.rewards : createDefaultRewards()
          };
        }
      }
    } catch (e) {}
    return createDefaultState();
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  // Theme
  function applyTheme(mode) {
    document.documentElement.classList.toggle('light', mode === 'light');
    document.getElementById('themeToggleBtn').textContent = mode === 'light' ? '🌙' : '☀️';
    try { localStorage.setItem(THEME_STORAGE, mode); } catch {}
  }
  applyTheme((() => { try { return localStorage.getItem(THEME_STORAGE) || 'dark'; } catch { return 'dark'; } })());

  // Sound FX
  let audioCtx = null;
  function playSound(kind) {
    if (!state.soundOn) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const tone = (freq, start, dur, type = 'triangle', gainVal = 0.12) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(gainVal, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur);
      };
      if (kind === 'hit') {
        tone(380 + Math.min(state.combo, 8) * 35, 0, 0.09, 'triangle', 0.13);
        tone(620 + Math.min(state.combo, 8) * 45, 0.04, 0.12, 'sine', 0.1);
      } else if (kind === 'boss') {
        tone(523.25, 0, 0.12, 'triangle', 0.15);
        tone(659.25, 0.08, 0.12, 'triangle', 0.15);
        tone(783.99, 0.16, 0.16, 'triangle', 0.15);
        tone(1046.5, 0.25, 0.3, 'sine', 0.16);
      } else if (kind === 'split') {
        tone(720, 0, 0.06, 'sine', 0.09);
        tone(960, 0.05, 0.08, 'sine', 0.09);
      } else if (kind === 'buy') {
        tone(587.33, 0, 0.1, 'sine', 0.13);
        tone(880, 0.09, 0.2, 'triangle', 0.14);
      }
    } catch (e) {}
  }

  // Confetti canvas
  const canvas = document.getElementById('fxCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animRunning = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnConfetti(x, y, count = 24) {
    const palette = ['#6366f1', '#22c55e', '#f59e0b', '#ec4899', '#38bdf8', '#a855f7'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 4 + Math.random() * 5,
        color: palette[i % palette.length],
        life: 1,
        decay: 0.018 + Math.random() * 0.015,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25
      });
    }
    if (!animRunning) {
      animRunning = true;
      requestAnimationFrame(tickParticles);
    }
  }

  function tickParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rot += p.vrot;
      p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    if (particles.length > 0) requestAnimationFrame(tickParticles);
    else { animRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  function showFloatingText(text, x, y, colorVar = '--success') {
    const el = document.createElement('div');
    el.className = 'floating-xp';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = `var(${colorVar})`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  function showToast(msg, allowUndo = false) {
    const toast = document.getElementById('toast');
    document.getElementById('toastText').textContent = msg;
    document.getElementById('toastUndoBtn').classList.toggle('hidden', !allowUndo);
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      undoSnapshot = null;
    }, 4500);
  }

  function getLevelInfo(xp) {
    let lvl = 1;
    let needed = 150;
    let rem = xp;
    while (rem >= needed) {
      rem -= needed;
      lvl++;
      needed = 150 + (lvl - 1) * 75;
    }
    return {
      lvl,
      current: rem,
      needed,
      pct: Math.min(100, Math.round((rem / needed) * 100)),
      rank: RANKS[Math.min(lvl - 1, RANKS.length - 1)]
    };
  }

  function isQuestDone(q) {
    return q.steps.length > 0 && q.steps.every(s => s.done);
  }

  function questTypeLabel(q) {
    if (q.steps.length >= 4) return { text: '👹 Босс', cls: 'badge-soft-error' };
    if (q.steps.length >= 2) return { text: '👾 Квест', cls: 'badge-soft-primary' };
    return { text: '🟢 Моб', cls: 'badge-soft-success' };
  }

  function pickFocusTarget(avoidSame = false) {
    const candidates = [];
    for (const q of state.quests) {
      if ((q.badge || '').includes('На паузе')) continue;
      const nextStep = q.steps.find(s => !s.done);
      if (nextStep) {
        candidates.push({ questId: q.id, stepId: nextStep.id, weight: q.category === 'urgent' ? 3 : 1 });
      }
    }
    // fallback if only paused quests remain
    if (candidates.length === 0) {
      for (const q of state.quests) {
        const nextStep = q.steps.find(s => !s.done);
        if (nextStep) candidates.push({ questId: q.id, stepId: nextStep.id, weight: 1 });
      }
    }
    if (candidates.length === 0) { focusTarget = null; return; }
    let pool = candidates;
    if (avoidSame && focusTarget && candidates.length > 1) {
      pool = candidates.filter(c => !(c.questId === focusTarget.questId && c.stepId === focusTarget.stepId));
    }
    if (!avoidSame && focusTarget) {
      const stillValid = candidates.find(c => c.questId === focusTarget.questId && c.stepId === focusTarget.stepId);
      if (stillValid) return;
    }
    if (!avoidSame) {
      focusTarget = { questId: pool[0].questId, stepId: pool[0].stepId };
      return;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    focusTarget = { questId: chosen.questId, stepId: chosen.stepId };
  }

  function toggleStep(questId, stepId, ev) {
    const q = state.quests.find(x => x.id === questId);
    if (!q) return;
    const step = q.steps.find(s => s.id === stepId);
    if (!step) return;

    const wasDone = isQuestDone(q);
    step.done = !step.done;

    const rect = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : null;
    const fxX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const fxY = rect ? rect.top : window.innerHeight / 3;

    if (step.done) {
      state.combo = Math.min(state.combo + 1, 10);
      const mult = state.combo >= 3 ? 1.5 : 1;
      const gainedXp = Math.round(STEP_XP * mult);
      const gainedCoins = Math.round(10 * mult);
      state.xp += gainedXp;
      state.coins += gainedCoins;

      if (isQuestDone(q) && !q.rewardClaimed) {
        q.rewardClaimed = true;
        state.xp += QUEST_CLEAR_BONUS;
        state.coins += 30;
        playSound('boss');
        spawnConfetti(fxX, fxY, 46);
        showFloatingText(`🏆 БОСС ПОВЕРЖЕН! +${gainedXp + QUEST_CLEAR_BONUS} XP`, fxX, fxY - 8, '--warning');
        showToast(`Победа! «${q.title}» закрыт (+${QUEST_CLEAR_BONUS} XP, +30 🪙)`);
      } else {
        playSound('hit');
        spawnConfetti(fxX, fxY, 14);
        showFloatingText(`⚔️ -1 HP · +${gainedXp} XP`, fxX, fxY, '--success');
      }

      setTimeout(() => {
        const el = document.querySelector(`[data-quest-card="${questId}"]`);
        if (el) {
          el.classList.remove('animate-hit');
          void el.offsetWidth;
          el.classList.add('animate-hit');
        }
      }, 10);
    } else {
      state.combo = 0;
      state.xp = Math.max(0, state.xp - STEP_XP);
      state.coins = Math.max(0, state.coins - 10);
      if (wasDone && q.rewardClaimed) {
        q.rewardClaimed = false;
        state.xp = Math.max(0, state.xp - QUEST_CLEAR_BONUS);
        state.coins = Math.max(0, state.coins - 30);
      }
    }

    saveState();
    pickFocusTarget(false);
    render();
  }

  function addStepToQuest(questId, text) {
    const clean = text.trim();
    if (!clean) return;
    const q = state.quests.find(x => x.id === questId);
    if (!q) return;
    q.steps.push({ id: uid(), text: clean, done: false });
    q.expanded = true;
    saveState();
    pickFocusTarget(false);
    render();
  }

  function removeStepFromQuest(questId, stepId) {
    const q = state.quests.find(x => x.id === questId);
    if (!q) return;
    undoSnapshot = JSON.stringify(state);
    q.steps = q.steps.filter(s => s.id !== stepId);
    if (q.steps.length === 0) q.steps.push({ id: uid(), text: q.title, done: false });
    saveState();
    pickFocusTarget(false);
    render();
    showToast('Шаг удалён', true);
  }

  function deleteQuest(questId) {
    const q = state.quests.find(x => x.id === questId);
    if (!q) return;
    undoSnapshot = JSON.stringify(state);
    state.quests = state.quests.filter(x => x.id !== questId);
    saveState();
    pickFocusTarget(false);
    render();
    showToast(`Квест «${q.title}» удалён`, true);
  }

  // UI Rendering
  function updateAiStatusUI() {
    const ready = hasAiReady();
    const dot = document.getElementById('aiDot');
    const lbl = document.getElementById('aiStatusLabel');
    const hint = document.getElementById('aiQuickHint');
    dot.className = `dot ${ready ? 'dot-on' : 'dot-off'}`;
    lbl.textContent = serverAiAvailable ? 'ИИ (Cloud)' : ready ? 'ИИ (Gemini)' : 'ИИ: ключ';
    hint.innerHTML = ready
      ? '✨ <strong>Gemini ИИ активен</strong>'
      : 'Работают умные шаблоны · <button id="inlineKeyBtn" type="button" style="background:none;border:none;color:var(--primary-hover);text-decoration:underline;cursor:pointer;font-size:12px;padding:0;">подключить Gemini ИИ</button>';
    const inlineBtn = document.getElementById('inlineKeyBtn');
    if (inlineBtn) inlineBtn.onclick = openAiSettingsModal;
  }

  function renderHUD() {
    const info = getLevelInfo(state.xp);
    document.getElementById('heroAvatar').textContent = info.rank.icon;
    document.getElementById('heroLevelBadge').textContent = `Ур. ${info.lvl}`;
    document.getElementById('heroRank').textContent = info.rank.title;
    document.getElementById('xpText').textContent = `${info.current} / ${info.needed} XP`;
    document.getElementById('xpFill').style.width = `${info.pct}%`;

    const comboEl = document.getElementById('comboBadge');
    if (state.combo >= 2) {
      comboEl.classList.remove('hidden');
      comboEl.textContent = state.combo >= 3 ? `🔥 Комбо x${state.combo} (×1.5)` : `🔥 Комбо x${state.combo}`;
    } else {
      comboEl.classList.add('hidden');
    }

    const totalQuests = state.quests.length;
    const doneQuests = state.quests.filter(isQuestDone).length;
    const totalSteps = state.quests.reduce((a, q) => a + q.steps.length, 0);
    const doneSteps = state.quests.reduce((a, q) => a + q.steps.filter(s => s.done).length, 0);

    document.getElementById('statQuests').textContent = `${doneQuests}/${totalQuests}`;
    document.getElementById('statSteps').textContent = `${doneSteps}/${totalSteps}`;
    document.getElementById('statCoins').textContent = `🪙 ${state.coins}`;
    document.getElementById('headerCoins').textContent = String(state.coins);
    document.getElementById('soundToggleBtn').textContent = state.soundOn ? '🔊' : '🔇';
    updateAiStatusUI();
  }

  function renderFocusArena() {
    pickFocusTarget(false);
    const titleEl = document.getElementById('focusStepTitle');
    const hintEl = document.getElementById('focusStepHint');
    const tagEl = document.getElementById('focusQuestTag');
    const strikeBtn = document.getElementById('strikeFocusBtn');
    const rerollBtn = document.getElementById('rerollFocusBtn');
    const splitBtn = document.getElementById('splitFocusStepBtn');

    if (!focusTarget) {
      tagEl.textContent = '';
      titleEl.textContent = '🎉 Все боссы повержены! Доска полностью чистая!';
      hintEl.textContent = 'Трать монеты в магазине кайфа или закидывай новые дела сверху.';
      strikeBtn.classList.add('hidden');
      rerollBtn.classList.add('hidden');
      splitBtn.classList.add('hidden');
      return;
    }

    const q = state.quests.find(x => x.id === focusTarget.questId);
    const s = q ? q.steps.find(x => x.id === focusTarget.stepId) : null;
    if (!q || !s) return;

    strikeBtn.classList.remove('hidden');
    rerollBtn.classList.remove('hidden');
    splitBtn.classList.remove('hidden');

    const cat = CATEGORIES[q.category] || CATEGORIES.system;
    const rem = q.steps.filter(st => !st.done).length;
    tagEl.textContent = `${cat.icon} ${q.title}`;
    titleEl.textContent = s.text;
    hintEl.textContent = `Осталось ударов по квесту: ${rem} из ${q.steps.length}${q.badge ? ' · ' + q.badge : ''}`;
    const xpPreview = state.combo >= 2 ? Math.round(STEP_XP * 1.5) : STEP_XP;
    strikeBtn.textContent = `⚔️ Сделано! (+${xpPreview} XP)`;
  }

  function renderFilters() {
    const bar = document.getElementById('filterBar');
    bar.innerHTML = '';
    Object.entries(CATEGORIES).forEach(([key, meta]) => {
      const count = key === 'all'
        ? state.quests.filter(q => showCompleted || !isQuestDone(q)).length
        : state.quests.filter(q => q.category === key && (showCompleted || !isQuestDone(q))).length;
      if (key !== 'all' && count === 0) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ${activeFilter === key ? 'btn-primary' : 'btn-ghost'}`;
      btn.textContent = `${meta.icon} ${meta.label} (${count})`;
      btn.onclick = () => {
        activeFilter = key;
        renderFilters();
        renderQuests();
      };
      bar.appendChild(btn);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderQuests() {
    const list = document.getElementById('questList');
    list.innerHTML = '';

    let visible = state.quests.filter(q => {
      if (activeFilter !== 'all' && q.category !== activeFilter) return false;
      if (!showCompleted && isQuestDone(q)) return false;
      return true;
    });

    visible.sort((a, b) => {
      const aDone = isQuestDone(a) ? 1 : 0;
      const bDone = isQuestDone(b) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const aPaused = (a.badge || '').includes('На паузе') ? 1 : 0;
      const bPaused = (b.badge || '').includes('На паузе') ? 1 : 0;
      if (aPaused !== bPaused) return aPaused - bPaused;
      const aUrg = a.category === 'urgent' ? 0 : 1;
      const bUrg = b.category === 'urgent' ? 0 : 1;
      return aUrg - bUrg;
    });

    if (visible.length === 0) {
      list.innerHTML = `<div class="card" style="text-align:center;padding:32px;"><div style="font-size:26px;">✨</div><p class="title-md" style="margin-top:6px;">Пусто!</p><p class="muted">Добавь квест сверху или переключи фильтр.</p></div>`;
      return;
    }

    visible.forEach(q => {
      const doneCount = q.steps.filter(s => s.done).length;
      const totalCount = q.steps.length;
      const hpLeft = totalCount - doneCount;
      const hpPct = totalCount ? Math.round((hpLeft / totalCount) * 100) : 0;
      const completed = isQuestDone(q);
      const cat = CATEGORIES[q.category] || CATEGORIES.system;
      const typeBadge = questTypeLabel(q);

      const card = document.createElement('article');
      card.dataset.questCard = q.id;
      card.className = `card quest-card ${completed ? 'card-done' : q.category === 'urgent' ? 'card-urgent' : ''}`;

      const head = document.createElement('div');
      head.className = 'quest-head';

      const topRow = document.createElement('div');
      topRow.className = 'row-between';
      topRow.style.alignItems = 'flex-start';

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'quest-title-btn';
      titleBtn.onclick = () => { q.expanded = !q.expanded; saveState(); renderQuests(); };
      titleBtn.innerHTML = `
        <div class="row-wrap">
          <span class="badge ${completed ? 'badge-soft-success' : typeBadge.cls}">${completed ? '🏆 Побеждён' : typeBadge.text}</span>
          <span class="muted">${cat.icon} ${cat.label}</span>
          ${q.badge ? `<span class="badge badge-muted">${escapeHtml(q.badge)}</span>` : ''}
        </div>
        <div class="title-md ${completed ? 'quest-title-done' : ''}">${escapeHtml(q.title)}</div>
      `;

      const actions = document.createElement('div');
      actions.className = 'row';
      actions.style.gap = '4px';

      const splitBtn = document.createElement('button');
      splitBtn.type = 'button';
      splitBtn.className = 'btn btn-icon btn-ghost';
      splitBtn.title = 'Редактировать / раздробить с ИИ';
      splitBtn.textContent = '🔪';
      splitBtn.onclick = () => openQuestModal(q, false);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'btn btn-icon btn-ghost';
      toggleBtn.textContent = q.expanded ? '▲' : '▼';
      toggleBtn.onclick = () => { q.expanded = !q.expanded; saveState(); renderQuests(); };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-icon btn-ghost';
      delBtn.title = 'Удалить квест';
      delBtn.textContent = '🗑';
      delBtn.onclick = () => deleteQuest(q.id);

      actions.append(splitBtn, toggleBtn, delBtn);
      topRow.append(titleBtn, actions);

      const hpColor = completed ? 'var(--success)' : hpPct <= 35 ? 'var(--warning)' : 'var(--error)';
      const hpWrap = document.createElement('div');
      hpWrap.className = 'col';
      hpWrap.style.gap = '4px';
      hpWrap.innerHTML = `
        <div class="row-between muted">
          <span>${completed ? 'HP босса: 0 — задача закрыта!' : `HP босса: осталось ${hpLeft} из ${totalCount}`}</span>
          <span class="mono" style="font-weight:700;color:${completed ? 'var(--success)' : 'var(--fg)'};">${doneCount}/${totalCount}</span>
        </div>
        <div class="progress-track progress-track-sm">
          <div class="progress-fill" style="width:${completed ? 100 : hpPct}%;background:${hpColor};"></div>
        </div>
      `;

      head.append(topRow, hpWrap);
      card.appendChild(head);

      if (q.expanded) {
        const body = document.createElement('div');
        body.className = 'quest-body';

        q.steps.forEach((step, idx) => {
          const row = document.createElement('div');
          row.className = 'step-row';

          const check = document.createElement('button');
          check.type = 'button';
          check.className = `step-check ${step.done ? 'done' : ''}`;
          check.textContent = step.done ? '✓' : String(idx + 1);
          check.onclick = (ev) => toggleStep(q.id, step.id, ev);

          const textBtn = document.createElement('button');
          textBtn.type = 'button';
          textBtn.className = `step-text ${step.done ? 'done' : ''}`;
          textBtn.textContent = step.text;
          textBtn.onclick = (ev) => toggleStep(q.id, step.id, ev);

          const tools = document.createElement('div');
          tools.className = 'row';
          tools.style.gap = '2px';

          if (!step.done) {
            const sBtn = document.createElement('button');
            sBtn.type = 'button';
            sBtn.className = 'step-mini-btn';
            sBtn.title = 'Раздробить этот шаг ещё мельче';
            sBtn.textContent = '🔪';
            sBtn.onclick = () => openSplitStepModal(q.id, step.id);
            tools.appendChild(sBtn);
          }

          const rmBtn = document.createElement('button');
          rmBtn.type = 'button';
          rmBtn.className = 'step-mini-btn danger';
          rmBtn.title = 'Удалить шаг';
          rmBtn.textContent = '✕';
          rmBtn.onclick = () => removeStepFromQuest(q.id, step.id);
          tools.appendChild(rmBtn);

          row.append(check, textBtn, tools);
          body.appendChild(row);
        });

        const addForm = document.createElement('form');
        addForm.className = 'add-step-form';
        addForm.onsubmit = (e) => {
          e.preventDefault();
          const inp = addForm.querySelector('input');
          if (inp.value.trim()) {
            addStepToQuest(q.id, inp.value);
            inp.value = '';
          }
        };
        addForm.innerHTML = `
          <input class="input" type="text" placeholder="＋ Добавить ещё микро-шаг..." style="padding:7px 10px;font-size:12px;" />
          <button type="submit" class="btn">Добавить</button>
        `;
        body.appendChild(addForm);
        card.appendChild(body);
      }

      list.appendChild(card);
    });
  }

  function render() {
    renderHUD();
    renderFocusArena();
    renderFilters();
    renderQuests();
  }

  // Modal: Add / Edit Quest
  const questModal = document.getElementById('questModal');
  const modalQuestTitle = document.getElementById('modalQuestTitle');
  const modalQuestCategory = document.getElementById('modalQuestCategory');
  const modalQuestBadge = document.getElementById('modalQuestBadge');
  const modalQuestSteps = document.getElementById('modalQuestSteps');
  const modalStepCount = document.getElementById('modalStepCount');

  function updateModalStepCounter() {
    const n = modalQuestSteps.value.split('\n').map(l => l.trim()).filter(Boolean).length;
    modalStepCount.textContent = `${n} ${n === 1 ? 'шаг' : n >= 2 && n <= 4 ? 'шага' : 'шагов'}`;
  }
  modalQuestSteps.addEventListener('input', updateModalStepCounter);

  function openQuestModal(existingQuest = null, prefillTitle = '') {
    editingQuestId = existingQuest ? existingQuest.id : null;
    document.getElementById('modalTitle').textContent = existingQuest ? '🔪 Редактировать и раздробить' : '⚔️ Новый квест';
    if (existingQuest) {
      modalQuestTitle.value = existingQuest.title;
      modalQuestCategory.value = existingQuest.category;
      modalQuestBadge.value = existingQuest.badge || '';
      modalQuestSteps.value = existingQuest.steps.map(s => s.text).join('\n');
    } else {
      const g = detectCategoryAndTemplate(prefillTitle);
      modalQuestTitle.value = prefillTitle;
      modalQuestCategory.value = g.category;
      modalQuestBadge.value = '';
      modalQuestSteps.value = prefillTitle ? buildSplitTemplate(g.template, prefillTitle).join('\n') : '';
    }
    updateModalStepCounter();
    questModal.classList.remove('hidden');
    modalQuestTitle.focus();
  }

  function closeQuestModal() { questModal.classList.add('hidden'); editingQuestId = null; }

  document.getElementById('openAddModalBtn').onclick = () => openQuestModal(null, '');
  document.getElementById('closeModalBtn').onclick = closeQuestModal;
  document.getElementById('cancelModalBtn').onclick = closeQuestModal;

  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.onclick = () => {
      modalQuestSteps.value = buildSplitTemplate(btn.dataset.template, modalQuestTitle.value.trim() || 'Дело').join('\n');
      updateModalStepCounter();
      playSound('split');
    };
  });

  document.getElementById('modalAiGenerateBtn').onclick = async () => {
    const title = modalQuestTitle.value.trim();
    if (!title) { modalQuestTitle.focus(); return; }
    const btn = document.getElementById('modalAiGenerateBtn');
    const orig = btn.innerHTML;
    if (!hasAiReady()) {
      const g = detectCategoryAndTemplate(title);
      modalQuestCategory.value = g.category;
      modalQuestSteps.value = buildSplitTemplate(g.template, title).join('\n');
      updateModalStepCounter();
      playSound('split');
      showToast('Сработало умное шаблонное дробление. Для живого ИИ добавь ключ Gemini!');
      return;
    }
    try {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Думаю...';
      const data = await callAi('split', title);
      if (data.title) modalQuestTitle.value = data.title;
      if (data.category && CATEGORIES[data.category]) modalQuestCategory.value = data.category;
      if (data.badge) modalQuestBadge.value = data.badge;
      if (Array.isArray(data.steps) && data.steps.length) {
        modalQuestSteps.value = data.steps.join('\n');
      }
      updateModalStepCounter();
      playSound('split');
    } catch (err) {
      showToast(`ИИ не ответил: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  };

  document.getElementById('saveModalBtn').onclick = () => {
    const title = modalQuestTitle.value.trim();
    if (!title) { modalQuestTitle.focus(); return; }
    const category = modalQuestCategory.value;
    const badge = modalQuestBadge.value.trim();
    let lines = modalQuestSteps.value.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) lines = [title];

    if (editingQuestId) {
      const q = state.quests.find(x => x.id === editingQuestId);
      if (q) {
        const doneMap = new Map(q.steps.map(s => [s.text, s.done]));
        q.title = title;
        q.category = category;
        q.badge = badge;
        q.expanded = true;
        q.steps = lines.map(text => ({ id: uid(), text, done: doneMap.get(text) || false }));
        if (!isQuestDone(q)) q.rewardClaimed = false;
      }
    } else {
      state.quests.unshift({
        id: uid(),
        title,
        category,
        badge,
        expanded: true,
        rewardClaimed: false,
        steps: lines.map(text => ({ id: uid(), text, done: false }))
      });
    }
    playSound('split');
    saveState();
    closeQuestModal();
    pickFocusTarget(false);
    render();
  };

  // Quick Add Bar (AI Split directly!)
  document.getElementById('quickAddForm').onsubmit = async (e) => {
    e.preventDefault();
    const inp = document.getElementById('quickAddInput');
    const text = inp.value.trim();
    if (!text) { openQuestModal(null, ''); return; }

    if (!hasAiReady()) {
      inp.value = '';
      openQuestModal(null, text);
      return;
    }

    const btn = document.getElementById('quickAiSplitBtn');
    const orig = btn.innerHTML;
    try {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Дроблю...';
      const data = await callAi('split', text);
      const steps = Array.isArray(data.steps) && data.steps.length ? data.steps : [text];
      state.quests.unshift({
        id: uid(),
        title: data.title || text,
        category: CATEGORIES[data.category] ? data.category : detectCategoryAndTemplate(text).category,
        badge: data.badge || '✨ ИИ',
        expanded: true,
        rewardClaimed: false,
        steps: steps.map(s => ({ id: uid(), text: s, done: false }))
      });
      inp.value = '';
      playSound('split');
      saveState();
      pickFocusTarget(false);
      render();
      showToast(`✨ ИИ раздробил задачу на ${steps.length} шагов!`);
    } catch (err) {
      showToast(`Ошибка ИИ: ${err.message}`);
      openQuestModal(null, text);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  };

  // Modal: Inbox Dump (Свалка из Избранного)
  const inboxModal = document.getElementById('inboxModal');
  const inboxTextarea = document.getElementById('inboxTextarea');
  function openInboxModal() {
    document.getElementById('inboxModeNote').textContent = hasAiReady()
      ? '✨ Работает через Gemini ИИ'
      : '⚡ Без ключа: разобьёт по строкам + шаблоны';
    inboxModal.classList.remove('hidden');
    inboxTextarea.focus();
  }
  function closeInboxModal() { inboxModal.classList.add('hidden'); }
  document.getElementById('openInboxBtn').onclick = openInboxModal;
  document.getElementById('closeInboxBtn').onclick = closeInboxModal;
  document.getElementById('cancelInboxBtn').onclick = closeInboxModal;

  document.getElementById('runInboxBtn').onclick = async () => {
    const raw = inboxTextarea.value.trim();
    if (!raw) { inboxTextarea.focus(); return; }
    const btn = document.getElementById('runInboxBtn');
    const orig = btn.innerHTML;

    if (!hasAiReady()) {
      const lines = raw.split('\n').map(l => l.trim()).filter(l => l.length > 2);
      lines.reverse().forEach(line => {
        const g = detectCategoryAndTemplate(line);
        state.quests.unshift({
          id: uid(),
          title: line.slice(0, 80),
          category: g.category,
          badge: '',
          expanded: false,
          rewardClaimed: false,
          steps: buildSplitTemplate(g.template, line).map(s => ({ id: uid(), text: s, done: false }))
        });
      });
      inboxTextarea.value = '';
      closeInboxModal();
      saveState();
      pickFocusTarget(false);
      render();
      playSound('split');
      showToast(`Разобрано ${lines.length} задач! Для супер-умного разбора добавь ключ Gemini.`);
      return;
    }

    try {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> ИИ разбирает...';
      const data = await callAi('inbox', raw);
      const quests = Array.isArray(data.quests) ? data.quests : [];
      if (!quests.length) throw new Error('ИИ не нашёл задач в тексте');
      quests.reverse().forEach(q => {
        const steps = Array.isArray(q.steps) && q.steps.length ? q.steps : [q.title];
        state.quests.unshift({
          id: uid(),
          title: q.title || 'Новый квест',
          category: CATEGORIES[q.category] ? q.category : 'system',
          badge: q.badge || '✨ ИИ',
          expanded: false,
          rewardClaimed: false,
          steps: steps.map(s => ({ id: uid(), text: s, done: false }))
        });
      });
      inboxTextarea.value = '';
      closeInboxModal();
      saveState();
      pickFocusTarget(false);
      render();
      playSound('boss');
      spawnConfetti(window.innerWidth / 2, window.innerHeight / 3, 30);
      showToast(`✨ ИИ превратил свалку в ${quests.length} аккуратных квестов!`);
    } catch (err) {
      showToast(`Ошибка ИИ: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  };

  // Modal: Split Single Step Smaller
  const splitStepModal = document.getElementById('splitStepModal');
  const splitStepTextarea = document.getElementById('splitStepTextarea');

  function openSplitStepModal(questId, stepId) {
    const q = state.quests.find(x => x.id === questId);
    const s = q ? q.steps.find(x => x.id === stepId) : null;
    if (!q || !s) return;
    splittingStepRef = { questId, stepId, originalText: s.text };
    document.getElementById('splitStepOriginal').textContent = `Шаг: «${s.text}»`;
    splitStepTextarea.value = [
      `Старт (2 мин): открыть всё нужное для «${s.text.slice(0, 32)}${s.text.length > 32 ? '…' : ''}»`,
      'Сделать первую простую часть',
      'Доделать до конца'
    ].join('\n');
    splitStepModal.classList.remove('hidden');
  }
  function closeSplitStepModal() { splitStepModal.classList.add('hidden'); splittingStepRef = null; }
  document.getElementById('closeSplitStepBtn').onclick = closeSplitStepModal;
  document.getElementById('cancelSplitStepBtn').onclick = closeSplitStepModal;

  document.getElementById('aiSplitStepBtn').onclick = async () => {
    if (!splittingStepRef) return;
    if (!hasAiReady()) { openAiSettingsModal(); return; }
    const btn = document.getElementById('aiSplitStepBtn');
    const orig = btn.innerHTML;
    try {
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Дроблю...';
      const data = await callAi('micro', splittingStepRef.originalText);
      if (Array.isArray(data.steps) && data.steps.length) {
        splitStepTextarea.value = data.steps.join('\n');
        playSound('split');
      }
    } catch (err) {
      showToast(`Ошибка ИИ: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  };

  document.getElementById('confirmSplitStepBtn').onclick = () => {
    if (!splittingStepRef) return;
    const { questId, stepId } = splittingStepRef;
    const q = state.quests.find(x => x.id === questId);
    if (!q) return;
    const idx = q.steps.findIndex(s => s.id === stepId);
    if (idx === -1) return;
    const lines = splitStepTextarea.value.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const newSteps = lines.map(text => ({ id: uid(), text, done: false }));
    q.steps.splice(idx, 1, ...newSteps);
    q.expanded = true;
    playSound('split');
    saveState();
    closeSplitStepModal();
    focusTarget = { questId: q.id, stepId: newSteps[0].id };
    render();
    showToast(`Шаг раздроблен на ${newSteps.length} микро-шага!`);
  };

  // Modal: AI Settings
  const aiSettingsModal = document.getElementById('aiSettingsModal');
  function openAiSettingsModal() {
    document.getElementById('serverAiBanner').classList.toggle('hidden', !serverAiAvailable);
    document.getElementById('aiKeyInput').value = getClientApiKey();
    document.getElementById('aiModelSelect').value = getSelectedModel();
    aiSettingsModal.classList.remove('hidden');
  }
  function closeAiSettingsModal() { aiSettingsModal.classList.add('hidden'); }
  document.getElementById('openAiSettingsBtn').onclick = openAiSettingsModal;
  document.getElementById('closeAiSettingsBtn').onclick = closeAiSettingsModal;
  document.getElementById('cancelAiSettingsBtn').onclick = closeAiSettingsModal;

  document.getElementById('saveAiSettingsBtn').onclick = () => {
    const key = document.getElementById('aiKeyInput').value.trim();
    const model = document.getElementById('aiModelSelect').value;
    try {
      if (key) localStorage.setItem(AI_KEY_STORAGE, key);
      else localStorage.removeItem(AI_KEY_STORAGE);
      localStorage.setItem(AI_MODEL_STORAGE, model);
    } catch {}
    closeAiSettingsModal();
    updateAiStatusUI();
    showToast(key ? '✨ Gemini ИИ подключён!' : 'Настройки ИИ сохранены');
  };

  document.getElementById('clearAiKeyBtn').onclick = () => {
    try { localStorage.removeItem(AI_KEY_STORAGE); } catch {}
    document.getElementById('aiKeyInput').value = '';
    updateAiStatusUI();
    showToast('Ключ удалён из браузера');
  };

  // Modal: Reward Shop
  const shopModal = document.getElementById('shopModal');
  function renderShop() {
    document.getElementById('shopCoinsBadge').textContent = `🪙 ${state.coins}`;
    const list = document.getElementById('shopList');
    list.innerHTML = '';
    state.rewards.forEach(item => {
      const canBuy = state.coins >= item.cost;
      const el = document.createElement('div');
      el.className = 'shop-item';
      el.innerHTML = `
        <div class="min-w-0">
          <div style="font-weight:600;font-size:13px;">${escapeHtml(item.title)}</div>
          <div class="muted mono">🪙 ${item.cost} монет</div>
        </div>
        <div class="row" style="gap:6px;">
          <button type="button" class="btn ${canBuy ? 'btn-primary' : 'btn-ghost'} buy-btn" ${canBuy ? '' : 'disabled'}>Взять</button>
          <button type="button" class="step-mini-btn danger rm-rew-btn" title="Удалить">✕</button>
        </div>
      `;
      el.querySelector('.buy-btn').onclick = (ev) => {
        if (state.coins < item.cost) return;
        state.coins -= item.cost;
        saveState();
        renderHUD();
        renderShop();
        playSound('buy');
        const r = ev.currentTarget.getBoundingClientRect();
        spawnConfetti(r.left, r.top, 28);
        showToast(`🎉 Награда куплена: ${item.title}`);
      };
      el.querySelector('.rm-rew-btn').onclick = () => {
        state.rewards = state.rewards.filter(r => r.id !== item.id);
        saveState();
        renderShop();
      };
      list.appendChild(el);
    });
  }
  document.getElementById('openShopBtn').onclick = () => { renderShop(); shopModal.classList.remove('hidden'); };
  document.getElementById('closeShopBtn').onclick = () => shopModal.classList.add('hidden');
  document.getElementById('addRewardForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('rewardTitleInput').value.trim();
    const cost = Math.max(10, parseInt(document.getElementById('rewardCostInput').value, 10) || 100);
    if (!title) return;
    state.rewards.push({ id: uid(), title, cost });
    document.getElementById('rewardTitleInput').value = '';
    saveState();
    renderShop();
  };

  // Modal: Backup & Share
  const backupModal = document.getElementById('backupModal');
  document.getElementById('openBackupBtn').onclick = () => backupModal.classList.remove('hidden');
  document.getElementById('closeBackupBtn').onclick = () => backupModal.classList.add('hidden');

  document.getElementById('shareLinkBtn').onclick = async () => {
    const encoded = encodeShareState(state);
    const url = `${window.location.origin}${window.location.pathname}#board=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('🔗 Ссылка скопирована! Кидай себе в Telegram или Маше.');
    } catch {
      prompt('Скопируй ссылку:', url);
    }
  };

  document.getElementById('exportJsonBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `quest-board-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  document.getElementById('importJsonInput').onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.quests)) {
          state = {
            xp: parsed.xp || 0,
            coins: parsed.coins || 0,
            combo: parsed.combo || 0,
            soundOn: parsed.soundOn !== false,
            quests: parsed.quests,
            rewards: Array.isArray(parsed.rewards) ? parsed.rewards : createDefaultRewards()
          };
          saveState();
          backupModal.classList.add('hidden');
          pickFocusTarget(false);
          render();
          showToast('✅ Бэкап успешно загружен!');
        }
      } catch {
        showToast('Не удалось прочитать файл бэкапа');
      }
    };
    reader.readAsText(file);
  };

  document.getElementById('resetDemoBtn').onclick = () => {
    undoSnapshot = JSON.stringify(state);
    state = createDefaultState();
    activeFilter = 'all';
    focusTarget = null;
    saveState();
    backupModal.classList.add('hidden');
    render();
    showToast('Сброшено к актуальному списку дел', true);
  };

  // Focus & misc buttons
  document.getElementById('rerollFocusBtn').onclick = () => { pickFocusTarget(true); renderFocusArena(); };
  document.getElementById('splitFocusStepBtn').onclick = () => { if (focusTarget) openSplitStepModal(focusTarget.questId, focusTarget.stepId); };
  document.getElementById('strikeFocusBtn').onclick = (ev) => { if (focusTarget) toggleStep(focusTarget.questId, focusTarget.stepId, ev); };
  document.getElementById('soundToggleBtn').onclick = () => { state.soundOn = !state.soundOn; saveState(); renderHUD(); };
  document.getElementById('themeToggleBtn').onclick = () => {
    applyTheme(document.documentElement.classList.contains('light') ? 'dark' : 'light');
  };
  document.getElementById('showCompletedToggle').onchange = (e) => {
    showCompleted = e.target.checked;
    renderFilters();
    renderQuests();
  };
  document.getElementById('toastUndoBtn').onclick = () => {
    if (!undoSnapshot) return;
    state = JSON.parse(undoSnapshot);
    undoSnapshot = null;
    saveState();
    document.getElementById('toast').classList.add('hidden');
    pickFocusTarget(false);
    render();
  };

  // Escape & backdrop close
  [questModal, inboxModal, splitStepModal, aiSettingsModal, shopModal, backupModal].forEach(m => {
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [questModal, inboxModal, splitStepModal, aiSettingsModal, shopModal, backupModal].forEach(m => m.classList.add('hidden'));
    }
  });

  // Service worker registration for PWA offline support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Init
  pickFocusTarget(false);
  render();
  probeServerAi();
})();
