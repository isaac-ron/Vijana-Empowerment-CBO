import { defineField, defineType } from 'sanity';

export const siteSettingsType = defineType({
  name: 'siteSettings',
  title: 'Site Settings & Direct Transfer',
  type: 'document',
  fields: [
    defineField({
      name: 'hubLocation',
      title: 'Main Hub Address',
      type: 'string',
      initialValue: 'Chepilat, Sotik Sub-County, Bomet County, Kenya.',
    }),
    defineField({
      name: 'phone',
      title: 'Direct Phone Number',
      type: 'string',
      initialValue: '+254 741 441 486',
    }),
    defineField({
      name: 'emails',
      title: 'Contact Email Addresses',
      type: 'array',
      of: [{ type: 'string' }],
      initialValue: [
        'info@vijanaempowerment.org',
        'partnerships@vijanaempowerment.org',
        'hello@vijanaempowerment.org',
      ],
    }),
    defineField({
      name: 'directTransfer',
      title: 'Direct M-Pesa / Bank Transfer Details (Donation Page)',
      type: 'object',
      description:
        'Enable once confirmed by the Executive Director to display direct zero-fee transfer options beneath the Paystack donation form.',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Show direct transfer details on /get-involved?',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({ name: 'mpesaPaybill', title: 'M-Pesa Paybill Number', type: 'string' }),
        defineField({ name: 'mpesaAccount', title: 'M-Pesa Account Number / Reference', type: 'string' }),
        defineField({ name: 'mpesaTill', title: 'M-Pesa Buy Goods Till Number', type: 'string' }),
        defineField({ name: 'bankName', title: 'Bank Name', type: 'string' }),
        defineField({ name: 'bankAccountName', title: 'Account Name', type: 'string' }),
        defineField({ name: 'bankAccountNumber', title: 'Account Number', type: 'string' }),
        defineField({ name: 'bankBranch', title: 'Branch', type: 'string' }),
        defineField({ name: 'swiftCode', title: 'SWIFT / BIC Code (for international wires)', type: 'string' }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Site Settings & Direct Transfer' }),
  },
});
