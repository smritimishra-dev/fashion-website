import { connectAppointments } from './appointments';

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const publishableKey: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** Null when no database is connected. Then a request can only be saved in the browser. */
export const appointmentDesk = url && publishableKey ? connectAppointments(url, publishableKey) : null;
