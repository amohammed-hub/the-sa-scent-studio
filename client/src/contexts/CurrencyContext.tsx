import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface CurrencyInfo {
  code: string;
  symbol: string;
  rate: number; // rate relative to USD (base prices stored in USD)
}

interface CurrencyContextType {
  currency: CurrencyInfo;
  formatPrice: (usdPrice: number) => string;
  setCurrency: (code: string) => void;
  loading: boolean;
}

const CURRENCIES: Record<string, CurrencyInfo> = {
  USD: { code: "USD", symbol: "$", rate: 1 },
  INR: { code: "INR", symbol: "₹", rate: 83.5 },
  AED: { code: "AED", symbol: "د.إ", rate: 3.67 },
  GBP: { code: "GBP", symbol: "£", rate: 0.79 },
  EUR: { code: "EUR", symbol: "€", rate: 0.92 },
  SAR: { code: "SAR", symbol: "﷼", rate: 3.75 },
  CAD: { code: "CAD", symbol: "C$", rate: 1.36 },
  AUD: { code: "AUD", symbol: "A$", rate: 1.53 },
  SGD: { code: "SGD", symbol: "S$", rate: 1.34 },
  MYR: { code: "MYR", symbol: "RM", rate: 4.72 },
  PKR: { code: "PKR", symbol: "₨", rate: 278.5 },
  BDT: { code: "BDT", symbol: "৳", rate: 110.0 },
  LKR: { code: "LKR", symbol: "Rs", rate: 310.0 },
  NGN: { code: "NGN", symbol: "₦", rate: 1550.0 },
  KES: { code: "KES", symbol: "KSh", rate: 153.0 },
  ZAR: { code: "ZAR", symbol: "R", rate: 18.5 },
  PHP: { code: "PHP", symbol: "₱", rate: 56.5 },
  JPY: { code: "JPY", symbol: "¥", rate: 149.0 },
  KRW: { code: "KRW", symbol: "₩", rate: 1320.0 },
  BRL: { code: "BRL", symbol: "R$", rate: 4.97 },
};

// Map country codes to currency codes
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  US: "USD", IN: "INR", AE: "AED", GB: "GBP", DE: "EUR", FR: "EUR",
  IT: "EUR", ES: "EUR", NL: "EUR", BE: "EUR", AT: "EUR", IE: "EUR",
  PT: "EUR", FI: "EUR", GR: "EUR", SA: "SAR", CA: "CAD", AU: "AUD",
  SG: "SGD", MY: "MYR", PK: "PKR", BD: "BDT", LK: "LKR", NG: "NGN",
  KE: "KES", ZA: "ZAR", PH: "PHP", JP: "JPY", KR: "KRW", BR: "BRL",
};

const CurrencyContext = createContext<CurrencyContextType>({
  currency: CURRENCIES.USD,
  formatPrice: (p) => `$${p.toFixed(2)}`,
  setCurrency: () => {},
  loading: true,
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyInfo>(CURRENCIES.USD);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage first for user preference
    const saved = localStorage.getItem("preferred_currency");
    if (saved && CURRENCIES[saved]) {
      setCurrencyState(CURRENCIES[saved]);
      setLoading(false);
      return;
    }

    // Detect country from timezone as a reliable client-side approach
    const detected = detectCurrencyFromTimezone();
    if (detected && CURRENCIES[detected]) {
      setCurrencyState(CURRENCIES[detected]);
    }
    setLoading(false);
  }, []);

  const setCurrency = (code: string) => {
    if (CURRENCIES[code]) {
      setCurrencyState(CURRENCIES[code]);
      localStorage.setItem("preferred_currency", code);
    }
  };

  const formatPrice = (usdPrice: number): string => {
    const converted = usdPrice * currency.rate;
    
    // For currencies with large values, don't show decimals
    if (currency.rate > 50) {
      return `${currency.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${currency.symbol}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, formatPrice, setCurrency, loading }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

// Export available currencies for the selector
export const AVAILABLE_CURRENCIES = Object.values(CURRENCIES);

// Detect currency from browser timezone
function detectCurrencyFromTimezone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    const tzToCurrency: Record<string, string> = {
      // India
      "Asia/Kolkata": "INR", "Asia/Calcutta": "INR",
      // UAE
      "Asia/Dubai": "AED",
      // Saudi Arabia
      "Asia/Riyadh": "SAR",
      // UK
      "Europe/London": "GBP",
      // Europe (EUR)
      "Europe/Berlin": "EUR", "Europe/Paris": "EUR", "Europe/Rome": "EUR",
      "Europe/Madrid": "EUR", "Europe/Amsterdam": "EUR", "Europe/Brussels": "EUR",
      "Europe/Vienna": "EUR", "Europe/Dublin": "EUR", "Europe/Lisbon": "EUR",
      "Europe/Helsinki": "EUR", "Europe/Athens": "EUR",
      // US
      "America/New_York": "USD", "America/Chicago": "USD", "America/Denver": "USD",
      "America/Los_Angeles": "USD", "America/Phoenix": "USD",
      // Canada
      "America/Toronto": "CAD", "America/Vancouver": "CAD",
      // Australia
      "Australia/Sydney": "AUD", "Australia/Melbourne": "AUD", "Australia/Perth": "AUD",
      // Singapore
      "Asia/Singapore": "SGD",
      // Malaysia
      "Asia/Kuala_Lumpur": "MYR",
      // Pakistan
      "Asia/Karachi": "PKR",
      // Bangladesh
      "Asia/Dhaka": "BDT",
      // Sri Lanka
      "Asia/Colombo": "LKR",
      // Nigeria
      "Africa/Lagos": "NGN",
      // Kenya
      "Africa/Nairobi": "KES",
      // South Africa
      "Africa/Johannesburg": "ZAR",
      // Philippines
      "Asia/Manila": "PHP",
      // Japan
      "Asia/Tokyo": "JPY",
      // South Korea
      "Asia/Seoul": "KRW",
      // Brazil
      "America/Sao_Paulo": "BRL",
    };

    return tzToCurrency[tz] || null;
  } catch {
    return null;
  }
}
