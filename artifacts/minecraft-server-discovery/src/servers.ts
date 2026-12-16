export type ServerStatus = {
  state: 'unknown' | 'checking' | 'online' | 'offline' | 'unavailable';
  online: number;
  max: number;
  version: string | null;
};

export type ServerRecord = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  banner: string;
  ip: string;
  address: string;
  port: number;
  edition: 'Java' | 'Bedrock';
  version: string;
  modes: string[];
  online: number;
  capacity: number;
  status: ServerStatus['state'];
  votes: number;
  discord: string;
  region: string;
  featured: boolean;
};
