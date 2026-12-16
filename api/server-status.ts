type StatusRequest = {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
};
type StatusResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): StatusResponse;
  json(body: unknown): StatusResponse;
};

function queryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isPublicHost(host: string) {
  const value = host.toLowerCase();
  if (!value || value.length > 253 || value === 'localhost' || value.endsWith('.local') || value.endsWith('.internal') || value.endsWith('.example')) return false;
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) {
    const octets = value.split('.').map(Number);
    return octets.every(n => n >= 0 && n <= 255) && octets[0] !== 0 && octets[0] !== 10 &&
      octets[0] !== 127 && octets[0] < 224 && !(octets[0] === 169 && octets[1] === 254) &&
      !(octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) &&
      !(octets[0] === 192 && octets[1] === 168);
  }
  const labels = value.split('.');
  return labels.length >= 2 && labels.every(label => label.length > 0 && label.length <= 63 &&
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)) && /^[a-z]{2,63}$/.test(labels[labels.length - 1]);
}

export default async function handler(req: StatusRequest, res: StatusResponse) {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const address = queryValue(req.query?.address)?.trim().toLowerCase() ?? '';
  const edition = queryValue(req.query?.edition) === 'Bedrock' ? 'Bedrock' : 'Java';
  const fallbackPort = edition === 'Bedrock' ? 19132 : 25565;
  const rawPort = queryValue(req.query?.port);
  const port = rawPort ? Number(rawPort) : fallbackPort;

  if (!isPublicHost(address) || !Number.isInteger(port) || port < 1 || port > 65535) {
    return res.status(400).json({ error: 'A valid public server address and port are required.' });
  }

  const hostAndPort = port === fallbackPort ? address : `${address}:${port}`;
  const route = edition === 'Bedrock' ? 'bedrock' : 'java';
  const url = `https://api.mcstatus.io/v2/status/${route}/${encodeURIComponent(hostAndPort)}?query=false&timeout=5`;
  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!upstream.ok) return res.status(502).json({ error: 'The status provider could not check this server.' });
    const data = await upstream.json() as {
      online?: boolean;
      players?: { online?: number; max?: number };
      version?: { name_clean?: string };
    };
    return res.status(200).json({
      online: data.online === true,
      players: Math.max(0, Number(data.players?.online) || 0),
      max: Math.max(0, Number(data.players?.max) || 0),
      version: data.version?.name_clean ?? null,
    });
  } catch {
    return res.status(503).json({ error: 'Live status is temporarily unavailable.' });
  }
}
