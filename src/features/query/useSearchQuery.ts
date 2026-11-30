import React from 'react';
import { useCommitEffect } from '../../shared/hooks/useCommitEffect';
import type { QueryState } from './query.types';

export function useSearchQuery<Source>(
  modalOpen: boolean,
  dataSource: Source | undefined,
  query: QueryState,
  updateQuery: (updates: Partial<QueryState>) => void,
  advanceAttempt: () => void
) {
  const [searchDraft, setSearchDraft] = React.useState<string>();
  const [searchContext, setSearchContext] = React.useState({ modalOpen, dataSource });
  if (searchContext.modalOpen !== modalOpen || searchContext.dataSource !== dataSource) {
    setSearchContext({ modalOpen, dataSource });
    setSearchDraft(undefined);
    advanceAttempt();
  }
  const effectiveSearch = query.search ?? '';
  const searchValue = searchDraft ?? effectiveSearch;

  useCommitEffect(() => {
    if (!modalOpen || !dataSource || searchDraft === undefined) return;
    const timer = setTimeout(() => {
      updateQuery({ search: searchDraft });
      setSearchDraft(undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [modalOpen, dataSource, searchDraft, updateQuery]);

  const handleSearchChange = (search: string) => {
    if (dataSource) setSearchDraft(search === effectiveSearch ? undefined : search);
    else updateQuery({ search });
  };

  return { effectiveSearch, searchValue, handleSearchChange };
}
