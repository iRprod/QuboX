import { useWatchlist } from '@/hooks/useWatchlist';
import { Marketplace, Variant } from '@/types/marketplace';
import { getRegionById } from '@/config/regions';
import { WebApp } from '@/lib/telegram';
import { buildDeeplinks } from '@/lib/deeplinks';

interface WatchlistScreenProps {
  onBack: () => void;
}

export default function WatchlistScreen({ onBack }: WatchlistScreenProps) {
  const { items, isLoading, removeItem } = useWatchlist();

  const handleRemove = async (id: number) => {
    if (confirm('Удалить отслеживание?')) {
      await removeItem(id);
    }
  };

  const handleOpenLinks = (query: string, variant: Variant, markets: Marketplace[], regionId: string) => {
    const region = getRegionById(regionId);
    const deeplinks = buildDeeplinks(query, variant, region, markets);
    
    // Открываем первую ссылку (можно улучшить - показать выбор)
    if (deeplinks.length > 0 && deeplinks[0]) {
      WebApp.openLink(deeplinks[0].url);
    }
  };

  const getVariantName = (variant: Variant): string => {
    switch (variant) {
      case 'cheap':
        return 'Дешево';
      case 'fast':
        return 'Быстро';
      case 'trusted':
        return 'Надёжно';
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="text-telegram-hint">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="text-telegram-link">
          ← Назад
        </button>
        <h1 className="text-2xl font-bold">Мои отслеживания</h1>
      </div>

      {items.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-telegram-hint mb-4">Нет отслеживаний</p>
          <p className="text-sm text-telegram-hint">
            Добавьте отслеживание на главном экране
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const region = getRegionById(item.regionId);
            return (
              <div key={item.id} className="card">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{item.query}</h3>
                    <div className="text-sm text-telegram-hint space-y-1">
                      <div>Вариант: {getVariantName(item.variant)}</div>
                      <div>Регион: {region?.name ?? item.regionId}</div>
                      <div>Порог: -{item.thresholdPct}%</div>
                      <div>
                        Площадки: {item.markets.map((m) => {
                          const names: Record<Marketplace, string> = {
                            wildberries: 'WB',
                            ozon: 'Ozon',
                            market: 'Market',
                            megamarket: 'СберМега',
                            kazanexpress: 'KE',
                            lamoda: 'Lamoda',
                          };
                          return names[m];
                        }).join(', ')}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => item.id && handleRemove(item.id)}
                    className="text-red-500 hover:text-red-600 ml-2"
                  >
                    ✕
                  </button>
                </div>
                <button
                  onClick={() => handleOpenLinks(item.query, item.variant, item.markets, item.regionId)}
                  className="btn-primary text-sm mt-2"
                >
                  Открыть поиск
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

