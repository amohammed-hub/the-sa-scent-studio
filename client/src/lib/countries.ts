export interface Country {
  code: string;
  name: string;
  shippingZone: "domestic" | "regional" | "international";
  estimatedDays: string;
  shippingCost: number;
}

export const countries: Country[] = [
  // Middle East (Regional)
  { code: "AE", name: "United Arab Emirates", shippingZone: "regional", estimatedDays: "2-4", shippingCost: 5 },
  { code: "SA", name: "Saudi Arabia", shippingZone: "regional", estimatedDays: "3-5", shippingCost: 5 },
  { code: "QA", name: "Qatar", shippingZone: "regional", estimatedDays: "3-5", shippingCost: 5 },
  { code: "KW", name: "Kuwait", shippingZone: "regional", estimatedDays: "3-5", shippingCost: 5 },
  { code: "BH", name: "Bahrain", shippingZone: "regional", estimatedDays: "3-5", shippingCost: 5 },
  { code: "OM", name: "Oman", shippingZone: "regional", estimatedDays: "3-5", shippingCost: 5 },
  { code: "JO", name: "Jordan", shippingZone: "regional", estimatedDays: "4-6", shippingCost: 7 },
  { code: "LB", name: "Lebanon", shippingZone: "regional", estimatedDays: "4-6", shippingCost: 7 },
  { code: "IQ", name: "Iraq", shippingZone: "regional", estimatedDays: "5-7", shippingCost: 8 },

  // South Asia
  { code: "IN", name: "India", shippingZone: "regional", estimatedDays: "5-7", shippingCost: 8 },
  { code: "PK", name: "Pakistan", shippingZone: "regional", estimatedDays: "5-7", shippingCost: 8 },
  { code: "BD", name: "Bangladesh", shippingZone: "regional", estimatedDays: "5-8", shippingCost: 9 },
  { code: "LK", name: "Sri Lanka", shippingZone: "regional", estimatedDays: "5-8", shippingCost: 9 },
  { code: "NP", name: "Nepal", shippingZone: "international", estimatedDays: "7-10", shippingCost: 10 },

  // North America
  { code: "US", name: "United States", shippingZone: "international", estimatedDays: "7-12", shippingCost: 12 },
  { code: "CA", name: "Canada", shippingZone: "international", estimatedDays: "7-12", shippingCost: 12 },
  { code: "MX", name: "Mexico", shippingZone: "international", estimatedDays: "8-14", shippingCost: 14 },

  // Europe
  { code: "GB", name: "United Kingdom", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "DE", name: "Germany", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "FR", name: "France", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "IT", name: "Italy", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "ES", name: "Spain", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "NL", name: "Netherlands", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "BE", name: "Belgium", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "SE", name: "Sweden", shippingZone: "international", estimatedDays: "6-9", shippingCost: 11 },
  { code: "NO", name: "Norway", shippingZone: "international", estimatedDays: "6-9", shippingCost: 11 },
  { code: "DK", name: "Denmark", shippingZone: "international", estimatedDays: "6-9", shippingCost: 11 },
  { code: "CH", name: "Switzerland", shippingZone: "international", estimatedDays: "5-8", shippingCost: 12 },
  { code: "AT", name: "Austria", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "PL", name: "Poland", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "PT", name: "Portugal", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "IE", name: "Ireland", shippingZone: "international", estimatedDays: "5-8", shippingCost: 10 },
  { code: "FI", name: "Finland", shippingZone: "international", estimatedDays: "6-9", shippingCost: 11 },
  { code: "GR", name: "Greece", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "CZ", name: "Czech Republic", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "RO", name: "Romania", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "HU", name: "Hungary", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "TR", name: "Turkey", shippingZone: "international", estimatedDays: "5-7", shippingCost: 9 },

  // East Asia & Pacific
  { code: "SG", name: "Singapore", shippingZone: "international", estimatedDays: "5-7", shippingCost: 9 },
  { code: "MY", name: "Malaysia", shippingZone: "international", estimatedDays: "5-8", shippingCost: 9 },
  { code: "TH", name: "Thailand", shippingZone: "international", estimatedDays: "5-8", shippingCost: 9 },
  { code: "PH", name: "Philippines", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "ID", name: "Indonesia", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "JP", name: "Japan", shippingZone: "international", estimatedDays: "5-8", shippingCost: 11 },
  { code: "KR", name: "South Korea", shippingZone: "international", estimatedDays: "5-8", shippingCost: 11 },
  { code: "CN", name: "China", shippingZone: "international", estimatedDays: "7-10", shippingCost: 12 },
  { code: "HK", name: "Hong Kong", shippingZone: "international", estimatedDays: "5-7", shippingCost: 10 },
  { code: "AU", name: "Australia", shippingZone: "international", estimatedDays: "7-12", shippingCost: 14 },
  { code: "NZ", name: "New Zealand", shippingZone: "international", estimatedDays: "8-12", shippingCost: 14 },

  // Africa
  { code: "EG", name: "Egypt", shippingZone: "international", estimatedDays: "5-8", shippingCost: 9 },
  { code: "ZA", name: "South Africa", shippingZone: "international", estimatedDays: "8-12", shippingCost: 14 },
  { code: "NG", name: "Nigeria", shippingZone: "international", estimatedDays: "8-14", shippingCost: 15 },
  { code: "KE", name: "Kenya", shippingZone: "international", estimatedDays: "8-12", shippingCost: 14 },
  { code: "MA", name: "Morocco", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "TN", name: "Tunisia", shippingZone: "international", estimatedDays: "6-9", shippingCost: 10 },
  { code: "GH", name: "Ghana", shippingZone: "international", estimatedDays: "8-14", shippingCost: 15 },

  // South America
  { code: "BR", name: "Brazil", shippingZone: "international", estimatedDays: "10-15", shippingCost: 16 },
  { code: "AR", name: "Argentina", shippingZone: "international", estimatedDays: "10-15", shippingCost: 16 },
  { code: "CO", name: "Colombia", shippingZone: "international", estimatedDays: "8-14", shippingCost: 15 },
  { code: "CL", name: "Chile", shippingZone: "international", estimatedDays: "10-15", shippingCost: 16 },
  { code: "PE", name: "Peru", shippingZone: "international", estimatedDays: "10-15", shippingCost: 15 },
];

export function getCountryByCode(code: string): Country | undefined {
  return countries.find(c => c.code === code);
}

export function getShippingCost(countryCode: string): number {
  const country = getCountryByCode(countryCode);
  return country?.shippingCost ?? 15; // Default international rate
}

export function getEstimatedDelivery(countryCode: string): string {
  const country = getCountryByCode(countryCode);
  return country?.estimatedDays ?? "10-15";
}
