import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_MODEL = 'gemini-helium';

const app = express();
app.use(express.json({ limit: '12mb' }));

interface GenerateRequestBody {
  model?: string;
  prompt?: string;
  systemInstruction?: string;
  temperature?: number;
  responseMimeType?: string;
  responseSchema?: Record<string, unknown>;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  image?: {
    mimeType: string;
    data: string;
  };
}

const MODELS_WITHOUT_SAMPLING = new Set([
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-argon',
  'gemini-4-carbon',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
      timeout: 120_000,
    },
  });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    defaultModel: DEFAULT_MODEL,
  });
});

app.post('/api/ai/generate', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API service is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  const body = req.body as GenerateRequestBody;
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    res.status(400).json({
      error: 'Prompt text is required.',
      code: 'INVALID_REQUEST',
    });
    return;
  }

  const model = typeof body.model === 'string' && body.model.trim() ? body.model.trim() : DEFAULT_MODEL;
  const controller = new AbortController();

  const onClose = () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  };
  res.on('close', onClose);

  try {
    const hasImage =
      Boolean(body.image?.data) &&
      Boolean(body.image?.mimeType) &&
      typeof body.image?.mimeType === 'string' &&
      body.image.mimeType.startsWith('image/');

    const input = hasImage && body.image
      ? [
          {
            type: 'image' as const,
            mime_type: body.image.mimeType,
            data: body.image.data,
          },
          {
            type: 'text' as const,
            text: prompt,
          },
        ]
      : prompt;

    const generationConfig: Record<string, unknown> = {};
    if (
      typeof body.temperature === 'number' &&
      Number.isFinite(body.temperature) &&
      !MODELS_WITHOUT_SAMPLING.has(model)
    ) {
      generationConfig.temperature = Math.min(2, Math.max(0, body.temperature));
    }

    if (body.thinkingLevel && ['minimal', 'low', 'medium', 'high'].includes(body.thinkingLevel)) {
      const restrictedMinimal =
        body.thinkingLevel === 'minimal' &&
        (model === 'gemini-4-neon' ||
          model === 'gemini-4-hydrogen' ||
          model === 'gemini-4-argon' ||
          model === 'gemini-4-carbon');
      if (!restrictedMinimal) {
        generationConfig.thinking_level = body.thinkingLevel;
      }
    }

    const requestPayload: Record<string, unknown> = {
      model,
      input,
      store: false,
    };

    if (typeof body.systemInstruction === 'string' && body.systemInstruction.trim()) {
      requestPayload.system_instruction = body.systemInstruction.trim();
    }

    if (Object.keys(generationConfig).length > 0) {
      requestPayload.generation_config = generationConfig;
    }

    if (body.responseMimeType === 'application/json') {
      requestPayload.response_format = body.responseSchema
        ? {
            type: 'text',
            mime_type: 'application/json',
            schema: body.responseSchema,
          }
        : {
            type: 'text',
            mime_type: 'application/json',
          };
    }

    const interaction = await ai.interactions.create(
      requestPayload as Parameters<typeof ai.interactions.create>[0],
      { signal: controller.signal }
    );

    if (controller.signal.aborted || res.writableEnded) {
      return;
    }

    const text = (interaction as { output_text?: string }).output_text?.trim() || '';
    if (!text) {
      res.status(502).json({
        error: 'The model returned an empty response. Try refining your prompt or switching models.',
        code: 'EMPTY_RESPONSE',
      });
      return;
    }

    res.json({
      text,
      modelUsed: model,
    });
  } catch (err: unknown) {
    if (controller.signal.aborted) {
      if (!res.writableEnded) {
        res.status(499).json({
          error: 'Generation was cancelled.',
          code: 'CANCELLED',
        });
      }
      return;
    }

    const message = err instanceof Error ? err.message : 'Unexpected Gemini API failure.';
    const lower = message.toLowerCase();

    let status = 500;
    let code = 'GEMINI_ERROR';
    let friendly = message;

    if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota') || lower.includes('rate')) {
      status = 429;
      code = 'RATE_LIMIT';
      friendly =
        'Rate limit or quota reached for this model. Try switching to Gemini Helium or Gemini 3.5 Flash-Lite, or check your billing tier in Settings > Secrets.';
    } else if (lower.includes('401') || lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid') || lower.includes('api key')) {
      status = 401;
      code = 'AUTH_ERROR';
      friendly = 'The server Gemini API key was rejected. Please verify your key in Settings > Secrets.';
    } else if (lower.includes('404') || lower.includes('not_found') || lower.includes('not found')) {
      status = 404;
      code = 'MODEL_NOT_FOUND';
      friendly = `Model "${model}" is not available on this endpoint. Switch to Gemini Helium or another listed model.`;
    } else if (lower.includes('safety') || lower.includes('blocked')) {
      status = 400;
      code = 'SAFETY_BLOCK';
      friendly = 'The request was blocked by safety filters. Adjust your prompt and try again.';
    }

    res.status(status).json({ error: friendly, code });
  } finally {
    res.off('close', onClose);
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });

    // Vite 8 still executes transport.connect() inside /@vite/client even when
    // hmr and ws are false, causing an unhandled WebSocket close error in proxy iframes.
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          'void 0;'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.send(patched);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found.' });
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Prompt Enhancer AI Studio listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
