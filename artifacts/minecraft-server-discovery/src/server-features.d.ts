export function parseStoredIds(raw: string | null, limit?: number): string[];
export function toggleCompareId(ids: string[], id: string, max?: number): string[];
export function recordRecentId(ids: string[], id: string, max?: number): string[];
export function formatServerAddress(address: string, port?: number): string;
export function buildServerProfileUrl(origin: string, slug: string): string;
export function buildBedrockJoinUrl(address: string, port?: number): string;
