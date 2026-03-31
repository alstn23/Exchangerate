import { useState, useEffect } from 'react';
import './App.css';
import StartPage from './StartPage';
import CurrencyConverter from './CurrencyConverter';
import AllCurrencyList from './AllCurrencyList';
import StatisticsPage from './StatisticsPage';

type ViewType = 'main' | 'list' | 'stats' | 'converter';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('main');
  const [targetCountry, setTargetCountry] = useState<string | null>(null);

  useEffect(() => {
    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    };

    const handleGestureStart = (event: Event) => {
      event.preventDefault();
    };

    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('gesturestart', handleGestureStart);

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('gesturestart', handleGestureStart);
    };
  }, []);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.view) {
        setCurrentView(event.state.view);
        if (event.state.view === 'main') {
          setTargetCountry(null);
        }
      } else {
        setCurrentView('main');
        setTargetCountry(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (view: ViewType, countryCode: string | null = null) => {
    const query = new URLSearchParams({ view });
    if (countryCode) query.set('code', countryCode);
    const newUrl = `?${query.toString()}`;

    window.history.pushState({ view, countryCode }, '', newUrl);
    
    if (countryCode) setTargetCountry(countryCode);
    setCurrentView(view);
  };

  const handleBack = () => {
    window.history.back();
  };

  return (
    <>
      {currentView === 'list' ? (
        <AllCurrencyList onBack={handleBack} />
      ) : currentView === 'stats' ? (
        <StatisticsPage onBack={handleBack} />
      ) : currentView === 'converter' && targetCountry ? (
        <CurrencyConverter initialTargetCode={targetCountry} onBack={handleBack} />
      ) : (
        <StartPage 
          onSelectCountry={(code) => navigateTo('converter', code)} 
          onShowList={() => navigateTo('list')}
          onShowStats={() => navigateTo('stats')}
        />
      )}
    </>
  );
}

export default App;