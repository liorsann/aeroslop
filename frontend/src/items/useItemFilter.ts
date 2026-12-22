import { useMemo, useState } from 'react';
import type { Item, Label } from '../api/types';
import { useCatalog } from '../catalogContext';

export interface ItemFilter {
  search: string;
  setSearch: (search: string) => void;
  labelIds: number[];
  setLabelIds: (labelIds: number[]) => void;
  /** Labels worth offering: those that would still leave something in the list. */
  labels: Label[];
  matches: Item[];
}

/** Searches items by name and narrows them down to those that have all the chosen labels. */
export function useItemFilter(items: Item[]): ItemFilter {
  const { labels: allLabels } = useCatalog();
  const [search, setSearch] = useState('');
  const [labelIds, setLabelIds] = useState<number[]>([]);

  const matches = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return items
      .filter(
        (item) =>
          words.every((word) => item.name.toLowerCase().includes(word)) &&
          labelIds.every((id) => item.labelIds.includes(id)),
      )
      .toSorted((a, b) =>
        a.name.localeCompare(b.name, 'en', { numeric: true }),
      );
  }, [items, search, labelIds]);

  const labels = useMemo(() => {
    const present = new Set(matches.flatMap((item) => item.labelIds));
    return allLabels.filter(
      ({ id }) => present.has(id) || labelIds.includes(id),
    );
  }, [allLabels, matches, labelIds]);

  return { search, setSearch, labelIds, setLabelIds, labels, matches };
}
