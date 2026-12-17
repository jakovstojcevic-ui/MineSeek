import test from 'node:test';
import assert from 'node:assert/strict';
import { getVersionOptions, normalizeDiscordInviteUrl, getLiveStatusCacheKey, matchesDirectoryFilters } from './server-features.js';

test('Java and Bedrock selectors both return selectable version options', () => {
  assert.deepEqual(getVersionOptions('Java'), ['26.3', '26.2', '26.1', '1.21.11', '1.21.10', '1.21.4']);
  assert.deepEqual(getVersionOptions('Bedrock'), ['1.21.4', '1.21.1', '1.20.80', '1.20.70', '1.20.6']);
});

test('Discord invite validation accepts only HTTPS invite links on official hosts', () => {
  assert.equal(normalizeDiscordInviteUrl('https://discord.gg/example-code'), 'https://discord.gg/example-code');
  assert.equal(normalizeDiscordInviteUrl('https://discord.com/invite/example-code'), 'https://discord.com/invite/example-code');
  assert.equal(normalizeDiscordInviteUrl(''), null);
  assert.equal(normalizeDiscordInviteUrl('http://discord.gg/example-code'), null);
  assert.equal(normalizeDiscordInviteUrl('https://discord.com/invite/'), null);
  assert.equal(normalizeDiscordInviteUrl('https://discord.gg.evil.example/example-code'), null);
  assert.equal(normalizeDiscordInviteUrl('https://user:pass@discord.gg/example-code'), null);
  assert.equal(normalizeDiscordInviteUrl('https://discord.gg:444/example-code'), null);
});

test('live status cache key changes when endpoint details change', () => {
  const base = { id: 'server-1', address: 'play.example.net', port: 25565, edition: 'Java' };
  assert.equal(getLiveStatusCacheKey(base), getLiveStatusCacheKey({ ...base, address: 'PLAY.EXAMPLE.NET' }));
  assert.notEqual(getLiveStatusCacheKey(base), getLiveStatusCacheKey({ ...base, address: 'new.example.net' }));
  assert.notEqual(getLiveStatusCacheKey(base), getLiveStatusCacheKey({ ...base, port: 25570 }));
  assert.notEqual(getLiveStatusCacheKey(base), getLiveStatusCacheKey({ ...base, edition: 'Bedrock' }));
});

test('directory filters include region and edition as well as existing filters', () => {
  const server = { name:'Forest Realm', tagline:'A survival world', description:'Explore a large forest.', ip:'play.forest.example', address:'play.forest.example', modes:['Survival','Economy'], version:'1.21.4', edition:'Java', region:'Europe' };
  const all = { query:'', mode:'All modes', version:'All versions', edition:'All editions', region:'All regions' };
  assert.equal(matchesDirectoryFilters(server, all), true);
  assert.equal(matchesDirectoryFilters(server, { ...all, region:'Europe' }), true);
  assert.equal(matchesDirectoryFilters(server, { ...all, region:'Asia' }), false);
  assert.equal(matchesDirectoryFilters(server, { ...all, edition:'Bedrock' }), false);
  assert.equal(matchesDirectoryFilters(server, { ...all, mode:'Economy' }), true);
  assert.equal(matchesDirectoryFilters(server, { ...all, query:'forest realm' }), true);
});
