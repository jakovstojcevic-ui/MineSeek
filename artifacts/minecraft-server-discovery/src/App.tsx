import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { ArrowRight, Check, ChevronRight, Clock3, Copy, ExternalLink, GitCompareArrows, Heart, MapPin, Search, Share2, ShieldCheck, Users, Vote, X } from 'lucide-react';
import { buildBedrockJoinUrl, buildServerProfileUrl, formatServerAddress, parseStoredIds, recordRecentId, toggleCompareId } from './server-features.js';
import type { ServerRecord } from './servers';

const STORAGE_KEY = 'lantern-server-submissions-v1';
const VOTES_KEY = 'lantern-server-votes-v1';
const SAVED_KEY = 'mineseek-saved-servers-v1';
const RECENT_KEY = 'mineseek-recent-servers-v1';
const COMPARE_KEY = 'mineseek-compare-servers-v1';
const getSubmitted = (): ServerRecord[] => { try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as ServerRecord[]).map(entry => ({ ...entry, banner: '' })); } catch { return []; } };
const getVotes = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}') as Record<string, number>; } catch { return {}; } };
const getSaved = (): string[] => { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]') as string[]; } catch { return []; } };
const getRecent = (): string[] => parseStoredIds(localStorage.getItem(RECENT_KEY), 6);
const getCompare = (): string[] => parseStoredIds(localStorage.getItem(COMPARE_KEY), 3);
const getServerAddress = (server:ServerRecord): string => formatServerAddress(server.ip,server.edition==='bedrock'?(server.bedrockPort??19132):(server.port??25565));

type PixelMaterial = 'grass' | 'diamond' | 'obsidian' | 'stone' | 'end-frame';
const PIXEL_FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'] as const;

function PixelBlock({ material, className = '' }: { material: PixelMaterial; className?: string }) {
  return <span className={`pixel-block pixel-block-${material} ${className}`} aria-hidden="true">
    {PIXEL_FACES.map(face => <i key={face} className={`pixel-face pixel-face-${face}`} />)}
  </span>;
}

