export type MoodKey = 'energy' | 'cozy' | 'luxury' | 'breakfast';

export type CategoryIconKey =
  | 'coffee'
  | 'milk'
  | 'tea'
  | 'breakfast'
  | 'cold'
  | 'cake';

export interface MenuCategory {
  id: string;
  titleFa: string;
  subFa: string;
  iconKey: CategoryIconKey | string;
  sortOrder?: number;
}

export interface MenuItem {
  id: string;
  category: string;
  nameFa: string;
  subFa: string;
  price: number;
  badge: string;
  featured: boolean;
  available: boolean;
  isFood: boolean;
  img: string;
  desc: string;
  intensity: number;
  sweetness: number;
  caffeine: number;
  notes: string[];
  pairing: string;
  moods: MoodKey[];
  sortOrder?: number;
}

export interface MenuData {
  categories: MenuCategory[];
  items: MenuItem[];
}
