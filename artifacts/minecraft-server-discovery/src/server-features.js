export const parseStoredIds = (raw, limit = 100) => {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id) => typeof id === 'string' && id.trim()))].slice(0, limit);
  } catch {
    return [];
  }
};

export const toggleCompareId = (ids, id, max = 3) => {
  if (!id) return ids;
  if (ids.includes(id)) return ids.filter((entry) => entry !== id);
  if (ids.length >= max) return ids;
  return [...ids, id];
};

export const recordRecentId = (ids, id, max = 6) => {
  if (!id) return ids;
  return [id, ...ids.filter((entry) => entry !== id)].slice(0, max);
};

export const formatServerAddress = (address, port = 25565) => {
  const clean = String(address || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (!clean) return '';
  if (/^\[[^\]]+\](?::\d+)?$/.test(clean) || /:\d+$/.test(clean)) return clean;
  const parsedPort = Number(port);
  return Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 && parsedPort !== 25565
    ? `${clean}:${parsedPort}`
    : clean;
};

export const buildServerProfileUrl = (origin, slug) => {
  const base = String(origin || '').replace(/\/$/, '');
  return `${base}/servers/${encodeURIComponent(slug)}`;
};

export const buildBedrockJoinUrl = (address, port = 19132) => {
  const host = String(address || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const parsedPort = Number(port);
  if (!host || /[\\s/?#]/.test(host) || !Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) return '';
  const params = new URLSearchParams({ serverUrl: host, serverPort: String(parsedPort) });
  return `minecraft://connect?${params.toString()}`;
};
