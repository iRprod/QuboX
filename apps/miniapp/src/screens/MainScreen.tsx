import { useState, useMemo } from 'react';
import { buildDeeplinks } from '@/lib/deeplinks';
import { useRegion } from '@/hooks/useRegion';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getTrustHint } from '@/lib/trust';
import { MainButton } from '@twa-dev/sdk/react';
import VariantCard from '@/components/VariantCard';
import RegionSelector from '@/components/RegionSelector';
import PartnerDisclaimer from '@/components/PartnerDisclaimer';
import { WebApp } from '@/lib/telegram';
import type { Marketplace } from '@/types/marketplace';

interface MainScreenProps {
  onNavigateToWatchlist: () => void;
}

export default function MainScreen({ onNavigateToWatchlist }: MainScreenProps) {
  const [query, setQuery] = useState('');
  const [selectedVariant, setSelectedVariant] = useState<'cheap' | 'fast' | 'trusted' | null>(null);
  const { region, setRegion, isLoading, availableRegions } = useRegion();
  const { addItem } = useWatchlist();

  const cheapLinks = useMemo(
    () => buildDeeplinks(query, 'cheap', region),
    [query, region]
  );
  const fastLinks = useMemo(
    () => buildDeeplinks(query, 'fast', region),
    [query, region]
  );
  const trustedLinks = useMemo(
    () => buildDeeplinks(query, 'trusted', region),
    [query, region]
  );

  const hasQuery = query.trim().length > 0;

  // Trust hints для каждого варианта
  const cheapTrustHint = useMemo(
    () => getTrustHint('cheap', query, region, cheapLinks.map((l) => l.market)),
    [query, region, cheapLinks]
  );
  const fastTrustHint = useMemo(
    () => getTrustHint('fast', query, region, fastLinks.map((l) => l.market)),
    [query, region, fastLinks]
  );
  const trustedTrustHint = useMemo(
    () => getTrustHint('trusted', query, region, trustedLinks.map((l) => l.market)),
    [query, region, trustedLinks]
  );

  // Обработчик для MainButton "Отслеживать"
  const handleTrack = async () => {
    if (!hasQuery || !selectedVariant || !region) {
      return;
    }

    try {
      // Получаем все маркетплейсы из выбранного варианта
      let allMarkets: Marketplace[] = [];
      switch (selectedVariant) {
        case 'cheap':
          allMarkets = cheapLinks.map((link) => link.market);
          break;
        case 'fast':
          allMarkets = fastLinks.map((link) => link.market);
          break;
        case 'trusted':
          allMarkets = trustedLinks.map((link) => link.market);
          break;
      }
      await addItem(query, selectedVariant, allMarkets, 10, region.id); // Порог по умолчанию 10%
      
      WebApp.showAlert('Отслеживание добавлено!');
      // Можно очистить форму или перейти на экран отслеживаний
    } catch (error) {
      console.error('Error adding watchlist item:', error);
      WebApp.showAlert('Ошибка при добавлении отслеживания');
    }
  };

  // Показываем MainButton только если есть запрос и выбран вариант
  const canTrack = hasQuery && selectedVariant !== null && region !== null;

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl pb-24">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Marketplace Bot</h1>
        <div className="flex items-center gap-2">
          {!isLoading && (
            <RegionSelector
              currentRegion={region}
              availableRegions={availableRegions}
              onSelect={setRegion}
            />
          )}
          <button
            onClick={onNavigateToWatchlist}
            className="btn-secondary text-sm"
          >
            📋
          </button>
        </div>
      </div>
      <p className="text-telegram-hint mb-6">
        Найдите самые выгодные предложения на маркетплейсах
      </p>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Введите название товара..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input-base w-full"
        />
      </div>

      <div className="space-y-4">
        <VariantCard
          title="Дешево"
          description="Самые низкие цены на маркетплейсах"
          variant="cheap"
          deeplinks={cheapLinks}
          isEmpty={!hasQuery}
          selected={selectedVariant === 'cheap'}
          onSelect={() => setSelectedVariant('cheap')}
          trustHint={hasQuery ? cheapTrustHint : undefined}
        />

        <VariantCard
          title="Быстро"
          description="Быстрая доставка в ваш регион"
          variant="fast"
          deeplinks={fastLinks}
          isEmpty={!hasQuery}
          selected={selectedVariant === 'fast'}
          onSelect={() => setSelectedVariant('fast')}
          trustHint={hasQuery ? fastTrustHint : undefined}
        />

        <VariantCard
          title="Надёжно"
          description="Официальные магазины и проверенные продавцы"
          variant="trusted"
          deeplinks={trustedLinks}
          isEmpty={!hasQuery}
          selected={selectedVariant === 'trusted'}
          onSelect={() => setSelectedVariant('trusted')}
          trustHint={hasQuery ? trustedTrustHint : undefined}
        />
      </div>

      <MainButton
        text="Отслеживать"
        onClick={handleTrack}
        disabled={!canTrack}
      />

      <PartnerDisclaimer />
    </div>
  );
}

