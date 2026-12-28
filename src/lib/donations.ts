export type DonationCurrency = 'KES' | 'USD' | 'GBP';
export type PaymentMethod = 'mpesa' | 'card';

export type DonationPreset = {
  value: number;
  label: string;
  sublabel: string;
};

export type CurrencyConfig = {
  code: DonationCurrency;
  symbol: string;
  locale: string;
  minAmount: number;
  step: number;
  placeholder: string;
  supportsMpesa: boolean;
  /** Indicative KES conversion rate used when processing USD/GBP via KES card checkout. */
  kesRate: number;
  presets: readonly DonationPreset[];
};

export const CURRENCIES: Record<DonationCurrency, CurrencyConfig> = {
  KES: {
    code: 'KES',
    symbol: 'KES',
    locale: 'en-KE',
    minAmount: 100,
    step: 100,
    placeholder: '2,500',
    supportsMpesa: true,
    kesRate: 1,
    presets: [
      { value: 5000, label: 'KES 5K', sublabel: 'Basic kit' },
      { value: 15000, label: 'KES 15K', sublabel: 'One trainee' },
      { value: 50000, label: 'KES 50K', sublabel: 'Full cohort' },
    ],
  },
  USD: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
    minAmount: 5,
    step: 5,
    placeholder: '25',
    supportsMpesa: false,
    kesRate: 129,
    presets: [
      { value: 40, label: '$40', sublabel: 'Basic kit' },
      { value: 120, label: '$120', sublabel: 'One trainee' },
      { value: 400, label: '$400', sublabel: 'Full cohort' },
    ],
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    locale: 'en-GB',
    minAmount: 5,
    step: 5,
    placeholder: '20',
    supportsMpesa: false,
    kesRate: 165,
    presets: [
      { value: 30, label: '£30', sublabel: 'Basic kit' },
      { value: 95, label: '£95', sublabel: 'One trainee' },
      { value: 300, label: '£300', sublabel: 'Full cohort' },
    ],
  },
};

export const CURRENCY_LIST: readonly DonationCurrency[] = ['KES', 'USD', 'GBP'];

export const DONATION_DESIGNATIONS = [
  'Where most needed (General Fund)',
  'Vijana Fashion Forge — Fashion & Design',
  'Glow with Vijana — Beauty Therapy',
  'Vijana Wheels — Driving & Mechanics',
  'Vijana Digital Hub — Computer Training',
] as const;

export type DirectTransferDetails = {
  mpesaPaybill?: string;
  mpesaAccount?: string;
  mpesaTill?: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankBranch?: string;
  swiftCode?: string;
};

/**
 * Populate once confirmed by the Executive Director to automatically display
 * direct zero-fee transfer options beneath the online donation form.
 */
export const DIRECT_TRANSFER: DirectTransferDetails | null = null;

export const PAYSTACK_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY?.trim() ?? '';

export const PAYSTACK_USD_ENABLED =
  process.env.NEXT_PUBLIC_PAYSTACK_USD_ENABLED === 'true';

export function formatMoney(amount: number, currency: DonationCurrency): string {
  const cfg = CURRENCIES[currency];
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Resolve the actual currency and amount (in lowest denomination, e.g. cents)
 * sent to Paystack Kenya.
 *
 * Paystack Kenya natively settles in KES and (when enabled) USD. GBP is not a
 * native Paystack Kenya collection currency, so GBP selections are converted to
 * their KES equivalent and paid via international UK cards / Apple Pay.
 */
export function resolvePaystackCharge(
  amount: number,
  currency: DonationCurrency,
): {
  chargeCurrency: 'KES' | 'USD';
  chargeAmountMajor: number;
  chargeAmountSubunit: number;
  converted: boolean;
} {
  if (currency === 'KES') {
    const rounded = Math.round(amount);
    return {
      chargeCurrency: 'KES',
      chargeAmountMajor: rounded,
      chargeAmountSubunit: rounded * 100,
      converted: false,
    };
  }

  if (currency === 'USD' && PAYSTACK_USD_ENABLED) {
    const rounded = Math.round(amount * 100);
    return {
      chargeCurrency: 'USD',
      chargeAmountMajor: amount,
      chargeAmountSubunit: rounded,
      converted: false,
    };
  }

  const kesEquivalent = Math.round(amount * CURRENCIES[currency].kesRate);
  return {
    chargeCurrency: 'KES',
    chargeAmountMajor: kesEquivalent,
    chargeAmountSubunit: kesEquivalent * 100,
    converted: true,
  };
}

export function generateDonationReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `VIJANA-${ts}-${rand}`;
}
