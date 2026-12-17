export type ServerEdition = 'java' | 'bedrock' | 'both';

export type ServerRecord = {
  id: string; slug: string; name: string; tagline: string; description: string; banner: string;
  ip: string; edition?: ServerEdition; version: string; modes: string[]; online: number; capacity: number; votes: number;
  discord: string; region: string; featured: boolean; port?: number; bedrockPort?: number;
};
