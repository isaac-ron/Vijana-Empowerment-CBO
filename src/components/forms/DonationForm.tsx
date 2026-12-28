'use client';

import { useId, useState, type FormEvent } from 'react';
import {
  CURRENCIES,
  CURRENCY_LIST,
  DIRECT_TRANSFER,
  DONATION_DESIGNATIONS,
  PAYSTACK_PUBLIC_KEY,
  formatMoney,
  generateDonationReference,
  resolvePaystackCharge,
  type DirectTransferDetails,
  type DonationCurrency,
  type PaymentMethod,
} from '@/lib/donations';

const inputCls =
  'w-full px-4 py-3 border-2 border-black bg-white outline-none transition-all focus:border-[#9a1e14] focus:ring-2 focus:ring-[#fa7f2a]/40';

type CompletedDonation = {
  reference: string;
  displayAmount: string;
  chargedAmount: string;
  donorName: string;
  donorEmail: string;
  designation: string;
  methodLabel: string;
};

function splitName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
}

export default function DonationForm({
  directTransfer,
}: {
  directTransfer?: DirectTransferDetails | null;
}) {
  const transfer = directTransfer ?? DIRECT_TRANSFER;
  const nameId = useId();
  const emailId = useId();
  const customId = useId();
  const designationId = useId();

  const [currency, setCurrency] = useState<DonationCurrency>('KES');
  const [preset, setPreset] = useState<number | 'custom'>(CURRENCIES.KES.presets[0].value);
  const [custom, setCustom] = useState<string>('');
  const [method, setMethod] = useState<PaymentMethod>('mpesa');
  const [designation, setDesignation] = useState<string>(DONATION_DESIGNATIONS[0]);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  const [status, setStatus] = useState<'idle' | 'loading' | 'cancelled' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [completed, setCompleted] = useState<CompletedDonation | null>(null);

  const cfg = CURRENCIES[currency];
  const amount = preset === 'custom' ? Number(custom) || 0 : preset;
  const amountValid = amount >= cfg.minAmount;
  const effectiveMethod: PaymentMethod = cfg.supportsMpesa ? method : 'card';
  const charge = resolvePaystackCharge(amount, currency);
  const isTestMode = PAYSTACK_PUBLIC_KEY.startsWith('pk_test_');

  function handleCurrencyChange(next: DonationCurrency) {
    setCurrency(next);
    setPreset(CURRENCIES[next].presets[0].value);
    setCustom('');
    if (!CURRENCIES[next].supportsMpesa) {
      setMethod('card');
    }
    setStatus('idle');
    setErrorMessage('');
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!amountValid) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;

    if (!PAYSTACK_PUBLIC_KEY) {
      setStatus('error');
      setErrorMessage(
        'Online checkout is being finalized. Please email info@vijanaempowerment.org or call +254 741 441 486 to complete your gift.',
      );
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      const { default: PaystackPop } = await import('@paystack/inline-js');
      const paystack = new PaystackPop();
      const reference = generateDonationReference();
      const { firstName, lastName } = splitName(trimmedName);
      const selectedPreset =
        preset === 'custom'
          ? 'Custom amount'
          : cfg.presets.find((p) => p.value === preset)?.sublabel ?? 'Preset';

      paystack.newTransaction({
        key: PAYSTACK_PUBLIC_KEY,
        email: trimmedEmail,
        firstName,
        lastName,
        amount: charge.chargeAmountSubunit,
        currency: charge.chargeCurrency,
        reference,
        channels:
          effectiveMethod === 'mpesa' ? ['mobile_money'] : ['card', 'apple_pay'],
        metadata: {
          donor_name: trimmedName,
          designation,
          selected_currency: currency,
          selected_amount: amount,
          custom_fields: [
            { display_name: 'Donor Name', variable_name: 'donor_name', value: trimmedName },
            { display_name: 'Program / Fund', variable_name: 'designation', value: designation },
            { display_name: 'Giving Tier', variable_name: 'giving_tier', value: selectedPreset },
            {
              display_name: 'Selected Currency',
              variable_name: 'selected_currency',
              value: `${currency} ${amount}`,
            },
          ],
        },
        onLoad: () => {
          setStatus('idle');
        },
        onSuccess: (transaction) => {
          setStatus('idle');
          setCompleted({
            reference: transaction.reference || reference,
            displayAmount: formatMoney(amount, currency),
            chargedAmount: formatMoney(charge.chargeAmountMajor, charge.chargeCurrency),
            donorName: trimmedName,
            donorEmail: trimmedEmail,
            designation,
            methodLabel: effectiveMethod === 'mpesa' ? 'M-Pesa' : 'Card / Apple Pay',
          });
        },
        onCancel: () => {
          setStatus('cancelled');
        },
        onError: (err) => {
          setStatus('error');
          setErrorMessage(err?.message || 'Unable to launch Paystack checkout. Please try again.');
        },
      });
    } catch {
      setStatus('error');
      setErrorMessage('Could not load the payment window. Please check your connection and try again.');
    }
  }

  const cardCls = (active: boolean) =>
    'flex flex-col items-center justify-center p-4 cursor-pointer transition-all border-2 bg-white text-center ' +
    (active ? 'border-[#9a1e14] bg-[#fa7f2a]/15' : 'border-black/30 hover:border-[#9a1e14]');

  if (completed) {
    return (
      <div className="bv-border bg-white p-8 md:p-10 text-center space-y-5">
        <span
          className="material-symbols-outlined text-[#9a1e14] text-6xl"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          favorite
        </span>
        <h3 className="font-display font-bold text-headline-sm text-[#120d0b]">
          Asante sana, {completed.donorName}!
        </h3>
        <p className="text-on-surface-variant leading-relaxed">
          Your gift of <strong>{completed.displayAmount}</strong>
          {completed.displayAmount !== completed.chargedAmount && (
            <> ({completed.chargedAmount})</>
          )}{' '}
          via {completed.methodLabel} has been received for{' '}
          <strong>{completed.designation}</strong>.
        </p>
        <div className="bg-[#fdf3e8] border-2 border-black p-4 text-left text-sm space-y-1">
          <p>
            <span className="font-display font-bold uppercase tracking-wider text-xs text-on-surface-variant">
              Reference:{' '}
            </span>
            <code className="font-semibold text-[#120d0b]">{completed.reference}</code>
          </p>
          <p className="text-on-surface-variant">
            Paystack has emailed an official receipt to <strong>{completed.donorEmail}</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCompleted(null);
            setStatus('idle');
          }}
          className="font-display font-bold text-[#9a1e14] uppercase tracking-widest text-label-md hover:text-[#5e0f0a] transition-colors cursor-pointer"
        >
          Make another donation
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {isTestMode && (
        <div className="border-2 border-[#fa7f2a] bg-[#fa7f2a]/15 px-4 py-3 text-sm text-[#120d0b]">
          <strong className="font-display uppercase tracking-wider text-xs mr-2">Test Mode</strong>
          Paystack sandbox is active — no real funds will be charged.
        </div>
      )}

      {/* Currency selector */}
      <fieldset>
        <legend className="font-display font-bold text-label-md mb-3 text-[#120d0b]">
          Currency
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {CURRENCY_LIST.map((code) => {
            const active = currency === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => handleCurrencyChange(code)}
                aria-pressed={active}
                className={
                  'py-2.5 px-3 border-2 font-display font-bold text-sm uppercase tracking-wider transition-colors cursor-pointer ' +
                  (active
                    ? 'border-black bg-[#120d0b] text-white'
                    : 'border-black/30 bg-white text-[#120d0b] hover:border-black')
                }
              >
                {code === 'KES' ? 'KES (Kenya)' : code === 'USD' ? 'USD ($)' : 'GBP (£)'}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Amount presets */}
      <fieldset>
        <legend className="font-display font-bold text-label-md mb-3 text-[#120d0b]">Amount</legend>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cfg.presets.map((p) => (
            <label key={p.value} className={cardCls(preset === p.value)}>
              <input
                type="radio"
                name="amount"
                value={p.value}
                checked={preset === p.value}
                onChange={() => setPreset(p.value)}
                className="sr-only"
              />
              <span className="font-display font-extrabold text-xl text-[#9a1e14] leading-tight">
                {p.label}
              </span>
              <span className="text-label-sm text-on-surface-variant mt-1">{p.sublabel}</span>
            </label>
          ))}
          <label className={cardCls(preset === 'custom')}>
            <input
              type="radio"
              name="amount"
              value="custom"
              checked={preset === 'custom'}
              onChange={() => setPreset('custom')}
              className="sr-only"
            />
            <span className="font-display font-extrabold text-xl text-[#9a1e14] leading-tight">
              Custom
            </span>
            <span className="text-label-sm text-on-surface-variant mt-1">Choose amount</span>
          </label>
        </div>

        {preset === 'custom' && (
          <div className="mt-4">
            <label
              htmlFor={customId}
              className="block font-display font-bold text-label-md text-[#120d0b] mb-2"
            >
              Custom amount ({cfg.code})
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-display text-label-md uppercase tracking-widest pointer-events-none">
                {cfg.symbol}
              </span>
              <input
                id={customId}
                type="number"
                min={cfg.minAmount}
                step={cfg.step}
                inputMode="numeric"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder={cfg.placeholder}
                required={preset === 'custom'}
                className={inputCls + ' pl-16'}
              />
            </div>
            <p className="mt-2 text-label-sm text-on-surface-variant">
              Minimum {formatMoney(cfg.minAmount, currency)}.
            </p>
          </div>
        )}

        {amountValid && charge.converted && (
          <p className="mt-3 text-xs text-on-surface-variant leading-relaxed">
            Processed securely via Paystack in{' '}
            <strong>{formatMoney(charge.chargeAmountMajor, charge.chargeCurrency)}</strong>. Your
            international card issuer handles {currency} conversion at its standard rate.
          </p>
        )}
      </fieldset>

      {/* Program designation & donor info */}
      <div className="space-y-5">
        <div>
          <label
            htmlFor={designationId}
            className="block font-display font-bold text-label-md mb-2 text-[#120d0b]"
          >
            Direct your gift
          </label>
          <select
            id={designationId}
            name="designation"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            className={inputCls + ' cursor-pointer'}
          >
            {DONATION_DESIGNATIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor={nameId}
            className="block font-display font-bold text-label-md mb-2 text-[#120d0b]"
          >
            Full name
          </label>
          <input
            id={nameId}
            name="name"
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Mutai"
            className={inputCls}
          />
        </div>
        <div>
          <label
            htmlFor={emailId}
            className="block font-display font-bold text-label-md mb-2 text-[#120d0b]"
          >
            Email address <span className="font-normal text-on-surface-variant">(for receipt)</span>
          </label>
          <input
            id={emailId}
            name="email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputCls}
          />
        </div>
      </div>

      {/* Payment method */}
      <fieldset className="pt-5 border-t-2 border-black">
        <legend className="font-display font-bold text-label-md text-[#120d0b] mb-4">
          Payment method
        </legend>
        <div className={cfg.supportsMpesa ? 'grid grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
          {cfg.supportsMpesa && (
            <label
              className={
                'py-3 px-3 flex items-center justify-center gap-2 cursor-pointer transition-colors border-2 bg-white font-display font-semibold ' +
                (effectiveMethod === 'mpesa'
                  ? 'border-[#9a1e14] bg-[#fa7f2a]/15'
                  : 'border-black/30 hover:border-[#9a1e14]')
              }
            >
              <input
                type="radio"
                name="method"
                value="mpesa"
                checked={effectiveMethod === 'mpesa'}
                onChange={() => setMethod('mpesa')}
                className="sr-only"
              />
              <span className="material-symbols-outlined text-[#9a1e14]">smartphone</span> M-Pesa
            </label>
          )}
          <label
            className={
              'py-3 px-3 flex items-center justify-center gap-2 cursor-pointer transition-colors border-2 bg-white font-display font-semibold ' +
              (effectiveMethod === 'card'
                ? 'border-[#9a1e14] bg-[#fa7f2a]/15'
                : 'border-black/30 hover:border-[#9a1e14]')
            }
          >
            <input
              type="radio"
              name="method"
              value="card"
              checked={effectiveMethod === 'card'}
              onChange={() => setMethod('card')}
              className="sr-only"
            />
            <span className="material-symbols-outlined text-[#9a1e14]">credit_card</span>
            {cfg.supportsMpesa ? 'Card / Apple Pay' : 'International Card / Apple Pay'}
          </label>
        </div>
        {effectiveMethod === 'mpesa' && (
          <p className="mt-3 text-xs text-on-surface-variant">
            You&rsquo;ll enter your Safaricom number in the Paystack window and receive an instant
            M-Pesa STK prompt &mdash; keep your phone unlocked to enter your PIN.
          </p>
        )}
      </fieldset>

      {status === 'cancelled' && (
        <div
          role="status"
          className="border-2 border-black bg-[#fdf3e8] px-4 py-3 text-sm text-[#120d0b]"
        >
          Payment window was closed before completion. You can resume whenever you&rsquo;re ready.
        </div>
      )}

      {status === 'error' && errorMessage && (
        <div
          role="alert"
          className="border-2 border-[#9a1e14] bg-[#9a1e14]/10 px-4 py-3 text-sm text-[#5e0f0a]"
        >
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={!amountValid || status === 'loading'}
        className="bv-btn bv-btn-red w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        {status === 'loading'
          ? 'Opening secure checkout...'
          : amountValid
            ? `Donate ${formatMoney(amount, currency)}`
            : 'Enter an amount to donate'}
        {amountValid && status !== 'loading' && (
          <span className="arr" aria-hidden>
            →
          </span>
        )}
      </button>

      {transfer && (
        <div className="border-t-2 border-black pt-6 space-y-2 text-sm text-on-surface-variant">
          <p className="font-display font-bold uppercase tracking-wider text-xs text-[#120d0b]">
            Prefer direct M-Pesa or bank transfer?
          </p>
          {transfer.mpesaPaybill && (
            <p>
              <strong>M-Pesa Paybill:</strong> {transfer.mpesaPaybill}
              {transfer.mpesaAccount && ` · Account: ${transfer.mpesaAccount}`}
            </p>
          )}
          {transfer.mpesaTill && (
            <p>
              <strong>M-Pesa Till:</strong> {transfer.mpesaTill}
            </p>
          )}
          {transfer.bankName && transfer.bankAccountNumber && (
            <p>
              <strong>Bank:</strong> {transfer.bankName}
              {transfer.bankAccountName && ` · ${transfer.bankAccountName}`} · Acc{' '}
              {transfer.bankAccountNumber}
              {transfer.bankBranch && ` · ${transfer.bankBranch}`}
              {transfer.swiftCode && ` · SWIFT ${transfer.swiftCode}`}
            </p>
          )}
        </div>
      )}
    </form>
  );
}
