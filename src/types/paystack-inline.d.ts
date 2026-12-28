declare module '@paystack/inline-js' {
  export type PaystackChannel =
    | 'card'
    | 'bank'
    | 'ussd'
    | 'qr'
    | 'eft'
    | 'mobile_money'
    | 'bank_transfer'
    | 'apple_pay'
    | 'google_pay';

  export interface PaystackCustomField {
    display_name: string;
    variable_name: string;
    value: string;
  }

  export interface PaystackTransactionSuccess {
    id: number;
    reference: string;
    message: string;
    status?: string;
    trans?: string;
    transaction?: string;
  }

  export interface PaystackTransactionLoad {
    id: number;
    customer: Record<string, unknown>;
    accessCode: string;
  }

  export interface PaystackTransactionError {
    message: string;
  }

  export interface PaystackTransactionOptions {
    key: string;
    email: string;
    amount: number;
    currency?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    reference?: string;
    channels?: PaystackChannel[];
    metadata?: {
      custom_fields?: PaystackCustomField[];
      [key: string]: unknown;
    };
    onSuccess?: (transaction: PaystackTransactionSuccess) => void;
    onCancel?: () => void;
    onLoad?: (response: PaystackTransactionLoad) => void;
    onError?: (error: PaystackTransactionError) => void;
  }

  export interface PopupTransaction {
    getStatus: () => {
      status: string | null;
      id?: string;
      errors?: unknown[];
      response?: unknown;
      checkoutUrl?: string;
    };
  }

  export default class PaystackPop {
    isLoaded(): boolean;
    newTransaction(options: PaystackTransactionOptions): PopupTransaction;
    checkout(options: PaystackTransactionOptions): Promise<PopupTransaction>;
    cancelTransaction(idOrTransaction: string | PopupTransaction): void;
  }
}