function TorchIcon({ className = '' }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}blocks/torch.svg`} alt="" aria-hidden="true" className={`pixel-torch-sprite ${className}`} />;
}


function AppShell() {
  const [location] = useLocation();
  return <div className="min-h-[100dvh]">
    <header className="topbar sticky top-0 z-40">
      <div className="shell flex h-[72px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3 no-underline" data-testid="link-home">
          <span className="brand-mark"><TorchIcon className="brand-torch-image"/></span>
          <span><span className="block serif text-[20px] leading-none text-[#fff2ce]">MineSeek</span><span className="mono text-[9px] uppercase tracking-[.2em] text-[#b7c9bc]">MINECRAFT THE DIRECTORY</span></span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link href="/servers" className={`navlink nav-directory ${location.startsWith('/servers')?'active':''}`} data-testid="link-directory">Browse servers</Link>
          <Link href="/saved" className={`navlink hidden sm:block ${location==='/saved'?'active':''}`} data-testid="link-saved">Saved</Link>
          <Link href="/compare" className={`navlink hidden sm:block ${location==='/compare'?'active':''}`} data-testid="link-compare">Compare</Link>
          <Link href="/submit" className={`navlink hidden sm:block ${location==='/submit'?'active':''}`} data-testid="link-submit-nav">Submit a server</Link>
          <Link href="/submit" className={`btn-primary nav-submit ml-2 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline ${location==='/submit'?'current':''}`} data-testid="button-submit-nav">Submit a server <ArrowRight size={15}/></Link>
        </nav>
      </div>
    </header>
    <Switch>
      <Route path="/" component={HomePage}/>
      <Route path="/servers" component={DirectoryPage}/>
      <Route path="/saved" component={SavedPage}/>
      <Route path="/compare" component={ComparePage}/>
      <Route path="/servers/:slug" component={ProfilePage}/>
      <Route path="/submit" component={SubmitPage}/>
      <Route><NotFound/></Route>
    </Switch>
    <footer className="mt-20 border-t border-[#d9d6ca] bg-[#e9e7dc] py-8 text-sm text-[#65736a]">
      <div className="shell grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex items-center gap-2"><span className="brand-mark !h-7 !w-7 !rounded-lg"><TorchIcon className="brand-torch-image"/></span><span className="font-semibold text-[#343434]">MineSeek</span></div>
          <p className="mb-0 mt-2">A directory for finding Minecraft servers.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:justify-end">
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <Link href="/servers" className="footer-link" data-testid="link-footer-directory">Browse servers</Link>
            <Link href="/saved" className="footer-link" data-testid="link-footer-saved">Saved servers</Link>
            <Link href="/submit" className="footer-link" data-testid="link-footer-submit">Submit a server</Link>
          </nav>
          <span className="mono text-xs">MINESEEK</span>
        </div>
      </div>
    </footer>
  </div>;
}
function useServers() {
  const [custom, setCustom] = useState<ServerRecord[]>(getSubmitted);
  const [votes, setVotes] = useState<Record<string, number>>(getVotes);
  const [savedIds, setSavedIds] = useState<string[]>(getSaved);
  const [recentIds, setRecentIds] = useState<string[]>(getRecent);
  const [compareIds, setCompareIds] = useState<string[]>(getCompare);
  const servers = useMemo(() => custom.map(s => ({...s, votes:s.votes+(votes[s.id]||0)})),[custom,votes]);
  const vote = (id:string) => { const next={...votes,[id]:(votes[id]||0)+1}; setVotes(next); localStorage.setItem(VOTES_KEY,JSON.stringify(next)); };
  const toggleSaved = (id:string) => { const next=savedIds.includes(id)?savedIds.filter(savedId=>savedId!==id):[...savedIds,id]; setSavedIds(next); localStorage.setItem(SAVED_KEY,JSON.stringify(next)); };
  const toggleCompare = (id:string) => {
    const next=toggleCompareId(compareIds,id,3);
    if (!compareIds.includes(id) && !next.includes(id)) return false;
    setCompareIds(next); localStorage.setItem(COMPARE_KEY,JSON.stringify(next)); return true;
  };
  const clearCompare = () => { setCompareIds([]); localStorage.setItem(COMPARE_KEY,'[]'); };
  const recordView = (id:string) => { const next=recordRecentId(recentIds,id,6); setRecentIds(next); localStorage.setItem(RECENT_KEY,JSON.stringify(next)); };
  const submit = (entry:ServerRecord) => { const next=[entry,...getSubmitted()]; setCustom(next); localStorage.setItem(STORAGE_KEY,JSON.stringify(next)); };
  return {servers,vote,submit,savedIds,toggleSaved,recentIds,compareIds,toggleCompare,clearCompare,recordView};
}
function AppDataBridge({ children }: {children:(data:ReturnType<typeof useServers>)=>ReactNode}) {
  const data=useServers(); return <>{children(data)}</>;
}
function HomePage() {
  return <AppDataBridge>{({servers,vote,savedIds,toggleSaved,compareIds,toggleCompare,recentIds})=>{
    const recentServers=recentIds.map(id=>servers.find(server=>server.id===id)).filter((server):server is ServerRecord=>Boolean(server));
    return <main>
    <section className="hero">
      <div className="shell relative grid min-h-[470px] items-center py-16 md:grid-cols-[1fr_.85fr]">
        <div className="relative z-10 max-w-[590px] fade-in">
          <p className="hero-kicker mono mb-4 text-[11px] uppercase tracking-[.2em]">MINESEEK / SERVER DIRECTORY</p><h1 className="hero-title mb-5 text-[clamp(2.8rem,6vw,4.9rem)] leading-[.97] tracking-[-.045em]">Find your next Minecraft server.</h1>
          <p className="mb-8 max-w-[470px] text-[17px] leading-7 text-[#bdbdbd]">Search by game mode, version, and region. Compare listings before you join.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold no-underline" data-testid="button-explore-servers">Browse servers <ArrowRight size={17}/></Link>
            <Link href="/submit" className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 font-semibold text-white no-underline transition hover:bg-white/10" data-testid="link-featured">Submit a server <ChevronRight size={17}/></Link>
          </div>
        </div>
        <div className="hero-visual relative min-h-[380px] w-full md:min-h-[440px]" aria-label="Animated End portal and rotating Minecraft blocks">
          <div className="block-scene" aria-hidden="true">
            <div className="portal-frame" aria-hidden="true">{Array.from({length:12},(_,i)=><PixelBlock material="end-frame" className="portal-frame-piece" key={i}/>)}</div>
            <div className="portal-surface" aria-hidden="true"/>
            <PixelBlock material="grass" className="hero-cube hero-cube-grass"/>
            <PixelBlock material="diamond" className="hero-cube hero-cube-diamond"/>
            <PixelBlock material="obsidian" className="hero-cube hero-cube-obsidian"/>
            <PixelBlock material="stone" className="hero-cube hero-cube-stone"/>
            <TorchIcon className="hero-torch"/>
          </div>
        </div>
      </div>
    </section>
    <section id="featured" className="shell section-block">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#999]">SERVER DIRECTORY</p><h2 className="m-0 text-4xl text-white">Recently listed servers</h2></div><Link href="/servers" className="inline-flex items-center gap-2 text-sm font-bold text-[#4f4f4f] no-underline hover:underline" data-testid="link-all-worlds">Browse all servers <ArrowRight size={16}/></Link></div>
      {servers.length>0 ? <div className="server-grid editorial-grid grid gap-5 md:grid-cols-3">{servers.slice(0,3).map(server=><ServerCard key={server.id} server={server} onVote={vote} saved={savedIds.includes(server.id)} onToggleSaved={toggleSaved} compared={compareIds.includes(server.id)} onToggleCompare={toggleCompare}/>)}</div> : <div className="empty-world-panel"><div className="empty-world-blocks" aria-hidden="true"><PixelBlock material="grass" className="empty-cube empty-cube-grass"/><PixelBlock material="diamond" className="empty-cube empty-cube-diamond"/><PixelBlock material="obsidian" className="empty-cube empty-cube-obsidian"/></div><div><h3>No servers listed yet.</h3><p>There are no listings here yet. Add one to see how it appears in the directory. For now, submissions are saved only in this browser and are not visible to other visitors.</p><Link href="/submit" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Create a listing <ArrowRight size={15}/></Link></div></div>}
    </section>
    {recentServers.length>0&&<section className="shell section-block recent-section">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em]">YOUR HISTORY</p><h2 className="m-0 text-3xl text-white">Recently viewed</h2><p className="mt-2 text-sm">Pick up where you left off on this device.</p></div><span className="glass-pill mono"><Clock3 size={12}/> LAST 6 PROFILES</span></div>
      <div className="recent-server-row">{recentServers.map(server=><ServerCard key={server.id} server={server} onVote={vote} saved={savedIds.includes(server.id)} onToggleSaved={toggleSaved} compared={compareIds.includes(server.id)} onToggleCompare={toggleCompare}/>)}</div>
    </section>}
    <section className="shell section-block screenshot-gallery">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em]">IN-GAME WORLDS</p><h2 className="m-0 text-4xl">A look inside Minecraft.</h2><p className="mt-3 max-w-xl text-sm">Real gameplay screenshots, not generated mockups.</p></div><span className="glass-pill mono">WORLD GALLERY · 01—03</span></div>
      <div className="screenshot-grid">
        <figure className="screenshot-card screenshot-card-wide"><img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Minecraft_Beta_1.8.1_Gameplay_Screenshot.png" alt="Minecraft landscape with blocky hills, trees and water" loading="lazy"/><figcaption><span>Overworld · landscape</span><a href="https://commons.wikimedia.org/wiki/File:Minecraft_Beta_1.8.1_Gameplay_Screenshot.png" target="_blank" rel="noreferrer">Xbox México · CC BY 3.0</a></figcaption></figure>
        <figure className="screenshot-card"><img src="https://upload.wikimedia.org/wikipedia/commons/b/b3/Screenshot_of_a_player_mining_for_diamonds_in_Minecraft.png" alt="Minecraft player mining diamond ore underground" loading="lazy"/><figcaption><span>Underground · diamond ore</span><a href="https://commons.wikimedia.org/wiki/File:Screenshot_of_a_player_mining_for_diamonds_in_Minecraft.png" target="_blank" rel="noreferrer">Xbox México · CC BY 3.0</a></figcaption></figure>
        <figure className="screenshot-card"><img src="https://upload.wikimedia.org/wikipedia/commons/0/0f/Screenshot_from_the_Minecraft_End.png" alt="Minecraft End dimension landscape" loading="lazy"/><figcaption><span>The End · outer islands</span><a href="https://commons.wikimedia.org/wiki/File:Screenshot_from_the_Minecraft_End.png" target="_blank" rel="noreferrer">Xbox México · CC BY 3.0</a></figcaption></figure>
      </div>
      <p className="gallery-credit">Screenshots by Xbox México, sourced from Wikimedia Commons and used under <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">Creative Commons Attribution 3.0</a>.</p>
    </section>
    <section className="shell section-block">
      <div className="relative overflow-hidden rounded-2xl bg-[#383838] px-6 py-9 text-[#f4efdf] sm:px-10 sm:py-11">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#d3a457]/20"/><div className="absolute -right-3 -top-11 h-44 w-44 rounded-full border border-[#d3a457]/20"/>
        <div className="relative max-w-[650px]"><p className="mono mb-3 text-[11px] uppercase tracking-[.18em] text-[#e8bd6d]">RUN A MINECRAFT SERVER?</p><h2 className="serif mb-3 text-3xl sm:text-4xl">Put your server on the list.</h2><p className="mb-6 max-w-lg text-[#d1ddd3]">Give players the details they need to decide if your server is right for them. Creating a listing is free.</p><Link href="/submit" className="inline-flex items-center gap-2 rounded-lg bg-[#f0d28f] px-4 py-3 font-bold text-[#343434] no-underline hover:bg-[#f5dda4]" data-testid="button-list-server">Submit a server <ArrowRight size={16}/></Link></div>
      </div>
    </section>
  </main>}}</AppDataBridge>;
}
function ServerCard({server,onVote,saved,onToggleSaved,compared,onToggleCompare}:{server:ServerRecord;onVote:(id:string)=>void;saved:boolean;onToggleSaved:(id:string)=>void;compared:boolean;onToggleCompare:(id:string)=>boolean}) {
  const [copied,setCopied]=useState(false);
  const [shared,setShared]=useState(false);
  const copy=async()=>{ try{await navigator.clipboard.writeText(getServerAddress(server));setCopied(true);window.setTimeout(()=>setCopied(false),1600);}catch{setCopied(false);} };
  const share=async()=>{const url=buildServerProfileUrl(window.location.origin,server.slug);try{if(navigator.share){await navigator.share({title:server.name,text:server.tagline,url});}else{await navigator.clipboard.writeText(url);setShared(true);window.setTimeout(()=>setShared(false),1800);}}catch(error){if(error instanceof Error&&error.name!=='AbortError'){try{await navigator.clipboard.writeText(url);setShared(true);window.setTimeout(()=>setShared(false),1800);}catch{setShared(false);}}}};
  return <article className="server-card surface-card overflow-hidden rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5]" data-testid={`card-server-${server.id}`}>
    <div className="server-banner-wrap relative"><Link href={`/servers/${server.slug}`} className="server-banner-link relative block h-[170px] overflow-hidden no-underline" data-testid={`link-profile-${server.id}`}><div className="server-voxel-art" aria-hidden="true"><PixelBlock material="grass" className="banner-cube banner-cube-grass"/><PixelBlock material="diamond" className="banner-cube banner-cube-diamond"/><PixelBlock material="obsidian" className="banner-cube banner-cube-obsidian"/></div><div className="server-banner-shade"/>{server.featured&&<span className="absolute left-3 top-3 rounded-full border border-[#f0cd84]/35 bg-[#313131]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.13em] text-[#f3d895]">Featured</span>}<span className="absolute bottom-3 left-4 serif text-[25px] text-white">{server.name}</span></Link><button type="button" className={`save-server-button ${saved?'is-saved':''}`} onClick={()=>onToggleSaved(server.id)} aria-label={saved?`Remove ${server.name} from saved servers`:`Save ${server.name}`} aria-pressed={saved} data-testid={`button-save-${server.id}`}><Heart size={17} fill={saved?'currentColor':'none'}/></button></div>
    <div className="p-4">
      <p className="mb-2 text-sm font-semibold leading-5 text-[#4d4d4d]">{server.tagline}</p>
      <div className="mb-3 flex flex-wrap gap-1.5">{server.modes.slice(0,3).map(mode=><span key={mode} className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#e8eee4] px-3 py-1 text-[11px] font-semibold text-[#545454]">{mode}</span>)}<span className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#f0e9da] px-3 py-1 text-[11px] font-medium text-[#896732]">{server.edition === "bedrock" ? "Bedrock" : server.edition === "both" ? "Java + Bedrock" : `Java ${server.version}`}</span></div>
      <p className="mb-4 line-clamp-2 min-h-[40px] text-xs leading-5 text-[#59665e]">{server.description}</p>
    </div>
    <div className="card-footer border-t border-[#e7e4da] px-3 py-2">
      <button className="card-copy inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-[#5e5e5e] transition" onClick={copy} data-testid={`button-copy-${server.id}`} aria-label={`Copy ${server.name} IP`} title={getServerAddress(server)}>
        <span className="mono min-w-0 truncate" aria-live="polite">{copied?'Copied':getServerAddress(server)}</span>{copied?<Check size={14} className="shrink-0"/>:<Copy size={13} className="shrink-0"/>}
      </button>
      <span className="card-online inline-flex min-h-9 items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#56645b]" title="Demo status"><i className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8d8d8d]"/>Demo · {server.online}/{server.capacity}</span>
      <button onClick={()=>onVote(server.id)} className="card-vote inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#946526] transition" data-testid={`button-vote-${server.id}`} aria-label={`Vote for ${server.name}`}><Vote size={14}/>{server.votes}</button>
      <a href={server.discord} target="_blank" rel="noreferrer" className="card-discord inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#525252] no-underline transition" data-testid={`link-discord-${server.id}`}>Discord <ArrowRight size={12}/></a>
      <button type="button" onClick={()=>onToggleCompare(server.id)} className={`card-compare ${compared?'is-compared':''}`} aria-label={compared?`Remove ${server.name} from comparison`:`Add ${server.name} to comparison`} aria-pressed={compared} title={compared?'Remove from compare':'Add to compare'} data-testid={`button-compare-${server.id}`}><GitCompareArrows size={15}/></button>
      <button type="button" onClick={share} className="card-share" aria-label={`Share ${server.name}`} title={shared?'Link copied':'Share server'} data-testid={`button-share-${server.id}`}>{shared?<Check size={15}/>:<Share2 size={15}/>}</button>
    </div>
  </article>;
}
function DirectoryPage() {
  return <AppDataBridge>{({servers,vote,savedIds,toggleSaved,compareIds,toggleCompare,clearCompare})=><DirectoryContent servers={servers} vote={vote} savedIds={savedIds} toggleSaved={toggleSaved} compareIds={compareIds} toggleCompare={toggleCompare} clearCompare={clearCompare}/>}</AppDataBridge>;
}
function SavedPage() {
  return <AppDataBridge>{({servers,vote,savedIds,toggleSaved,compareIds,toggleCompare,clearCompare})=><DirectoryContent servers={servers.filter(server=>savedIds.includes(server.id))} vote={vote} savedIds={savedIds} toggleSaved={toggleSaved} compareIds={compareIds} toggleCompare={toggleCompare} clearCompare={clearCompare} savedOnly/>}</AppDataBridge>;
}
function DirectoryContent({servers,vote,savedIds,toggleSaved,compareIds,toggleCompare,clearCompare,savedOnly=false}:{servers:ServerRecord[];vote:(id:string)=>void;savedIds:string[];toggleSaved:(id:string)=>void;compareIds:string[];toggleCompare:(id:string)=>boolean;clearCompare:()=>void;savedOnly?:boolean}) {
  const [query,setQuery]=useState(''); const [mode,setMode]=useState('All modes'); const [version,setVersion]=useState('All versions'); const [region,setRegion]=useState('All regions'); const [edition,setEdition]=useState('All editions'); const [sort,setSort]=useState('popular'); const [compareNotice,setCompareNotice]=useState('');
  const versions=useMemo(()=>Array.from(new Set(servers.map(s=>s.version))).sort((a,b)=>b.localeCompare(a)),[servers]);
  const modes=useMemo(()=>Array.from(new Set(servers.flatMap(s=>s.modes))).sort(),[servers]);
  const regions=useMemo(()=>Array.from(new Set(servers.map(s=>s.region))).sort(),[servers]);
  const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return servers.filter(s=>(!q||[s.name,s.description,s.tagline,s.ip,s.region,...s.modes].join(' ').toLowerCase().includes(q))&&(mode==='All modes'||s.modes.includes(mode))&&(version==='All versions'||s.version===version)&&(region==='All regions'||s.region===region)&&(edition==='All editions'||(edition==='Java'?(s.edition??'java')==='java':edition==='Bedrock'?(s.edition??'java')==='bedrock':s.edition==='both'))).sort((a,b)=>sort==='popular'?b.votes-a.votes:sort==='online'?b.online-a.online:a.name.localeCompare(b.name));},[servers,query,mode,version,region,edition,sort]);
  const clear=()=>{setQuery('');setMode('All modes');setVersion('All versions');setRegion('All regions');setEdition('All editions');setSort('popular');};
  const handleCompare=(id:string)=>{const ok=toggleCompare(id);setCompareNotice(ok?'': 'You can compare up to three servers at a time.');return ok;};
  return <main className="shell min-h-[65vh] pt-10">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">{savedOnly?'YOUR COLLECTION':'SERVER DIRECTORY'}</p><h1 className="serif m-0 text-4xl text-[#343434] sm:text-5xl">{savedOnly?'Saved servers.':'Browse Minecraft servers.'}</h1><p className="mb-0 mt-3 text-[#68776e]">Search by server name, game mode, version, region, or edition.</p></div><span className="result-count mono rounded-full border border-[#d9d7cc] bg-[#f1efe6] px-3 py-2 text-xs text-[#5b5b5b]" data-testid="text-server-count">{filtered.length} {filtered.length===1?'server':'servers'} to explore</span></div>
    <div className="surface-card filter-panel mb-7 rounded-2xl border border-[#d9d7cc] bg-[#f3f1e8] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_repeat(5,minmax(130px,1fr))]">
        <label className="filter-label" htmlFor="server-search">Search listings<div className="relative mt-1.5"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657369]"/><input id="server-search" className="field search-field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, game mode, or address" data-testid="input-server-search"/></div></label>
        <label className="filter-label" htmlFor="server-mode">Game mode<select id="server-mode" className="field mt-1.5" value={mode} onChange={e=>setMode(e.target.value)} aria-label="Filter by game mode" data-testid="select-mode"><option>All modes</option>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-version">Minecraft version<select id="server-version" className="field mt-1.5" value={version} onChange={e=>setVersion(e.target.value)} aria-label="Filter by Minecraft version" data-testid="select-version"><option>All versions</option>{versions.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-region">Region<select id="server-region" className="field mt-1.5" value={region} onChange={e=>setRegion(e.target.value)} aria-label="Filter by region" data-testid="select-region"><option>All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-edition">Edition<select id="server-edition" className="field mt-1.5" value={edition} onChange={e=>setEdition(e.target.value)} aria-label="Filter by Minecraft edition" data-testid="select-edition"><option>All editions</option><option>Java</option><option>Bedrock</option><option>Cross-play</option></select></label>
        <label className="filter-label" htmlFor="server-sort">Sort by<select id="server-sort" className="field mt-1.5" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort servers" data-testid="select-sort"><option value="popular">Most voted</option><option value="online">Most players</option><option value="name">Name A–Z</option></select></label>
      </div>
      {(query||mode!=='All modes'||version!=='All versions'||region!=='All regions'||edition!=='All editions')&&<button onClick={clear} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#617267] hover:text-[#a77532]" data-testid="button-clear-filters"><X size={13}/> Clear filters</button>}
    </div>
    {compareNotice&&<p className="mb-4 text-sm text-[#e3c28b]" role="status">{compareNotice}</p>}
    {filtered.length ? <div className="server-grid grid gap-5 pb-8 md:grid-cols-2 lg:grid-cols-3">{filtered.map(server=><ServerCard key={server.id} server={server} onVote={vote} saved={savedIds.includes(server.id)} onToggleSaved={toggleSaved} compared={compareIds.includes(server.id)} onToggleCompare={handleCompare}/>)}</div>:
      <div className="mb-10 rounded-2xl border border-dashed border-[#c8cfc2] bg-[#f3f1e8] px-6 py-16 text-center" data-testid="empty-servers"><span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#e1e9dc] text-[#666666]"><Search size={20}/></span><h2 className="serif mb-2 text-2xl text-[#343434]">{savedOnly?'Nothing saved yet.':'No servers match your search.'}</h2>{savedOnly ? <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">Tap the heart on any server card and it will appear here. Your saved list stays on this device.</p><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Browse servers <ArrowRight size={15}/></Link></> : servers.length===0 ? <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">There are no server listings yet. Check back when servers have been added.</p><Link href="/submit" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Create a listing <ArrowRight size={15}/></Link></> : <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">Try a different search or remove one of the filters.</p><button onClick={clear} className="btn-primary rounded-lg px-4 py-2.5 text-sm font-bold" data-testid="button-reset-search">Reset search</button></>}</div>}
    {compareIds.length>0&&<div className="compare-dock" role="region" aria-label="Server comparison selection"><span className="mono">{compareIds.length}/3 SELECTED</span><span className="compare-dock-copy">Your shortlist is saved on this device.</span><button type="button" className="compare-dock-clear" onClick={clearCompare}>Clear</button><Link href="/compare" className="compare-dock-action">Compare servers <ArrowRight size={15}/></Link></div>}
  </main>;
}
function ComparePage() {
  return <AppDataBridge>{({servers,compareIds,toggleCompare,clearCompare})=>{
    const selected=compareIds.map(id=>servers.find(server=>server.id===id)).filter((server):server is ServerRecord=>Boolean(server));
    return <main className="shell min-h-[65vh] pt-10 pb-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em]">YOUR SHORTLIST</p><h1 className="serif m-0 text-4xl sm:text-5xl">Compare servers.</h1><p className="mt-3 text-sm">Compare up to three listings side by side. Your selection stays on this device.</p></div><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold no-underline">Browse servers <ArrowRight size={15}/></Link></div>
      {selected.length===0?<div className="empty-world-panel text-center"><GitCompareArrows size={28}/><h2 className="serif mt-3 text-2xl">Your comparison is empty.</h2><p className="mx-auto my-4 max-w-md text-sm">Use the compare icon on a server card to add it here. You can compare up to three servers.</p><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold no-underline">Find servers <ArrowRight size={15}/></Link></div>:
      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead><tr><th scope="col">DETAIL</th>{selected.map(server=><th scope="col" key={server.id}><span>{server.name}</span><button type="button" onClick={()=>toggleCompare(server.id)} aria-label={`Remove ${server.name} from comparison`}><X size={14}/> Remove</button></th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Edition</th>{selected.map(server=><td key={server.id}>{server.edition === "bedrock" ? "Bedrock" : server.edition === "both" ? "Java + Bedrock" : "Java"}</td>)}</tr>
            <tr><th scope="row">Version</th>{selected.map(server=><td key={server.id}>{server.version}</td>)}</tr>
            <tr><th scope="row">Region</th>{selected.map(server=><td key={server.id}><MapPin size={14}/>{server.region}</td>)}</tr>
            <tr><th scope="row">Game modes</th>{selected.map(server=><td key={server.id}><div className="flex flex-wrap gap-1.5">{server.modes.map(mode=><span className="mode-chip" key={mode}>{mode}</span>)}</div></td>)}</tr>
            <tr><th scope="row">Address</th>{selected.map(server=><td key={server.id} className="mono break-all">{getServerAddress(server)}</td>)}</tr>
            <tr><th scope="row">Players</th>{selected.map(server=><td key={server.id}><span className="inline-flex items-center gap-1.5"><Users size={14}/>{server.online}/{server.capacity}</span><small>Sample data</small></td>)}</tr>
            <tr><th scope="row">Votes</th>{selected.map(server=><td key={server.id}>{server.votes.toLocaleString()} <small>Browser-local demo votes</small></td>)}</tr>
            <tr><th scope="row">Community</th>{selected.map(server=><td key={server.id}><a href={server.discord} target="_blank" rel="noreferrer">Open Discord <ExternalLink size={13}/></a></td>)}</tr>
            <tr><th scope="row">Profile</th>{selected.map(server=><td key={server.id}><Link href={`/servers/${server.slug}`}>View profile <ArrowRight size={13}/></Link></td>)}</tr>
          </tbody>
        </table>
      </div>}
      {selected.length>0&&<button type="button" className="compare-clear-all" onClick={clearCompare}>Clear comparison</button>}
    </main>;
  }}</AppDataBridge>;
}
function ProfilePage() {
  const {slug}=useParams<{slug:string}>(); return <AppDataBridge>{({servers,vote,recordView,compareIds,toggleCompare})=>{const server=servers.find(s=>s.slug===slug); return server?<ProfileContent key={server.id} server={server} onVote={vote} onView={recordView} compared={compareIds.includes(server.id)} onToggleCompare={toggleCompare}/>:<NotFound/>;}}</AppDataBridge>;
}
function ProfileContent({server,onVote,onView,compared,onToggleCompare}:{server:ServerRecord;onVote:(id:string)=>void;onView:(id:string)=>void;compared:boolean;onToggleCompare:(id:string)=>boolean}) {
  const [copied,setCopied]=useState(false);
  const [joinMessage,setJoinMessage]=useState('');
  const [shared,setShared]=useState(false);
  useEffect(()=>{onView(server.id);},[server.id]);
  const edition=server.edition ?? 'java';
  const javaPort=server.port ?? 25565;
  const bedrockPort=server.bedrockPort ?? 19132;
  const address=formatServerAddress(server.ip,edition==='bedrock'?bedrockPort:javaPort);
  const javaAddress=formatServerAddress(server.ip,javaPort);
  const copy=async()=>{try{await navigator.clipboard.writeText(address);setCopied(true);window.setTimeout(()=>setCopied(false),1800);}catch{setCopied(false);}};
  const joinJava=async()=>{try{await navigator.clipboard.writeText(javaAddress);setJoinMessage('Java address copied. Open Minecraft Java → Multiplayer → Direct Connection → paste the address → Join Server.');}catch{setJoinMessage(`Copy ${javaAddress} into Minecraft Java → Multiplayer → Direct Connection.`);}};
  const share=async()=>{const url=buildServerProfileUrl(window.location.origin,server.slug);try{if(navigator.share){await navigator.share({title:server.name,text:server.tagline,url});}else{await navigator.clipboard.writeText(url);setShared(true);window.setTimeout(()=>setShared(false),1800);}}catch(error){if(error instanceof Error&&error.name!=='AbortError'){try{await navigator.clipboard.writeText(url);setShared(true);window.setTimeout(()=>setShared(false),1800);}catch{setShared(false);}}}};
  return <main className="shell min-h-[60vh] pt-7 pb-16">
    <div className="mb-5 flex items-center gap-2 text-sm"><Link href="/servers" className="no-underline hover:underline" data-testid="link-breadcrumb-directory">Servers</Link><ChevronRight size={14}/><span>{server.name}</span></div>
    <div className="profile-hero relative overflow-hidden rounded-2xl"><div className="profile-hero-backdrop"/><div className="profile-voxel-art" aria-hidden="true"><PixelBlock material="grass" className="banner-cube banner-cube-grass"/><PixelBlock material="diamond" className="banner-cube banner-cube-diamond"/><PixelBlock material="obsidian" className="banner-cube banner-cube-obsidian"/></div><div className="profile-hero-shade"/><div className="profile-hero-content"><span className="mono profile-eyebrow">{server.region} · {edition === "bedrock" ? "BEDROCK EDITION" : edition === "both" ? "JAVA + BEDROCK" : "JAVA EDITION"} · {server.version}</span><h1 className="serif">{server.name}</h1><p>{server.tagline}</p><div className="profile-actions">{edition !== "bedrock" && <button type="button" className="btn-primary" onClick={joinJava} data-testid="button-join-java"><ExternalLink size={16}/> Join Java</button>}{edition !== "java" && <a className="btn-primary" href={buildBedrockJoinUrl(server.ip,bedrockPort)} data-testid="button-join-bedrock"><ExternalLink size={16}/> Join Bedrock</a>}<button type="button" className={`profile-action ${compared?'is-compared':''}`} onClick={()=>onToggleCompare(server.id)} aria-pressed={compared}><GitCompareArrows size={16}/>{compared?'Remove from compare':'Compare'}</button><button type="button" className="profile-action" onClick={share}><Share2 size={16}/>{shared?'Link copied':'Share'}</button></div><p className="profile-join-message" aria-live="polite">{joinMessage}</p></div></div>
    <div className="detail-layout grid gap-6 py-7 lg:grid-cols-[1fr_340px]">
      <section className="detail-copy surface-card rounded-2xl border p-6 sm:p-8"><p className="mono mb-3 text-[11px] uppercase tracking-[.16em]">SERVER OVERVIEW</p><h2 className="serif mb-4 text-3xl">About {server.name}</h2><p className="m-0 max-w-2xl whitespace-pre-line text-[15px] leading-7">{server.description}</p><div className="mt-7 flex flex-wrap gap-2">{server.modes.map(mode=><span key={mode} className="mode-chip inline-flex min-h-9 items-center rounded-full px-3 py-1.5 text-xs font-semibold">{mode}</span>)}</div><div className="profile-info-grid mt-8"><div><span>GAME EDITION</span><strong>{edition === "bedrock" ? "Bedrock Edition" : edition === "both" ? "Java + Bedrock" : "Java Edition"}</strong></div><div><span>VERSION</span><strong>{server.version}</strong></div><div><span>REGION</span><strong>{server.region}</strong></div><div><span>COMMUNITY</span><strong>Discord available</strong></div></div><div className="mt-8 border-t border-white/10 pt-5"><h3 className="mb-2 font-bold">Before joining</h3><p className="m-0 text-sm leading-6">Check the server version, community rules, and any required mods before connecting. Player counts shown here are sample values in this preview.</p></div></section>
      <aside className="detail-aside surface-card h-fit rounded-2xl border p-5">
        <div className="mb-4 flex items-center justify-between"><span className="mono text-[11px] uppercase tracking-[.13em]">CONNECTION DETAILS</span><span className="glass-pill">{edition === "bedrock" ? "BEDROCK" : edition === "both" ? "JAVA + BEDROCK" : "JAVA"}</span></div>
        <div className="address-box mb-4 rounded-xl border p-4"><div className="mb-2 flex items-center justify-between text-xs"><span>Server address</span><Copy size={14}/></div><p className="mono mb-3 break-all text-sm" data-testid="text-server-ip">{address}</p><button onClick={copy} className="btn-quiet flex min-h-10 w-full items-center justify-center gap-2 rounded-full px-3 py-2.5 text-sm font-bold" data-testid="button-copy-server-ip">{copied?<><Check size={15}/> Copied</>:<><Copy size={15}/> Copy address</>}</button></div>
        <div className="grid grid-cols-2 gap-3"><div className="detail-stat rounded-xl p-3"><span className="mb-1 block text-[11px]">Players</span><span className="inline-flex items-center gap-1.5 font-bold"><i className="h-2 w-2 rounded-full bg-[#929292]"/>{server.online} / {server.capacity}</span><small>Sample data</small></div><div className="detail-stat rounded-xl p-3"><span className="mb-1 block text-[11px]">Votes</span><span className="font-bold" data-testid="text-votes">{server.votes.toLocaleString()}</span><button onClick={()=>onVote(server.id)} className="mt-1 flex items-center gap-1 text-[11px] font-bold hover:underline" data-testid="button-vote-server"><Vote size={13}/> Vote</button></div></div>
        <a href={server.discord} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-3 text-sm font-bold no-underline transition hover:bg-white/10" data-testid="link-server-discord">Visit community Discord <ArrowRight size={15}/></a>
        <p className="mb-0 mt-3 text-center text-[10px] leading-4">{edition === "bedrock" ? "Bedrock opens through the Minecraft connect link when the device supports it. Otherwise, copy the address and add the server manually." : edition === "both" ? "Java uses copy-and-join instructions. Bedrock can open through the Minecraft connect link on supported devices." : "Java launchers cannot be started directly by a normal website. Copy the address and use Multiplayer → Direct Connection."}</p>
      </aside>
    </div>
  </main>;
}
function SubmitPage() {
  return <AppDataBridge>{({submit})=><SubmitContent onSubmit={submit}/>}</AppDataBridge>;
}
function SubmitContent({onSubmit}:{onSubmit:(entry:ServerRecord)=>void}) {
  const [success,setSuccess]=useState(false); const [error,setError]=useState('');
  const [values,setValues]=useState({name:'',tagline:'',description:'',ip:'',edition:'java',version:'1.21.4',port:'25565',bedrockPort:'19132',modes:'Survival',region:'North America',discord:''});
  const update=(key:keyof typeof values,value:string)=>setValues(v=>({...v,[key]:value}));
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');const ip=values.ip.trim();const domain=/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$|^(?:\d{1,3}\.){3}\d{1,3}$|^\[[0-9a-f:]+\]$/i;if(!domain.test(ip)){setError('Enter a valid server hostname or IP address.');return;}const port=Number(values.port);const bedrockPort=Number(values.bedrockPort);if(!Number.isInteger(port)||port<1||port>65535||!Number.isInteger(bedrockPort)||bedrockPort<1||bedrockPort>65535){setError('Enter valid ports between 1 and 65535.');return;}const discord=values.discord.trim();if(discord&&!/^https:\/\/discord\.example\//i.test(discord)){setError('Use a Discord link in the format https://discord.example/your-community.');return;}const name=values.name.trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')+'-'+Math.random().toString(36).slice(2,6);const entry:ServerRecord={id:`demo-${Date.now()}`,slug,name,tagline:values.tagline.trim(),description:values.description.trim(),banner:'',ip,edition:values.edition as ServerRecord['edition'],version:values.version,port,bedrockPort,modes:values.modes.split(',').map(s=>s.trim()).filter(Boolean),online:0,capacity:100,votes:0,discord:discord||'https://discord.example/community',region:values.region,featured:false};onSubmit(entry);setSuccess(true);};
  if(success)return <main className="shell min-h-[60vh] py-12"><div className="success-paper mx-auto max-w-[650px] rounded-2xl border border-[#d7dece] bg-[#f7f6ef] px-6 py-12 text-center sm:px-12" data-testid="status-submission-success"><span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#dfead9] text-[#636363]"><Check size={26}/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">LISTING SAVED</p><h1 className="serif mb-3 text-4xl text-[#343434]">Your listing has been saved.</h1><p className="mx-auto mb-7 max-w-md text-sm leading-6 text-[#68776e]">Your listing is saved in this browser only. It has not been published, and other visitors cannot see it.</p><div className="flex flex-wrap justify-center gap-3"><Link href="/servers" className="btn-primary rounded-lg px-5 py-3 text-sm font-bold no-underline" data-testid="button-view-directory">Return to the directory</Link><button onClick={()=>{setSuccess(false);setValues({name:'',tagline:'',description:'',ip:'',edition:'java',version:'1.21.4',port:'25565',bedrockPort:'19132',modes:'Survival',region:'North America',discord:''});}} className="btn-quiet rounded-lg px-5 py-3 text-sm font-bold" data-testid="button-submit-another">Submit another listing</button></div></div></main>;
  return <main className="shell min-h-[60vh] py-10">
    <div className="mx-auto max-w-[850px]"><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">SUBMIT A SERVER</p><h1 className="serif mb-3 text-4xl text-[#343434] sm:text-5xl">Add your server.</h1><p className="mb-8 max-w-xl leading-6 text-[#68776e]">Enter the details players need to find and understand your server. This preview stores submissions in this browser only; it does not publish them online.</p>
      <form onSubmit={submit} className="grid gap-7 lg:grid-cols-[1fr_270px]" data-testid="form-submit-server">
        <div className="form-paper surface-card rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5] p-5 sm:p-7">
          <h2 className="serif mb-5 text-2xl text-[#3c3c3c]">Server details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">Server name <span className="text-[#ae6e2d]">*</span><input required minLength={2} maxLength={42} className="field mt-1.5" value={values.name} onChange={e=>update('name',e.target.value)} placeholder="The name players will remember" data-testid="input-server-name"/></label>
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">Short description <span className="text-[#ae6e2d]">*</span><input required maxLength={90} className="field mt-1.5" value={values.tagline} onChange={e=>update('tagline',e.target.value)} placeholder="What should players know at a glance?" data-testid="input-server-tagline"/></label>
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">About your server <span className="text-[#ae6e2d]">*</span><textarea required minLength={30} maxLength={700} rows={5} className="field mt-1.5 resize-y" value={values.description} onChange={e=>update('description',e.target.value)} placeholder="Describe the game modes, features, rules, and community." data-testid="input-server-description"/><span className="mt-1 block text-right text-[11px] font-normal text-[#56645b]">{values.description.length}/700</span></label>
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">Minecraft server address <span className="text-[#ae6e2d]">*</span><input required className="field mono mt-1.5" value={values.ip} onChange={e=>update('ip',e.target.value)} placeholder="play.yourserver.example" data-testid="input-server-ip"/><span className="mt-1 block text-[11px] font-normal text-[#56645b]">Enter a valid hostname or IP address. This preview saves listings in this browser only; they are not published yet.</span></label>
            <label className="text-sm font-semibold text-[#505050]">Minecraft edition <span className="text-[#ae6e2d]">*</span><select required className="field mt-1.5" value={values.edition} onChange={e=>update('edition',e.target.value)} data-testid="select-server-edition"><option value="java">Java Edition</option><option value="bedrock">Bedrock Edition</option><option value="both">Java + Bedrock (cross-play)</option></select></label>
            <label className="text-sm font-semibold text-[#505050]">Java port<input required type="number" min="1" max="65535" className="field mono mt-1.5" value={values.port} onChange={e=>update('port',e.target.value)} data-testid="input-server-port"/></label>
            <label className="text-sm font-semibold text-[#505050]">Bedrock port<input required type="number" min="1" max="65535" className="field mono mt-1.5" value={values.bedrockPort} onChange={e=>update('bedrockPort',e.target.value)} data-testid="input-bedrock-port"/><span className="mt-1 block text-[11px] font-normal text-[#56645e]">Common default: 19132</span></label>
            <label className="text-sm font-semibold text-[#505050]">Minecraft version <span className="text-[#ae6e2d]">*</span><select required className="field mt-1.5" value={values.version} onChange={e=>update('version',e.target.value)} data-testid="select-server-version"><option>1.21.4</option><option>1.21.1</option><option>1.20.6</option><option>1.20.4</option><option>Other</option></select></label>
            <label className="text-sm font-semibold text-[#505050]">Region <span className="text-[#ae6e2d]">*</span><select required className="field mt-1.5" value={values.region} onChange={e=>update('region',e.target.value)} data-testid="select-server-region">{['North America','Europe','Oceania','Asia','South America','Africa'].map(r=><option key={r}>{r}</option>)}</select></label>
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">Game modes <span className="text-[#ae6e2d]">*</span><input required className="field mt-1.5" value={values.modes} onChange={e=>update('modes',e.target.value)} placeholder="Survival, Creative (separate with commas)" data-testid="input-server-modes"/></label>
            <label className="text-sm font-semibold text-[#505050] sm:col-span-2">Discord community link<input className="field mt-1.5" value={values.discord} onChange={e=>update('discord',e.target.value)} placeholder="https://discord.example/your-community" data-testid="input-server-discord"/><span className="mt-1 block text-[11px] font-normal text-[#56645b]">Optional. Demo links use discord.example.</span></label>
          </div>
          {error&&<p role="alert" className="mt-4 rounded-lg border border-[#e8c8b9] bg-[#fbede5] px-4 py-3 text-sm text-[#944d32]" data-testid="status-submit-error">{error}</p>}
          <button type="submit" className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 font-bold sm:w-auto" data-testid="button-submit-form">Save listing <ArrowRight size={16}/></button>
        </div>
        <aside className="submit-aside surface-card h-fit rounded-2xl border border-[#d9d7cc] bg-[#efeee5] p-5"><div className="mb-3 flex items-center gap-2 text-[#a77532]"><ShieldCheck size={18}/><h3 className="m-0 text-sm font-bold text-[#444444]">Before you submit</h3></div><ul className="m-0 space-y-3 pl-5 text-sm leading-5 text-[#68776e]"><li>This preview does not charge for listings.</li><li>Include accurate details about your server.</li><li>Use an accurate hostname or IP address. Your listing remains private in this browser.</li><li>Your listing stays in this browser and is not public.</li></ul><div className="mt-5 rounded-xl bg-[#e1e9dc] p-3 text-xs leading-5 text-[#5c5c5c]">This is a front-end preview. Server status and player counts are not verified.</div></aside>
      </form>
    </div>
  </main>;
}
function NotFound(){return <main className="shell grid min-h-[60vh] place-items-center py-14 text-center"><div><span className="notfound-mark mx-auto mb-4 grid h-12 w-12 place-items-center rounded-lg"><TorchIcon className="notfound-torch-image"/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">PAGE NOT FOUND</p><h1 className="serif mb-3 text-4xl text-[#343434]">This page is unavailable.</h1><p className="mb-6 text-[#68776e]">The address may be incorrect, or this listing may no longer exist.</p><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 font-bold no-underline" data-testid="link-return-directory">Back to servers <ArrowRight size={16}/></Link></div></main>}
function App() {
  return <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><AppShell/></WouterRouter>;
}
export default App;
