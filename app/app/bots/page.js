'use client';

import { useApi, ErrorBox } from '../../../components/ui.js';
import BotsSkeleton from '../../../components/BotsSkeleton.js';
import BotsMobile from '../../../components/mobile/BotsMobile.js';

export default function BotsPage() {
  const { data, loading, error, reload } = useApi('/api/bots');

  if (loading && !data) return <BotsSkeleton />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;

  return <BotsMobile data={data} activeCount={Number(data?.active_count || 0)} />;
}
