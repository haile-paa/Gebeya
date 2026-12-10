// web/lib/presets.js
// Metadata for the premade 3D models. The geometry lives in components/models3d.js (loaded only when a 3D view opens).
import { GLB_MODELS } from '@/lib/glbModels';

const GOLD = [
  { name: 'gold', hex: '#D4AF37' },
  { name: 'silver', hex: '#CFCFD2' },
  { name: 'rose gold', hex: '#C98A7A' },
];

const PARAMETRIC = {
  phone: {
    label: 'Smartphone (Pro style)',
    finishes: [
      { name: 'cosmic orange', hex: '#D9622B' },
      { name: 'deep blue', hex: '#2B3A55' },
      { name: 'silver', hex: '#D8D9DB' },
      { name: 'black', hex: '#1B1B1D' },
    ],
  },
  headphones: {
    label: 'Headphones',
    finishes: [
      { name: 'black', hex: '#1B1B1D' },
      { name: 'cream', hex: '#EADFC8' },
      { name: 'orange', hex: '#C2500F' },
    ],
  },
  ring: { label: 'Ring with stone', finishes: GOLD },
  necklace: { label: 'Necklace with pendant', finishes: GOLD },
  bangle: { label: 'Bangle', finishes: GOLD },
  watch: {
    label: 'Watch',
    finishes: [
      { name: 'steel', hex: '#C9CCD1' },
      { name: 'gold', hex: '#D4AF37' },
      { name: 'black', hex: '#202022' },
    ],
  },
  sneaker: {
    label: 'Sneaker',
    finishes: [
      { name: 'white', hex: '#F4F1EA' },
      { name: 'black', hex: '#1B1B1D' },
      { name: 'orange', hex: '#C2500F' },
      { name: 'cream', hex: '#E3D5B8' },
    ],
  },
  tshirt: {
    label: 'T-shirt',
    finishes: [
      { name: 'black', hex: '#1B1B1D' },
      { name: 'white', hex: '#F4F1EA' },
      { name: 'cream', hex: '#E3D5B8' },
      { name: 'orange', hex: '#C2500F' },
    ],
  },
  handbag: {
    label: 'Handbag',
    finishes: [
      { name: 'brown', hex: '#6B4A32' },
      { name: 'black', hex: '#1B1B1D' },
      { name: 'cream', hex: '#E3D5B8' },
      { name: 'orange', hex: '#C2500F' },
    ],
  },
  hair: {
    label: 'Hair bundle',
    finishes: [
      { name: 'natural black', hex: '#15110E' },
      { name: 'dark brown', hex: '#3B2418' },
      { name: 'burgundy', hex: '#5A1A22' },
      { name: 'honey blonde', hex: '#B98A4E' },
    ],
  },
  box: {
    label: 'Gift box (generic product)',
    finishes: [
      { name: 'cream', hex: '#E3D5B8' },
      { name: 'orange', hex: '#C2500F' },
      { name: 'black', hex: '#1B1B1D' },
    ],
  },
};

const GLB = Object.fromEntries(Object.entries(GLB_MODELS).map(([id, m]) => [id, { label: m.label, finishes: m.finishes || [] }]));

export const PRESETS = { ...GLB, ...PARAMETRIC };
