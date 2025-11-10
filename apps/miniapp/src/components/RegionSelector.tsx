import { useState } from 'react';
import type { Region } from '@/types/region';

interface RegionSelectorProps {
  currentRegion: Region | null;
  availableRegions: Region[];
  onSelect: (regionId: string) => void;
}

export default function RegionSelector({
  currentRegion,
  availableRegions,
  onSelect,
}: RegionSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn-secondary text-sm flex items-center gap-2"
      >
        <span>📍</span>
        <span>{currentRegion?.name ?? 'Выберите регион'}</span>
        <span>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <>
          {/* Overlay для закрытия при клике вне */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          {/* Dropdown меню */}
          <div className="absolute top-full left-0 mt-2 bg-telegram-secondary-bg rounded-lg shadow-lg z-20 min-w-[200px] max-h-[300px] overflow-y-auto">
            {availableRegions.map((region) => (
              <button
                key={region.id}
                onClick={() => {
                  onSelect(region.id);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2 hover:bg-telegram-bg transition-colors ${
                  currentRegion?.id === region.id
                    ? 'bg-telegram-link/20 font-semibold'
                    : ''
                }`}
              >
                {region.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

