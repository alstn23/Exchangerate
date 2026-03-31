import { useState, useEffect, useMemo } from 'react';
import './CurrencyConverter.css';
import { getCurrencyInfo, CURRENCY_MAP } from './currencies';
import { LuSearch, LuArrowUpDown } from "react-icons/lu";

const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT || 'https://api.example.com/rate/latest';
const FLAG_CDN_URL = 'https://flagcdn.com';

interface RateData {
  date: string;
  rates: { [key: string]: number };
}

interface Props {
  initialTargetCode: string;
  onBack: () => void;
}

function CurrencyConverter({ initialTargetCode, onBack }: Props) {
  const [baseCode, setBaseCode] = useState<string>('KRW');
  const [targetCode, setTargetCode] = useState<string>(initialTargetCode);
  
  const [amount, setAmount] = useState<string>('1,000');
  const [rates, setRates] = useState<{ [key: string]: number } | null>(null);
  
  const [selectMode, setSelectMode] = useState<'base' | 'target' | null>(null);
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await fetch(API_ENDPOINT);
        if (!response.ok) throw new Error('Failed');
        const data: RateData = await response.json();
        setRates(data.rates);
      } catch (e) {
        console.error(e);
      }
    };
    fetchRates();
  }, []);

  const calculateResult = () => {
    if (!rates) return '0';
    const baseRate = rates[baseCode] || 1;
    const targetRate = rates[targetCode] || 1;
    
    const numAmount = parseFloat(amount.replace(/,/g, ''));
    if (isNaN(numAmount)) return '0';

    const result = (numAmount / baseRate) * targetRate;
    return result.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/,/g, '');
    if (/[^0-9.]/.test(val)) return;
    
    const parts = val.split('.');
    if (parts.length > 2) return; 

    val = Number(parts[0]).toLocaleString();
    if (parts.length > 1) val += `.${parts[1].slice(0, 2)}`;
    
    setAmount(val);
  };

  const handleSwap = () => {
    setBaseCode(targetCode);
    setTargetCode(baseCode);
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

  const selectCurrency = (code: string) => {
    if (selectMode === 'base') setBaseCode(code);
    else if (selectMode === 'target') setTargetCode(code);
    
    setSelectMode(null);
    setSearchKeyword('');
  };

  if (selectMode) {
    return (
      <div className="converter-container">
        <div className="list-header">
           <span className="header-title">통화 선택</span>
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
              <button key={code} className="list-item-btn" onClick={() => selectCurrency(code)}>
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

  const baseInfo = getCurrencyInfo(baseCode);
  const targetInfo = getCurrencyInfo(targetCode);

  return (
    <div className="converter-container">
      <div className="list-header">
        <span className="header-title">환율 계산</span>
      </div>

      <div className="converter-body">
        <div className="currency-card top-card">
          <button className="currency-select-trigger" onClick={() => setSelectMode('base')}>
            <img src={`${FLAG_CDN_URL}/w80/${baseInfo.countryCode}.png`} alt="" className="flag-mid" />
            <span className="trigger-name">{baseInfo.countryName}</span>
            <span className="trigger-code">{baseCode}</span>
          </button>
          <div className="input-area">
            <span className="symbol">{baseInfo.symbol}</span>
            <input 
              type="text" 
              value={amount} 
              onChange={handleAmountChange} 
              className="amount-input" 
              inputMode="decimal"
            />
          </div>
        </div>

        <div className="swap-area">
          <button className="swap-fab" onClick={handleSwap}>
            <LuArrowUpDown />
          </button>
        </div>

        <div className="currency-card bottom-card">
          <button className="currency-select-trigger" onClick={() => setSelectMode('target')}>
            <img src={`${FLAG_CDN_URL}/w80/${targetInfo.countryCode}.png`} alt="" className="flag-mid" />
            <span className="trigger-name">{targetInfo.countryName}</span>
            <span className="trigger-code">{targetCode}</span>
          </button>
          <div className="input-area">
            <span className="symbol">{targetInfo.symbol}</span>
            <div className="amount-display">{calculateResult()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CurrencyConverter;