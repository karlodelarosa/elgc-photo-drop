import type { Photo } from "../../types";

export interface ContributorGroup {
  key: string;
  name: string;
  photos: Photo[];
}

const ANONYMOUS_KEY = "__anonymous__";

/**
 * Groups photos (already newest-first) by contributor name, case-insensitively.
 * Named groups are ordered by their most recent photo; the anonymous bucket
 * (people who left the name field blank) always sorts last, as one group.
 */
export function groupByContributor(photos: Photo[]): ContributorGroup[] {
  const groups = new Map<string, ContributorGroup>();

  for (const photo of photos) {
    const trimmed = photo.contributorName?.trim();
    const key = trimmed ? trimmed.toLowerCase() : ANONYMOUS_KEY;
    let group = groups.get(key);
    if (!group) {
      group = { key, name: trimmed || "Anonymous", photos: [] };
      groups.set(key, group);
    }
    group.photos.push(photo);
  }

  const anonymous = groups.get(ANONYMOUS_KEY);
  const named = [...groups.values()].filter((g) => g.key !== ANONYMOUS_KEY);
  named.sort((a, b) => new Date(b.photos[0].createdAt).getTime() - new Date(a.photos[0].createdAt).getTime());

  return anonymous ? [...named, anonymous] : named;
}
