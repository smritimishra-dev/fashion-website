export const DEPARTMENTS = ['couture', 'jewellery', 'accessories'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const DEPARTMENT_NAMES: Readonly<Record<Department, string>> = {
  couture: 'Couture',
  jewellery: 'Jewellery',
  accessories: 'Accessories',
};
