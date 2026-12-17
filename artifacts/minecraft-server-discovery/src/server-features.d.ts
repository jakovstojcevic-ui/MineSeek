import type { ServerRecord } from './servers';

export function getVersionOptions(edition: 'Java' | 'Bedrock'): string[];
export function normalizeDiscordInviteUrl(raw: string | null | undefined): string | null;
export function getLiveStatusCacheKey(server: Pick<ServerRecord, 'id' | 'address' | 'port' | 'edition'>): string;
export function matchesDirectoryFilters(server: ServerRecord, filters: {
  query: string; mode: string; version: string; edition: string; region: string;
}): boolean;
