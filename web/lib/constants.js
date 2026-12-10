// web/lib/constants.js
export const COLOR_PRESETS = [
  { name: 'black', hex: '#16120E' },
  { name: 'white', hex: '#FFFFFF' },
  { name: 'cream', hex: '#F2EADB' },
  { name: 'orange', hex: '#C2500F' },
  { name: 'brown', hex: '#6B4A32' },
  { name: 'grey', hex: '#8C8C8C' },
  { name: 'navy', hex: '#1F2A44' },
  { name: 'green', hex: '#3F5B3A' },
  { name: 'blue', hex: '#3E6FB0' },
  { name: 'red', hex: '#B3261E' },
];

export const SIZE_PRESETS = {
  clothes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  jeans: ['28', '30', '32', '34', '36', '38'],
  shoes: ['38', '39', '40', '41', '42', '43', '44', '45'],
  rings: ['6', '7', '8', '9', '10', '11', '12'],
};

export const BANK_SUGGESTIONS = [
  'Awash Bank',
  'Dashen Bank',
  'Bank of Abyssinia',
  'Zemen Bank',
  'Wegagen Bank',
  'Hibret Bank',
  'Nib Bank',
  'Oromia Bank',
  'Amhara Bank',
  'Berhan Bank',
  'Bunna Bank',
  'Enat Bank',
];

export const ORDER_STATUS = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const PAY_STATUS = {
  cod: 'Pay on delivery',
  pending_review: 'Payment under review',
  accepted: 'Payment accepted',
  rejected: 'Payment rejected',
  collected: 'Cash collected',
};

export const PAY_METHOD = {
  cod: 'Cash on delivery',
  telebirr: 'Telebirr',
  cbe: 'CBE',
  bank: 'Bank transfer',
};
