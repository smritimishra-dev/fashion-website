import { AdminApp } from './AdminApp';
import { loadSource } from './loadSource';
import { NotConnectedPage } from './NotConnectedPage';

/** The router calls this once, when the first admin page is opened. */
export async function loadAdminRoute() {
  const source = await loadSource();
  return { element: source ? <AdminApp source={source} /> : <NotConnectedPage /> };
}
