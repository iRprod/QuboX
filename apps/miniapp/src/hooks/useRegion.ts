import { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';
import { DEFAULT_REGION_ID, getRegionById, getAllRegions } from '@/config/regions';
import type { Region } from '@/types/region';

const REGION_STORAGE_KEY = 'marketplace_bot_region';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Хук для работы с регионом пользователя
 */
export function useRegion() {
  const [region, setRegionState] = useState<Region | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Определяем регион при загрузке
    const initRegion = async () => {
      // 1. Пытаемся получить регион с сервера (по userId)
      const userId = WebApp.initDataUnsafe.user?.id;
      
      if (userId) {
        try {
          const response = await fetch(`${API_BASE_URL}/user/region?userId=${userId}`);
          
          if (response.ok) {
            const data = await response.json();
            const serverRegion = getRegionById(data.region_id);
            
            if (serverRegion) {
              console.log('✅ Регион загружен с сервера:', data.city_name, '→', serverRegion.name);
              setRegionState(serverRegion);
              localStorage.setItem(REGION_STORAGE_KEY, serverRegion.id);
              setIsLoading(false);
              return;
            }
          }
        } catch (error) {
          console.error('❌ Ошибка загрузки региона с сервера:', error);
        }
      }
      
      // 2. Fallback: пытаемся получить из localStorage
      const savedRegionId = localStorage.getItem(REGION_STORAGE_KEY);
      if (savedRegionId) {
        const savedRegion = getRegionById(savedRegionId);
        if (savedRegion) {
          console.log('📦 Регион загружен из localStorage:', savedRegion.name);
          setRegionState(savedRegion);
          setIsLoading(false);
          return;
        }
      }

      // 3. Используем дефолтный регион (Москва)
      const defaultRegion = getRegionById(DEFAULT_REGION_ID);
      if (defaultRegion) {
        console.log('🏛️ Используется дефолтный регион:', defaultRegion.name);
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

