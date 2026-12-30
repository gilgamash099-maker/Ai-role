export interface AIGeneratePayload {
  model: string;
  prompt: string;
  systemInstruction?: string;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
  responseMimeType?: string;
  responseSchema?: Record<string, unknown>;
  image?: {
    mimeType: string;
    data: string;
  };
}

export interface AIGenerateResponse {
  text: string;
  modelUsed: string;
}

export class AIServiceError extends Error {
  code: string;
  status: number;
  constructor(message: string, code = 'AI_ERROR', status = 500) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export async function generateWithGemini(
  payload: AIGeneratePayload,
  signal?: AbortSignal
): Promise<AIGenerateResponse> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new AIServiceError(
      'You appear to be offline. An internet connection is required to generate prompts.',
      'OFFLINE',
      0
    );
  }

  try {
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });

    const data = (await res.json().catch(() => ({}))) as Partial<AIGenerateResponse> & {
      error?: string;
      code?: string;
    };

    if (!res.ok) {
      throw new AIServiceError(
        data.error || `Request failed with status ${res.status}.`,
        data.code || 'API_ERROR',
        res.status
      );
    }

    if (!data.text) {
      throw new AIServiceError('Received an empty response from the server.', 'EMPTY_RESPONSE', 502);
    }

    return {
      text: data.text,
      modelUsed: data.modelUsed || payload.model,
    };
  } catch (err: unknown) {
    if ((err instanceof DOMException || err instanceof Error) && err.name === 'AbortError') {
      throw new AIServiceError('Generation cancelled.', 'CANCELLED', 499);
    }
    if (err instanceof AIServiceError) {
      throw err;
    }
    throw new AIServiceError(
      err instanceof Error ? err.message : 'Network error connecting to the server.',
      'NETWORK_ERROR',
      0
    );
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
