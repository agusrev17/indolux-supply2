import { neonAdapter } from './neonAdapter.js';

/**
 * Storage Adapter Factory.
 * Memungkinkan pergantian penyedia database (mis. Neon PostgreSQL, Turso, atau lainnya)
 * tanpa mengubah logika bisnis aplikasi.
 */
export function getDbAdapter() {
  const provider = (process.env.DB_PROVIDER || 'neon').toLowerCase();
  switch (provider) {
    case 'neon':
    default:
      return neonAdapter;
  }
}
