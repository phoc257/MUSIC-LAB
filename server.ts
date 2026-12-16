import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '25mb' }));

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(err: unknown, res: express.Response) {
  console.error('Gemini API error:', err);
  const message = err instanceof Error ? err.message : String(err);

  if (message === 'GEMINI_API_KEY_MISSING') {
    return res.status(503).json({
      error: '尚未設定 GEMINI_API_KEY，請在 AI Studio 的 Settings > Secrets 中設定金鑰後再試。',
    });
  }
  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
    return res.status(403).json({
      error: 'Gemini API 金鑰無效或權限不足，請在 Settings > Secrets 檢查您的金鑰設定。',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return res.status(429).json({
      error: '目前 AI 請求頻率過高或額度已達上限，請稍後再試。',
    });
  }
  return res.status(500).json({
    error: `AI 服務處理失敗：${message}`,
  });
}

app.post('/api/ai/analyze-track', async (req, res) => {
  try {
    const { url, title, audioBase64, audioMimeType, audioFileName } = req.body as {
      url?: string;
      title?: string;
      audioBase64?: string;
      audioMimeType?: string;
      audioFileName?: string;
    };

    if (!url && !title && !audioBase64) {
      return res.status(400).json({ error: '請提供歌曲連結、曲目名稱或上傳音檔。' });
    }

    const ai = getGeminiClient();

    const promptText = audioBase64
      ? `請分析這段上傳的音訊檔案（檔名：${audioFileName || 'uploaded_audio'}），從音樂製作與編曲教學角度解析它的曲風、BPM 節奏速度、融合情緒、主要樂器與音色組成、編曲段落特色，並推薦適合學習的延伸課程與 2 首相似曲風參考作品。請全部使用繁體中文（曲風專有名詞可保留英文如 Progressive House、Lo-Fi Hip-Hop、Synth Pop）。`
      : `請從音樂製作與編曲教學角度，根據以下歌曲連結或名稱進行曲風辨識與編曲解析：\n連結：${url || '無'}\n曲目名稱：${title || '未指定'}\n\n請推論並解析它的 BPM 速度、主要曲風、融合風格與情緒、4 個具體的樂器/音色組成（例如「4/4 強拍大鼓」、「Sidechain 貝斯」）、編曲與節奏特色說明（2 句繁體中文），以及 1 門延伸學習課程和 2 首相似曲風推薦歌曲。請以繁體中文回覆（曲風名詞可保留英文）。`;

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (audioBase64 && audioMimeType) {
      parts.push({
        inlineData: {
          mimeType: audioMimeType,
          data: audioBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: { parts },
      config: {
        systemInstruction:
          '你是 MUSIC LAB 音樂編曲實驗室的專業 AI 編曲分析師，擅長用親切易懂且具專業深度的繁體中文拆解現代電子音樂、流行、Lo-Fi 與嘻哈編曲結構。',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: '分析的曲目名稱' },
            bpm: { type: Type.STRING, description: '例如 126 BPM' },
            genre: { type: Type.STRING, description: '主要曲風，例如 Progressive House' },
            mood: { type: Type.STRING, description: '融合風格與情緒，例如 Melodic ・ 夢幻激昂' },
            instruments: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '4 個主要樂器或音色標籤',
            },
            notes: { type: Type.STRING, description: '編曲與節奏特色分析段落' },
            courseTag: { type: Type.STRING, description: '例如 根據 Progressive House 推薦' },
            courseTitle: { type: Type.STRING, description: '推薦延伸課程名稱' },
            courseDuration: { type: Type.STRING, description: '例如 10 分鐘實作 ・ +60 EXP' },
            similarGenre: { type: Type.STRING, description: '相似曲風分類標題' },
            similarTracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  genre: { type: Type.STRING },
                  bpm: { type: Type.NUMBER },
                },
                required: ['title', 'genre', 'bpm'],
              },
            },
          },
          required: [
            'title',
            'bpm',
            'genre',
            'mood',
            'instruments',
            'notes',
            'courseTag',
            'courseTitle',
            'courseDuration',
            'similarGenre',
            'similarTracks',
          ],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(err, res);
  }
});

app.post('/api/ai/tutor', async (req, res) => {
  try {
    const { question, history } = req.body as {
      question?: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
    };

    if (!question || !question.trim()) {
      return res.status(400).json({ error: '請輸入你想詢問的音樂問題。' });
    }

    const ai = getGeminiClient();

    const contextLines = (history ?? [])
      .slice(-4)
      .map((m) => `${m.role === 'user' ? '學生' : '小老師'}：${m.text}`)
      .join('\n');

    const fullPrompt = contextLines
      ? `近期對話紀錄：\n${contextLines}\n\n學生最新問題：${question.trim()}`
      : question.trim();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: fullPrompt,
      config: {
        systemInstruction:
          '你是 MUSIC LAB 的「AI 音樂小老師」。請用溫暖、活潑、鼓勵初學者的繁體中文回答音樂樂理、和弦、節奏、DAW 編曲與混音問題。回答請控制在 120～180 字以內，條理清晰，盡量給出可直接動手試試看的具體建議（例如具體音符、BPM 或頻率建議）。不要使用 Markdown 標題符號。',
      },
    });

    return res.json({ answer: (response.text ?? '').trim() });
  } catch (err) {
    return handleGeminiError(err, res);
  }
});

app.post('/api/ai/quiz', async (req, res) => {
  try {
    const { topic } = req.body as { topic?: string };
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `請出 1 題適合在 7 鍵 C 大調鋼琴（C4, D4, E4, F4, G4, A4, B4）上試聽與作答的樂理或和弦聽力選擇題。主題偏好：${topic || '和弦與音階'}。`,
      config: {
        systemInstruction:
          '你是 MUSIC LAB 的樂理測驗出題老師。題目使用的音符只能從 ["C4","D4","E4","F4","G4","A4","B4"] 中選擇，提供 3 個選項（剛好 1 個正確），並用繁體中文撰寫解析。',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            categoryLabel: { type: Type.STRING, description: '例如 隨堂聽力與樂理出題' },
            question: { type: Type.STRING, description: '題目敘述' },
            notes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '要高亮與試聽的音符陣列，限 C4..B4',
            },
            noteDisplay: { type: Type.STRING, description: '顯示在琴鍵區右上的音符標籤，例如 D – F – A' },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  isCorrect: { type: Type.BOOLEAN },
                },
                required: ['label', 'isCorrect'],
              },
            },
            explanation: { type: Type.STRING, description: '答對後的簡短鼓勵與樂理解析' },
          },
          required: ['categoryLabel', 'question', 'notes', 'noteDisplay', 'options', 'explanation'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(err, res);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MUSIC LAB server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
