import { useState, useEffect, useMemo } from 'react';
import { LuSearch } from "react-icons/lu";
import './AllCurrencyList.css';
import { CURRENCY_MAP, getCurrencyInfo } from './currencies';

const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT || 'https://api.example.com/rate/latest';
const FLAG_CDN_URL = 'https://flagcdn.com';

interface RateData {
  date: string;
  rates: { [key: string]: number };
}

interface AllCurrencyListProps {
  onBack: () => void;
}

function AllCurrencyList({ onBack }: AllCurrencyListProps) {
  const [baseCode, setBaseCode] = useState<string>(() => {
    return localStorage.getItem('my_currency') || 'USD';
  });
  
  const [rateData, setRateData] = useState<RateData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [isSelecting, setIsSelecting] = useState<boolean>(false);
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_ENDPOINT);
        if (!response.ok) throw new Error('Failed to fetch');
        const data: RateData = await response.json();
        setRateData(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  const handleBaseChange = (code: string) => {
    setBaseCode(code);
    localStorage.setItem('my_currency', code);
    setIsSelecting(false);
    setSearchKeyword('');
  };

  const getRate = (targetCode: string) => {
    if (!rateData || !rateData.rates) return 0;
    const baseRate = rateData.rates[baseCode];
    const targetRate = rateData.rates[targetCode];
    
    if (!baseRate || !targetRate) return 0;
    
    return targetRate / baseRate;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString(undefined, { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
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

  const mainList = useMemo(() => {
    return Object.keys(CURRENCY_MAP)
      .filter(code => code !== baseCode)
      .sort((a, b) => {
        const infoA = getCurrencyInfo(a);
        const infoB = getCurrencyInfo(b);
        return infoA.countryName.localeCompare(infoB.countryName, 'ko');
      });
  }, [baseCode]);

  const baseInfo = getCurrencyInfo(baseCode);

  if (isSelecting) {
    return (
      <div className="all-list-container">
         <div className="list-header">
            <span className="header-title">기준 통화 선택</span>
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
              <button key={code} className="list-item-btn" onClick={() => handleBaseChange(code)}>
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
    <div className="all-list-container">
      <div className="list-header">
         <span className="header-title">전체 환율 리스트</span>
      </div>

      <div className="base-currency-section">
        <button className="base-card clickable-card" onClick={() => setIsSelecting(true)}>
          <img 
            src={`${FLAG_CDN_URL}/w80/${baseInfo.countryCode}.png`} 
            alt={baseCode} 
            className="flag-icon-list"
            onError={(e) => (e.currentTarget.src = `${FLAG_CDN_URL}/w80/un.png`)}
          />
          <div className="text-col">
            <span className="item-name">{baseInfo.countryName}</span>
            <span className="item-code">{baseCode} · {baseInfo.currencyName}</span>
          </div>
        </button>
      </div>

      <div className="scroll-area custom-scrollbar">
        {loading ? (
          <div className="empty-state">환율 정보를 불러오는 중입니다...</div>
        ) : (
          mainList.map((code) => {
            const info = getCurrencyInfo(code);
            const rate = getRate(code);
            return (
              <div key={code} className="currency-row-styled">
                <div className="list-item-content">
                  <img 
                    src={`${FLAG_CDN_URL}/w80/${info.countryCode}.png`} 
                    alt={code} 
                    className="flag-icon-list"
                    onError={(e) => (e.currentTarget.src = `${FLAG_CDN_URL}/w80/un.png`)}
                  />
                  <div className="text-col">
                    <span className="item-name">{info.countryName}</span>
                    <span className="item-code">{code}</span>
                  </div>
                </div>
                
                <div className="rate-col">
                  <span className="rate-value">
                    {info.symbol} {formatNumber(rate)}
                  </span>
                  <span className="rate-sub">
                    1 {baseInfo.currencyName} = {formatNumber(rate)} {info.currencyName}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default AllCurrencyList;