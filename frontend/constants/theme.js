// Exact 14-color Kalaghar Design System palette
export const C = {
  primary: '#B5482A', // Terracotta
  primaryDeep: '#842509', // Terracotta Deep
  primaryTint: '#FFEDE9', // Terracotta Tint
  primaryDisabled: '#E3B3A5',
  bg: '#FBF6EE', // Cream
  ink: '#2B2118', // Ink
  muted: '#7A6A5B', // Muted Brown
  sage: '#5F7F66', // Sage Green
  sageDeep: '#1B3622', // Sage Deep
  sageTint: '#D6FAD8', // Sage Tint
  gold: '#C8963E', // Gold
  goldTint: '#FFEEDA', // Gold Tint
  line: '#EADFCE', // Line
  error: '#BA1A1A', // Error
  card: '#FFFFFF', // Surface
};

export const FONT = {
  displayBold: 'Fraunces_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const CATEGORIES = [
  'Pottery',
  'Textiles',
  'Woodcraft',
  'Jewellery',
  'Home Decor',
];

export const ART_META = {
  Pottery: { emoji: '🏺', bg: '#F3E4DA' },
  Textiles: { emoji: '🧵', bg: '#EDE2EA' },
  Woodcraft: { emoji: '🪵', bg: '#EFE4D4' },
  Jewellery: { emoji: '💍', bg: '#F6ECD4' },
  'Home Decor': { emoji: '🪴', bg: '#E3ECE3' },
};

export const STATUS_META = {
  Placed: { bg: '#FBF6EE', border: '#EADFCE', fg: '#2B2118' },
  Shipped: { bg: '#FFEEDA', border: '#F5DFBF', fg: '#8B5A12' },
  Delivered: { bg: '#D6FAD8', border: '#BDECC0', fg: '#1B3622' },
};

export const PAYMENTS = [
  { key: 'COD', label: 'Cash on delivery' },
  { key: 'UPI', label: 'UPI' },
  { key: 'Card', label: 'Card' },
];
