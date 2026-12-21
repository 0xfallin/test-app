'use client';

import { useEffect, useState } from 'react';
import { useApi, ErrorBox } from '../../components/ui.js';
import EmotradexLoader from '../../components/EmotradexLoader.js';
import HomeMobile from '../../components/mobile/HomeMobile.js';

export default function HomePage() {
  const { data, loading, error, reload } = useApi('/api/home');
  const [tour, setTour] = useState(false);
  const [announceHidden, setAnnounceHidden] = useState(false);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('welcome') === '1' && localStorage.getItem('bota-tour-done') !== '1') setTour(true);
      if (sessionStorage.getItem('etx-announce-off') === '1') setAnnounceHidden(true);
    } catch {}
  }, []);

  if (loading && !data) return <EmotradexLoader />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  function dismissTour() {
    setTour(false);
    try {
      localStorage.setItem('bota-tour-done', '1');
      const url = new URL(window.location.href);
      url.searchParams.delete('welcome');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
    } catch {}
  }

  function dismissAnnounce() {
    setAnnounceHidden(true);
    try { sessionStorage.setItem('etx-announce-off', '1'); } catch {}
  }

  return (
    <HomeMobile
      data={data}
      tour={tour}
      dismissTour={dismissTour}
      announceHidden={announceHidden}
      dismissAnnounce={dismissAnnounce}
    />
  );
}
