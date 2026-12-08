import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const FALLBACK_SETTINGS = {
  brandName: 'IndoLux Supply',
  businessName: 'Indolux Elektrik Ngawi',
  address: 'Jl. Basuki Rahmat No.128, Besaran, Karangasri, Kec. Ngawi, Kabupaten Ngawi, Jawa Timur 63218.',
  email: 'Indoluxsupply@gmail.com',
  whatsapp: '08169651164',
  tagline: 'Distributor Perlengkapan Listrik Profesional & Original',
  description:
    'IndoLux Supply (Indolux Elektrik Ngawi) melayani kebutuhan perlengkapan listrik rumah tangga, kontraktor, proyek bangunan, dan grosir dengan produk berstandar SNI.',
  operationalHours: 'Senin - Sabtu, 08:00 - 17:00 WIB'
};

const SettingsContext = createContext(FALLBACK_SETTINGS);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);

  useEffect(() => {
    let active = true;
    api
      .getSettings()
      .then((res) => {
        if (active && res.settings) {
          setSettings((prev) => ({ ...prev, ...res.settings }));
        }
      })
      .catch(() => {
        // Keep fallback settings if DB not yet initialized
      });
    return () => {
      active = false;
    };
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
