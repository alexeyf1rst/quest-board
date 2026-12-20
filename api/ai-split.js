import { GoogleGenAI } from '@google/genai';

const SYSTEM_PROMPT = `Ты — умный игровой планировщик на русском языке. Твоя задача — дробить большие или хаотичные бытовые задачи на понятные, конкретные микро-шаги по 2–10 минут, чтобы человеку было легко начать без перегруза.
Отвечай строго в заданной JSON-схеме.
Категории: urgent (срочно), shopping (покупки/Ozon), system (система/сон/время), home (дом/вещи), health (здоровье), fun (еда/кайф).
Пиши коротко, практично, живым русским языком, без воды.`;

function getSchema(mode) {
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
      properties: {
        steps: { type: 'array', items: { type: 'string' } }
      },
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

function buildPrompt(mode, text) {
  if (mode === 'inbox') {
    return `Разбери эту хаотичную заметку / свалку из Избранного на отдельные квесты (задачи). Каждую задачу раздроби на 2–5 конкретных микро-шагов.\n\nТекст:\n${text}`;
  }
  if (mode === 'micro') {
    return `Этот шаг кажется слишком большим или ленивым. Раздроби его на 2–4 крошечных, элементарных действия по 1–5 минут, чтобы легко стартануть:\n\n${text}`;
  }
  return `Преврати эту задачу в понятный квест и раздроби её на 3–6 конкретных, практичных микро-шагов:\n\n${text}`;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, serverAi: Boolean(process.env.GEMINI_API_KEY) });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on server' });
  }

  try {
    const { mode = 'split', text = '', model = 'gemini-helium' } = req.body || {};
    if (!String(text).trim()) {
      return res.status(400).json({ error: 'Empty text' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const allowed = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-4-neon'];
    const primary = allowed.includes(model) ? model : 'gemini-helium';
    const chain = [...new Set([primary, 'gemini-helium', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen'])];

    let lastErr = null;
    for (const m of chain) {
      try {
        const interaction = await ai.interactions.create({
          model: m,
          system_instruction: SYSTEM_PROMPT,
          input: buildPrompt(mode, String(text).slice(0, 4000)),
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: getSchema(mode)
          }
        });
        const parsed = JSON.parse(interaction.output_text || '{}');
        return res.status(200).json(parsed);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('All Gemini models temporarily unavailable');
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'AI request failed' });
  }
}
