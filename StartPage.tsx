import { useState, useEffect, useMemo } from 'react';
import './StartPage.css';
import { CURRENCY_MAP, getCurrencyInfo } from './currencies';
import { LuSearch } from "react-icons/lu";

const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT || 'https://api.example.com/rate/latest';
const FLAG_CDN_URL = 'https://flagcdn.com';

interface RateData {
  date: string;
  rates: { [key: string]: number };
}

interface StartPageProps {
  onSelectCountry: (code: string) => void;
  onShowList?: () => void;
  onShowStats?: () => void;
}

function StartPage({ onSelectCountry, onShowList, onShowStats }: StartPageProps) {
  const [myCountry, setMyCountry] = useState<string>(() => {
    return localStorage.getItem('my_currency') || 'USD';
  });

  const [rate, setRate] = useState<number>(0);
  const [baseDate, setBaseDate] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  
  const [rateData, setRateData] = useState<RateData | null>(null);

  const [isSelecting, setIsSelecting] = useState<boolean>(false);
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  useEffect(() => {
    const handlePopState = () => {
      if (isSelecting) {
        setIsSelecting(false);
        setSearchKeyword('');
      }
    };

    if (isSelecting) {
      window.addEventListener('popstate', handlePopState);
    }
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isSelecting]);

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_ENDPOINT);
        if (!response.ok) throw new Error('Failed to fetch');
        const data: RateData = await response.json();
        setRateData(data);
        setBaseDate(data.date);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  useEffect(() => {
    if (rateData && rateData.rates) {
      const usdToKrw = rateData.rates['KRW'];
      const usdToTarget = rateData.rates[myCountry];

      if (usdToKrw && usdToTarget) {
        setRate(usdToKrw / usdToTarget);
      }
    }
  }, [myCountry, rateData]);

  const handleCountryChange = (code: string) => {
    setMyCountry(code);
    localStorage.setItem('my_currency', code);
    setSearchKeyword('');
    
    setIsSelecting(false);
    window.history.back();
  };

  const openSelectionMode = () => {
    window.history.pushState({ modal: 'country_select' }, '');
    setIsSelecting(true);
  };

  const filteredList = useMemo(() => {
    const keyword = searchKeyword.toLowerCase();
    return Object.keys(CURRENCY_MAP).filter((code) => {
      const info = getCurrencyInfo(code);
      return (
        code.toLowerCase().includes(keyword) || 
        info.countryName.includes(keyword) || 
        info.currencyName.includes(keyword)
      );
    }).sort((a, b) => {
        const infoA = getCurrencyInfo(a);
        const infoB = getCurrencyInfo(b);
        return infoA.countryName.localeCompare(infoB.countryName, 'ko');
    });
  }, [searchKeyword]);

  const formatRate = (val: number) => {
    return val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const myInfo = getCurrencyInfo(myCountry);

  if (loading) {
    return (
      <div className="start-page-container" style={{ backgroundColor: '#ffffff' }}>
        <div className="loading-spinner-container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (isSelecting) {
    return (
      <div className="start-page-container modal-mode">
        <div className="list-header">
           <span className="header-title">국가 선택</span>
        </div>

        <div className="search-section">
            <div className="search-box-simple">
                <LuSearch className="search-icon-sm" />
                <input 
                    type="text" 
                    placeholder="국가명 검색" 
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="search-input-simple"
                    autoFocus
                />
            </div>
        </div>

        <div className="scroll-area custom-scrollbar">
          {filteredList.map((code) => {
            const info = getCurrencyInfo(code);
            return (
              <button key={code} className="list-item-btn" onClick={() => handleCountryChange(code)}>
                <div className="list-item-content">
                    <img 
                        src={`${FLAG_CDN_URL}/w80/${info.countryCode}.png`} 
                        alt={code} 
                        className="flag-icon-list" 
                        onError={(e) => (e.currentTarget.src = `${FLAG_CDN_URL}/w80/un.png`)} 
                    />
                    <div className="text-col">
                        <span className="item-name">{info.countryName}</span>
                        <span className="item-code">{code} · {info.currencyName}</span>
                    </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="start-page-container">
      <div className="content-wrapper">
        <button className="flag-btn-wrapper" onClick={openSelectionMode}>
            <img 
            src={`${FLAG_CDN_URL}/w160/${myInfo.countryCode}.png`} 
            alt="Flag" 
            className="flag-large clickable"
            onError={(e) => (e.currentTarget.src = `${FLAG_CDN_URL}/w160/un.png`)}
            />
            <span className="change-hint">변경하려면 클릭</span>
        </button>
        
        <div className="label-text">{myInfo.countryName} {myInfo.currencyName} ({myCountry})</div>
        <div className="rate-display">{formatRate(rate)}원</div>
        
        <div className="rate-diff">
          {baseDate} 기준 · 1 {myInfo.currencyName}
        </div>

        <div className="button-group">
          <button 
            className="start-btn" 
            onClick={() => onSelectCountry(myCountry)}
          >
            환율 계산하기
          </button>
          
          <button 
            className="secondary-btn" 
            onClick={onShowList}
          >
            전체 리스트 보기
          </button>

          <button 
            className="tertiary-btn" 
            onClick={onShowStats}
          >
            통계 보기
          </button>
        </div>
      </div>
    </div>
  );
}

export default StartPage;