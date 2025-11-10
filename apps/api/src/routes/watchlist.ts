/**
 * /watchlist - CRUD операции для watchlist
 * 
 * GET /watchlist - получить список отслеживаний пользователя
 * POST /watchlist - добавить отслеживание
 * DELETE /watchlist/:id - удалить отслеживание
 */

import type { Env } from '../index';

interface WatchlistItem {
  id?: number;
  userId: string;
  query: string;
  variant: 'cheap' | 'fast' | 'trusted';
  markets: string; // JSON string
  thresholdPct: number;
  regionId: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * Получить userId из токена (упрощенная версия)
 */
function getUserIdFromToken(request: Request): string | null {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) return null;

  try {
    const token = authHeader.replace('Bearer ', '');
    // В продакшене использовать JWT декодирование
    const decoded = atob(token);
    return decoded.split(':')[0] || null;
  } catch {
    return null;
  }
}

export async function handleWatchlist(request: Request, env: Env): Promise<Response> {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json',
  };

  const userId = getUserIdFromToken(request);
  if (!userId) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: corsHeaders }
    );
  }

  try {
    const url = new URL(request.url);
    const pathParts = url.pathname.split('/').filter(Boolean);

    // GET /watchlist
    if (request.method === 'GET' && pathParts.length === 1) {
      const items = await env.DB.prepare(
        'SELECT * FROM watchlist WHERE userId = ? ORDER BY createdAt DESC'
      )
        .bind(userId)
        .all<WatchlistItem>();

      return new Response(
        JSON.stringify({ items: items.results || [] }),
        { headers: corsHeaders }
      );
    }

    // POST /watchlist
    if (request.method === 'POST' && pathParts.length === 1) {
      const body = (await request.json()) as Omit<WatchlistItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>;
      const now = Date.now();

      // Валидация обязательных полей
      if (!body.query || !body.variant || !body.markets || !body.regionId) {
        return new Response(
          JSON.stringify({ error: 'Missing required fields' }),
          { status: 400, headers: corsHeaders }
        );
      }

      const result = await env.DB.prepare(
        `INSERT INTO watchlist (userId, query, variant, markets, thresholdPct, regionId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          userId,
          body.query,
          body.variant,
          typeof body.markets === 'string' ? body.markets : JSON.stringify(body.markets),
          body.thresholdPct || 10,
          body.regionId,
          now,
          now
        )
        .run();

      return new Response(
        JSON.stringify({ id: result.meta.last_row_id }),
        { status: 201, headers: corsHeaders }
      );
    }

    // DELETE /watchlist/:id
    if (request.method === 'DELETE' && pathParts.length === 2) {
      const idStr = pathParts[1];
      if (!idStr) {
        return new Response(
          JSON.stringify({ error: 'Invalid ID' }),
          { status: 400, headers: corsHeaders }
        );
      }
      const id = parseInt(idStr, 10);
      if (isNaN(id)) {
        return new Response(
          JSON.stringify({ error: 'Invalid ID' }),
          { status: 400, headers: corsHeaders }
        );
      }

      await env.DB.prepare(
        'DELETE FROM watchlist WHERE id = ? AND userId = ?'
      )
        .bind(id, userId)
        .run();

      return new Response(
        JSON.stringify({ success: true }),
        { headers: corsHeaders }
      );
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('Watchlist error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal Server Error' }),
      { status: 500, headers: corsHeaders }
    );
  }
}

