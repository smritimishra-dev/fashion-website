export const DEPARTMENTS = ['couture', 'jewellery', 'accessories'] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const DEPARTMENT_NAMES: Readonly<Record<Department, string>> = {
  couture: 'Couture',
  jewellery: 'Jewellery',
  accessories: 'Accessories',
};

/** Null when the text is not a department. */
export function readDepartment(text: unknown): Department | null {
  return DEPARTMENTS.find((department) => department === text) ?? null;
}
