/**
 * /deeplinks?query&variant - Генерация deeplink-ссылок с partner subid
 * 
 * Добавляет partner subid в deeplink-ссылки для отслеживания кликов
 */

import type { Env } from '../index';
import { buildDeeplinksWithPartner } from '../lib/deeplinks';

export async function handleDeeplinks(request: Request, env: Env): Promise<Response> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  try {
    const url = new URL(request.url);
    const query = url.searchParams.get('query');
    const variant = url.searchParams.get('variant') as 'cheap' | 'fast' | 'trusted' | null;
    const regionId = url.searchParams.get('regionId');

    if (!query || !variant) {
      return new Response(
        JSON.stringify({ error: 'query and variant are required' }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Генерируем deeplinks с partner subid из env
    const deeplinks = await buildDeeplinksWithPartner(
      query, 
      variant, 
      regionId || undefined,
      env.PARTNER_SUBIDS
    );

    return new Response(
      JSON.stringify({ deeplinks }),
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error('Deeplinks error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal Server Error' }),
      { status: 500, headers: corsHeaders }
    );
  }
}

