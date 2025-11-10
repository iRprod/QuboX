/**
 * Cloudflare Workers API для Marketplace Bot
 */

import { handleAuth } from './routes/auth';
import { handleDeeplinks } from './routes/deeplinks';
import { handleWatchlist } from './routes/watchlist';

export interface Env {
  DB: D1Database;
  TELEGRAM_BOT_TOKEN?: string;
  ENVIRONMENT?: string;
  ALLOWED_ORIGINS?: string; // Comma-separated list of origins
  PARTNER_SUBIDS?: string; // JSON object with partner subids: {"wb":"subid1","ozon":"subid2"}
}

/**
 * Get CORS headers with dynamic origin validation
 */
function getCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin');
  const allowedOrigins = env.ALLOWED_ORIGINS?.split(',').map(o => o.trim()) || [
    'http://localhost:5173',
    'https://t.me',
    'https://web.telegram.org',
  ];

  // Если origin в whitelist - используем его, иначе первый из списка
  const allowedOrigin: string = (origin && allowedOrigins.includes(origin)) 
    ? origin 
    : (allowedOrigins[0] || 'http://localhost:5173');

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-Telegram-Init-Data',
    'Access-Control-Max-Age': '86400', // 24 hours
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    const corsHeaders = getCorsHeaders(request, env);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { 
        status: 204,
        headers: corsHeaders 
      });
    }

    try {
      // Routing
      if (path.startsWith('/auth/telegram')) {
        return handleAuth(request, env);
      }

      if (path.startsWith('/deeplinks')) {
        return handleDeeplinks(request, env);
      }

      if (path.startsWith('/watchlist')) {
        return handleWatchlist(request, env);
      }

      // Health check
      if (path === '/health') {
        return new Response(
          JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response('Not Found', { status: 404, headers: corsHeaders });
    } catch (error) {
      console.error('Error:', error);
      return new Response(
        JSON.stringify({ error: 'Internal Server Error' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  },
};

