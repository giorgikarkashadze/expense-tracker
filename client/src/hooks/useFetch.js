import { useCallback, useEffect, useState } from 'react';
import { parseApiError } from '../api/client.js';

/**
 * Small data-loading hook.
 * const { data, loading, error, reload } = useFetch(() => expenseApi.list(filters), [filters]);
 */
export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(fetcher, deps);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return load()
      .then(setData)
      .catch((e) => setError(parseApiError(e).message))
      .finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, loading, error, reload, setData };
}
