import type { Category, CategoryId } from '../types/catalog';

export const CATEGORIES: Category[] = [
  {
    id: 'allen-keys-sets',
    name: 'Allen Keys & Sets',
    shortName: 'Allen Keys',
    description: 'Metric, long-arm, imperial, ball-head, and Torx hex key series.',
  },
  {
    id: 'cutting-tools',
    name: 'Cutting Tools',
    shortName: 'Cutting',
    description: 'Bolt cutters and standard or long-handle cable cutters.',
  },
  {
    id: 'bending-tools',
    name: 'Bending Tools',
    shortName: 'Bending',
    description: 'Bar bending keys, bar bending plates, and conduit bending springs.',
  },
  {
    id: 'punches-hand-tools',
    name: 'Punches & Hand Tools',
    shortName: 'Punches & Wrenches',
    description: 'Individual center punches, punch sets, and adjustable spanners.',
  },
  {
    id: 'clamps-vices-workshop',
    name: 'Clamps, Vices & Workshop',
    shortName: 'Clamps & Workshop',
    description: 'American-style G-clamps, bench vices, and rotary drum pumps.',
  },
];

export const CATEGORY_MAP: Record<CategoryId, Category> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<CategoryId, Category>,
);
