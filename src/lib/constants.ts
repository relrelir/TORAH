// Category names used throughout the application
export const CATEGORY_NAMES = {
  MIKRA: 'מקרא',
  MIDRASH: 'מדרש ואגדה',
  HALAKHA: 'הלכות הריף כפשוטן'
} as const;

// Category slugs for routing
export const CATEGORY_SLUGS = {
  MIKRA: 'mikra',
  MIDRASH: 'midrash',
  HALAKHA: 'halakha'
} as const;

// Mapping between category names and slugs
export const CATEGORY_MAPPING = {
  [CATEGORY_NAMES.MIKRA]: CATEGORY_SLUGS.MIKRA,
  [CATEGORY_NAMES.MIDRASH]: CATEGORY_SLUGS.MIDRASH,
  [CATEGORY_NAMES.HALAKHA]: CATEGORY_SLUGS.HALAKHA
} as const;

export type CategoryName = typeof CATEGORY_NAMES[keyof typeof CATEGORY_NAMES];
export type CategorySlug = typeof CATEGORY_SLUGS[keyof typeof CATEGORY_SLUGS];