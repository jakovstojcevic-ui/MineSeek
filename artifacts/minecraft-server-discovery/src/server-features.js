export const getVersionOptions = (edition) => edition === 'Java'
  ? ['26.3', '26.2', '26.1', '1.21.11', '1.21.10', '1.21.4']
  : ['1.21.4', '1.21.1', '1.20.80', '1.20.70', '1.20.6'];

export const normalizeDiscordInviteUrl = (raw) => {
  const value = String(raw ?? '').trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (url.port && url.port !== '443') return null;
    const isDiscordGg = url.hostname === 'discord.gg' && /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    const isDiscordCom = url.hostname === 'discord.com' && /^\/invite\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    return isDiscordGg || isDiscordCom ? `${url.origin}${url.pathname}` : null;
  } catch {
    return null;
  }
};

export const getLiveStatusCacheKey = ({ id, address, port, edition }) =>
  JSON.stringify([id, String(address).toLowerCase(), port, edition]);

export const matchesDirectoryFilters = (server, filters) => {
  const query = String(filters.query ?? '').trim().toLowerCase();
  const searchable = [
    server.name, server.tagline, server.description, server.ip,
    server.address, server.region, server.edition,
    ...(Array.isArray(server.modes) ? server.modes : []),
  ].filter(Boolean).join(' ').toLowerCase();
  return (!query || searchable.includes(query))
    && (filters.mode === 'All modes' || server.modes.includes(filters.mode))
    && (filters.version === 'All versions' || server.version === filters.version)
    && (filters.edition === 'All editions' || server.edition === filters.edition)
    && (filters.region === 'All regions' || server.region === filters.region);
};
