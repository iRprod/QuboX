import { DeeplinkResult } from '@/types/marketplace';
import { WebApp } from '@/lib/telegram';
import TrustHint from './TrustHint';
import type { TrustHint as TrustHintType } from '@/types/trust';

interface VariantCardProps {
  title: string;
  description: string;
  variant: 'cheap' | 'fast' | 'trusted';
  deeplinks: DeeplinkResult[];
  isEmpty?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  trustHint?: TrustHintType;
}

export default function VariantCard({
  title,
  description,
  deeplinks,
  isEmpty = false,
  selected = false,
  onSelect,
  trustHint,
}: VariantCardProps) {
  const handleMarketClick = (url: string, e: React.MouseEvent) => {
    // Предотвращаем всплытие, чтобы не вызывать onSelect при клике на кнопку
    e.stopPropagation();
    // Открываем ссылку через Telegram
    WebApp.openLink(url);
  };

  const handleCardClick = () => {
    if (onSelect && !isEmpty) {
      onSelect();
    }
  };

  return (
    <div
      className={`card cursor-pointer transition-all ${
        selected ? 'ring-2 ring-telegram-link' : ''
      }`}
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h2 className="font-semibold mb-1">{title}</h2>
          <p className="text-sm text-telegram-hint mb-2">{description}</p>
          {trustHint && !isEmpty && (
            <TrustHint hint={trustHint} className="mt-2" />
          )}
        </div>
      </div>

      {isEmpty ? (
        <div className="text-sm text-telegram-hint">Введите запрос для поиска</div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {deeplinks.map((deeplink) => (
            <button
              key={deeplink.market}
              onClick={(e) => handleMarketClick(deeplink.url, e)}
              className="btn-secondary text-sm py-1.5 px-3"
            >
              {deeplink.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

