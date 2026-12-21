import type { PatternStyle } from '../engine/types';

export const regions = ['Kutch', 'Saurashtra', 'North Gujarat', 'Central Gujarat', 'South Gujarat'] as const;
export const techniques = ['Weaving', 'Dyeing & printing', 'Needlework & beadwork', 'Painting & relief', 'Woodwork'] as const;

interface CraftEntry {
  id: string;
  name: string;
  regions: (typeof regions)[number][];
  technique: (typeof techniques)[number];
  load: () => Promise<PatternStyle>;
}

export const craftCollection: CraftEntry[] = [
  { id: 'bandhani', name: 'Bandhani', ...{ regions: ['Saurashtra', 'Kutch'], technique: 'Dyeing & printing' }, load: () => import('../engine/styles/bandhani').then((module) => module.bandhaniStyle) },
  { id: 'patola', name: 'Patola', ...{ regions: ['North Gujarat'], technique: 'Weaving' }, load: () => import('../engine/styles/patola').then((module) => module.patolaStyle) },
  { id: 'ajrakh', name: 'Ajrakh', ...{ regions: ['Kutch'], technique: 'Dyeing & printing' }, load: () => import('../engine/styles/ajrakh').then((module) => module.ajrakhStyle) },
  { id: 'bhujodi', name: 'Bhujodi', ...{ regions: ['Kutch'], technique: 'Weaving' }, load: () => import('../engine/styles/bhujodi').then((module) => module.bhujodiStyle) },
  { id: 'moti', name: 'Moti Bharat', ...{ regions: ['Central Gujarat', 'Saurashtra'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/moti').then((module) => module.motiStyle) },
  { id: 'katab', name: 'Katab', ...{ regions: ['Saurashtra', 'Kutch'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/katab').then((module) => module.katabStyle) },
  { id: 'zardozi', name: 'Zardozi', ...{ regions: ['South Gujarat', 'Central Gujarat'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/zardozi').then((module) => module.zardoziStyle) },
  { id: 'warli', name: 'Warli', ...{ regions: ['South Gujarat'], technique: 'Painting & relief' }, load: () => import('../engine/styles/warli').then((module) => module.warliStyle) },
  { id: 'sankheda', name: 'Sankheda', ...{ regions: ['Central Gujarat'], technique: 'Woodwork' }, load: () => import('../engine/styles/sankheda').then((module) => module.sankhedaStyle) },
  { id: 'sadeli', name: 'Sadeli', ...{ regions: ['South Gujarat'], technique: 'Woodwork' }, load: () => import('../engine/styles/sadeli').then((module) => module.sadeliStyle) },
  { id: 'sodagari', name: 'Sodagari', ...{ regions: ['Central Gujarat'], technique: 'Dyeing & printing' }, load: () => import('../engine/styles/sodagari').then((module) => module.sodagariStyle) },
  { id: 'sujani', name: 'Sujani', ...{ regions: ['South Gujarat'], technique: 'Weaving' }, load: () => import('../engine/styles/sujani').then((module) => module.sujaniStyle) },
  { id: 'lippan', name: 'Lippan', ...{ regions: ['Kutch'], technique: 'Painting & relief' }, load: () => import('../engine/styles/lippan').then((module) => module.lippanStyle) },
  { id: 'tangaliya', name: 'Tangaliya', ...{ regions: ['Saurashtra'], technique: 'Weaving' }, load: () => import('../engine/styles/tangaliya').then((module) => module.tangaliyaStyle) },
  { id: 'rabari', name: 'Rabari', ...{ regions: ['Kutch', 'Saurashtra'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/rabari').then((module) => module.rabariStyle) },
  { id: 'kathi', name: 'Kathi', ...{ regions: ['Saurashtra'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/kathi').then((module) => module.kathiStyle) },
  { id: 'mashru', name: 'Mashru', ...{ regions: ['North Gujarat', 'Central Gujarat'], technique: 'Weaving' }, load: () => import('../engine/styles/mashru').then((module) => module.mashruStyle) },
  { id: 'rogan', name: 'Rogan Art', ...{ regions: ['Kutch'], technique: 'Painting & relief' }, load: () => import('../engine/styles/rogan').then((module) => module.roganStyle) },
  { id: 'pachedi', name: 'Mata ni Pachedi', ...{ regions: ['Central Gujarat'], technique: 'Painting & relief' }, load: () => import('../engine/styles/pachedi').then((module) => module.pachediStyle) },
  { id: 'soof', name: 'Soof', ...{ regions: ['Kutch'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/soof').then((module) => module.soofStyle) },
  { id: 'zari', name: 'Zari Kinkhab', ...{ regions: ['South Gujarat'], technique: 'Weaving' }, load: () => import('../engine/styles/zari').then((module) => module.zariStyle) },
  { id: 'jat', name: 'Jat Yoke', ...{ regions: ['Kutch'], technique: 'Needlework & beadwork' }, load: () => import('../engine/styles/jat').then((module) => module.jatStyle) },
  { id: 'khadi', name: 'Khadi Loom', ...{ regions: ['Central Gujarat', 'Saurashtra'], technique: 'Weaving' }, load: () => import('../engine/styles/khadi').then((module) => module.khadiStyle) },
  { id: 'batik', name: 'Batik', ...{ regions: ['Kutch'], technique: 'Dyeing & printing' }, load: () => import('../engine/styles/batik').then((module) => module.batikStyle) },
];

const styleLoads = new Map<string, Promise<PatternStyle>>();
const loadedStyles = new Map<string, PatternStyle>();

export function getLoadedCraft(id: string) {
  return loadedStyles.get(id);
}

export function loadCraft(id: string) {
  const entry = craftCollection.find((craft) => craft.id === id) ?? craftCollection[0];
  let pending = styleLoads.get(entry.id);
  if (!pending) {
    pending = entry.load().then((style) => {
      loadedStyles.set(entry.id, style);
      return style;
    }).catch((error) => {
      styleLoads.delete(entry.id);
      throw error;
    });
    styleLoads.set(entry.id, pending);
  }
  return pending;
}
