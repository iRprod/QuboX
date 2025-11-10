import { useEffect, useState } from 'react';
import WebApp from '@twa-dev/sdk';
import { initTelegramWebApp } from './lib/telegram';
import MainScreen from './screens/MainScreen';
import WatchlistScreen from './screens/WatchlistScreen';
import type { Screen } from './types/navigation';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('main');

  useEffect(() => {
    initTelegramWebApp();
  }, []);

  // BackButton handler
  useEffect(() => {
    const handleBack = () => {
      if (currentScreen === 'watchlist') {
        setCurrentScreen('main');
      }
    };

    if (currentScreen === 'watchlist') {
      WebApp.BackButton.show();
      WebApp.BackButton.onClick(handleBack);
    } else {
      WebApp.BackButton.hide();
    }

    // Cleanup
    return () => {
      WebApp.BackButton.offClick(handleBack);
    };
  }, [currentScreen]);

  return (
    <div className="min-h-screen">
      {currentScreen === 'main' && (
        <MainScreen onNavigateToWatchlist={() => setCurrentScreen('watchlist')} />
      )}
      {currentScreen === 'watchlist' && (
        <WatchlistScreen onBack={() => setCurrentScreen('main')} />
      )}
    </div>
  );
}

export default App;

