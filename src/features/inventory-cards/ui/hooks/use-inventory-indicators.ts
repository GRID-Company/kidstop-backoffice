import { useCallback, useEffect, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { IndicatorsInventoryItemsDocument } from '@/lib/api/generated/inventory.generated';

const STALE_THRESHOLD_MS = 15 * 60 * 1000;

export function useInventoryIndicators(tcg: string) {
  const { data, loading, refetch } = useQuery(
    IndicatorsInventoryItemsDocument,
    {
      variables: { tcg, forceRefresh: false },
      fetchPolicy: 'network-only',
    }
  );

  const refresh = useCallback(() => {
    void refetch({ tcg, forceRefresh: true });
  }, [refetch, tcg]);

  const autoRefreshed = useRef(false);
  useEffect(() => {
    autoRefreshed.current = false;
  }, [tcg]);

  useEffect(() => {
    if (autoRefreshed.current || loading) return;
    const lastRefresh = data?.indicatorsInventoryItems?.lastRefresh;
    if (!lastRefresh) return;
    if (
      Date.now() - new Date(String(lastRefresh)).getTime() >
      STALE_THRESHOLD_MS
    ) {
      autoRefreshed.current = true;
      refresh();
    }
  }, [data, loading, refresh]);

  return {
    totalStock: data?.indicatorsInventoryItems?.totalStock ?? 0,
    lastSellDate: data?.indicatorsInventoryItems?.lastSellDate
      ? String(data.indicatorsInventoryItems.lastSellDate)
      : null,
    avgDaysInInventory:
      data?.indicatorsInventoryItems?.avgDaysInInventory ?? null,
    lastRefresh: data?.indicatorsInventoryItems?.lastRefresh
      ? String(data.indicatorsInventoryItems.lastRefresh)
      : null,
    loading,
    refresh,
  };
}
