import { createContext, useContext } from 'react';
import type { AdminSource } from './source';

interface AdminContextValue {
  source: AdminSource;
  /** Shows the login page, for when the login has ended. */
  showLogin: () => void;
}

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin needs an AdminContext around it');
  return value;
}
