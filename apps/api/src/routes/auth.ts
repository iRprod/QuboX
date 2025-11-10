/**
 * /auth/telegram - Валидация подписи initData
 * 
 * Telegram Web App передает initData, который нужно проверить
 * используя HMAC-SHA256 с секретом бота
 */

import type { Env } from '../index';

interface AuthRequest {
  initData: string;
}

export async function handleAuth(request: Request, env: Env): Promise<Response> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const body = (await request.json()) as AuthRequest;
    const { initData } = body;

    if (!initData) {
      return new Response(
        JSON.stringify({ error: 'initData is required' }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Валидация initData через HMAC-SHA256
    const validation = await validateInitData(initData, env.TELEGRAM_BOT_TOKEN);

    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error || 'Invalid initData signature' }),
        { status: 401, headers: corsHeaders }
      );
    }

    // Извлекаем user из initData
    const user = parseInitData(initData);

    // Генерируем простой токен (в продакшене использовать JWT)
    const token = generateSimpleToken(user?.id?.toString() || 'anonymous');

    return new Response(
      JSON.stringify({ token, user }),
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error('Auth error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal Server Error' }),
      { status: 500, headers: corsHeaders }
    );
  }
}

/**
 * Валидация подписи initData через HMAC-SHA256
 * Следует официальной документации Telegram:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
async function validateInitData(
  initData: string, 
  botToken?: string
): Promise<{ valid: boolean; error?: string }> {
  if (!botToken) {
    // В dev режиме пропускаем валидацию
    console.warn('⚠️ TELEGRAM_BOT_TOKEN not set, skipping validation (dev mode)');
    return { valid: true };
  }

  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    const authDate = urlParams.get('auth_date');
    
    if (!hash) {
      return { valid: false, error: 'Missing hash parameter' };
    }

    if (!authDate) {
      return { valid: false, error: 'Missing auth_date parameter' };
    }

    // Проверка TTL (не старше 1 часа)
    const authTimestamp = parseInt(authDate, 10);
    const now = Math.floor(Date.now() / 1000);
    const maxAge = 3600; // 1 hour
    
    if (now - authTimestamp > maxAge) {
      return { valid: false, error: 'initData expired (older than 1 hour)' };
    }

    // Удаляем hash из параметров для проверки
    urlParams.delete('hash');

    // Сортируем параметры по ключу и создаем data_check_string
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const encoder = new TextEncoder();

    // Шаг 1: Вычисляем secret_key = HMAC-SHA256("WebAppData", BOT_TOKEN)
    const secretKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(botToken),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const secretKeySignature = await crypto.subtle.sign(
      'HMAC',
      secretKey,
      encoder.encode('WebAppData')
    );

    // Шаг 2: Вычисляем hash = HMAC-SHA256(data_check_string, secret_key)
    const finalKey = await crypto.subtle.importKey(
      'raw',
      secretKeySignature,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign(
      'HMAC',
      finalKey,
      encoder.encode(dataCheckString)
    );

    const calculatedHash = Array.from(new Uint8Array(signature))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    // Шаг 3: Сравниваем с hash из initData
    if (calculatedHash !== hash) {
      return { valid: false, error: 'Invalid signature' };
    }

    return { valid: true };
  } catch (error) {
    console.error('Validation error:', error);
    return { valid: false, error: 'Validation failed' };
  }
}

/**
 * Парсинг initData для извлечения user данных
 */
function parseInitData(initData: string): Record<string, unknown> | null {
  try {
    const urlParams = new URLSearchParams(initData);
    const userStr = urlParams.get('user');
    if (!userStr) return null;
    return JSON.parse(decodeURIComponent(userStr));
  } catch {
    return null;
  }
}

/**
 * Генерация простого токена (в продакшене использовать JWT)
 */
function generateSimpleToken(userId: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return btoa(`${userId}:${timestamp}:${random}`).replace(/[+/=]/g, '');
}

