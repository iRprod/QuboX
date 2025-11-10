import { useState, useEffect } from 'react';
import { DEFAULT_REGION_ID, getRegionById, getAllRegions } from '@/config/regions';
import type { Region } from '@/types/region';

const REGION_STORAGE_KEY = 'marketplace_bot_region';

/**
 * Хук для работы с регионом пользователя
 */
export function useRegion() {
  const [region, setRegionState] = useState<Region | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Определяем регион при загрузке
    const initRegion = () => {
      // 1. Пытаемся получить из localStorage
      const savedRegionId = localStorage.getItem(REGION_STORAGE_KEY);
      if (savedRegionId) {
        const savedRegion = getRegionById(savedRegionId);
        if (savedRegion) {
          setRegionState(savedRegion);
          setIsLoading(false);
          return;
        }
      }

      // 2. Пытаемся определить из Telegram
      // WebApp.initDataUnsafe содержит информацию о пользователе
      // Но регион там обычно не указывается, так что используем дефолтный
      // В будущем можно использовать WebApp.initData для получения региона
      
      // Пока используем дефолтный регион (Москва)
      const defaultRegion = getRegionById(DEFAULT_REGION_ID);
      if (defaultRegion) {
        setRegionState(defaultRegion);
        localStorage.setItem(REGION_STORAGE_KEY, defaultRegion.id);
      }
      setIsLoading(false);
    };

    initRegion();
  }, []);

  const setRegion = (regionId: string) => {
    const newRegion = getRegionById(regionId);
    if (newRegion) {
      setRegionState(newRegion);
      localStorage.setItem(REGION_STORAGE_KEY, regionId);
    }
  };

  return {
    region,
    setRegion,
    isLoading,
    availableRegions: getAllRegions(),
  };
}

