import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { ArrowRight, Check, ChevronRight, Compass, Copy, Heart, Leaf, Search, ShieldCheck, Sparkles, Vote, X } from 'lucide-react';
import type { ServerRecord } from './servers';

const STORAGE_KEY = 'lantern-server-submissions-v1';
const VOTES_KEY = 'lantern-server-votes-v1';
const getSubmitted = (): ServerRecord[] => { try { return (JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as ServerRecord[]).map(entry => ({ ...entry, banner: '' })); } catch { return []; } };
const getVotes = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}') as Record<string, number>; } catch { return {}; } };

function AppShell() {
  const [location] = useLocation();
  return <div className="min-h-[100dvh]">
    <header className="topbar sticky top-0 z-40">
      <div className="shell flex h-[72px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3 no-underline" data-testid="link-home">
          <span className="brand-mark"><Compass size={21}/></span>
          <span><span className="block serif text-[20px] leading-none text-[#fff2ce]">MineSeek</span><span className="mono text-[9px] uppercase tracking-[.2em] text-[#b7c9bc]">server atlas</span></span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link href="/servers" className={`navlink nav-directory ${location.startsWith('/servers')?'active':''}`} data-testid="link-directory">Explore servers</Link>
          <Link href="/submit" className={`navlink hidden sm:block ${location==='/submit'?'active':''}`} data-testid="link-submit-nav">List your server</Link>
          <Link href="/submit" className={`btn-primary nav-submit ml-2 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline ${location==='/submit'?'current':''}`} data-testid="button-submit-nav">Add a server <ArrowRight size={15}/></Link>
        </nav>
      </div>
    </header>
    <Switch>
      <Route path="/" component={HomePage}/>
      <Route path="/servers" component={DirectoryPage}/>
      <Route path="/servers/:slug" component={ProfilePage}/>
      <Route path="/submit" component={SubmitPage}/>
      <Route><NotFound/></Route>
    </Switch>
    <footer className="mt-20 border-t border-[#d9d6ca] bg-[#e9e7dc] py-8 text-sm text-[#65736a]">
      <div className="shell grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex items-center gap-2"><span className="brand-mark !h-7 !w-7 !rounded-lg"><Compass size={16}/></span><span className="font-semibold text-[#254238]">MineSeek</span></div>
          <p className="mb-0 mt-2">A community-made map to your next Minecraft world.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:justify-end">
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <Link href="/servers" className="footer-link" data-testid="link-footer-directory">Explore servers</Link>
            <Link href="/submit" className="footer-link" data-testid="link-footer-submit">List your server</Link>
          </nav>
          <span className="mono text-xs">Always free · Community atlas</span>
        </div>
      </div>
    </footer>
  </div>;
}
function useServers() {
  const [custom, setCustom] = useState<ServerRecord[]>(getSubmitted);
  const [votes, setVotes] = useState<Record<string, number>>(getVotes);
  const servers = useMemo(() => custom.map(s => ({...s, votes:s.votes+(votes[s.id]||0)})),[custom,votes]);
  const vote = (id:string) => { const next={...votes,[id]:(votes[id]||0)+1}; setVotes(next); localStorage.setItem(VOTES_KEY,JSON.stringify(next)); };
  const submit = (entry:ServerRecord) => { const next=[entry,...getSubmitted()]; setCustom(next); localStorage.setItem(STORAGE_KEY,JSON.stringify(next)); };
  return {servers,vote,submit};
}
function AppDataBridge({ children }: {children:(data:ReturnType<typeof useServers>)=>ReactNode}) {
  const data=useServers(); return <>{children(data)}</>;
}
function HomePage() {
  return <AppDataBridge>{({servers,vote})=><main>
    <section className="hero">
      <div className="shell relative grid min-h-[470px] items-center py-16 md:grid-cols-[1fr_.85fr]">
        <div className="relative z-10 max-w-[590px] fade-in">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c99a51]/35 bg-[#e9b95e]/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-[#f0ca83]"><Sparkles size={13}/> THE KINDER SIDE OF MULTIPLAYER</div>
          <h1 className="serif hero-title mb-5 text-[clamp(2.8rem,6vw,4.9rem)] leading-[.97] tracking-[-.045em]">Find your <em className="font-medium text-[#e6b65e]">corner</em><br/>of the world.</h1>
          <p className="mb-8 max-w-[470px] text-[17px] leading-7 text-[#d3dfd4]">Discover Minecraft servers, find your next community, and share your own world.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 font-semibold no-underline" data-testid="button-explore-servers">Explore servers <ArrowRight size={17}/></Link>
            <a href="#featured" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 font-semibold text-[#f4efdf] no-underline transition hover:bg-white/10" data-testid="link-featured">See featured worlds <ChevronRight size={17}/></a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#b8c9bd]"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#e1b357]"/> Community-minded listings</span><span className="flex items-center gap-2"><Heart size={14} className="text-[#e1b357]"/> Free to explore</span></div>
        </div>
        <div className="hero-art absolute inset-y-0 right-[-12%] w-[70%] md:relative md:right-[-8%] md:h-[390px] md:w-[115%]" aria-label="Animated Minecraft-inspired blocks and torch">
          <div className="block-scene" aria-hidden="true"><span className="voxel voxel-grass"><i/></span><span className="voxel voxel-diamond"><i/></span><span className="voxel voxel-amethyst"><i/></span><span className="voxel voxel-stone"><i/></span><span className="hero-torch"><i className="torch-flame"/><i className="torch-handle"/></span></div>
          <div className="hero-art-caption"><span className="mono">MINECRAFT SERVER ATLAS</span><strong>Find your next world.</strong></div>
        </div>
        <div className="absolute bottom-6 right-0 hidden items-center gap-2 text-xs text-[#b8c9bd] md:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#e5b258]"/> A world of welcoming places</div>
      </div>
    </section>
    <section className="shell section-block">
      <div className="surface-card grid gap-4 rounded-2xl border border-[#d9d7cc] bg-[#f2f0e7] p-5 sm:grid-cols-3 sm:p-6">
        <div className="flex items-start gap-3"><div className="rounded-xl bg-[#dce8d8] p-2.5 text-[#426751]"><ShieldCheck size={19}/></div><div><h3 className="mb-1 font-bold">Good communities first</h3><p className="m-0 text-sm leading-5 text-[#68776e]">Find servers that put people before player counts.</p></div></div>
        <div className="flex items-start gap-3"><div className="rounded-xl bg-[#f2e4c9] p-2.5 text-[#a3722c]"><Compass size={19}/></div><div><h3 className="mb-1 font-bold">A world for your pace</h3><p className="m-0 text-sm leading-5 text-[#68776e]">Survival, creative, cozy, or something in between.</p></div></div>
        <div className="flex items-start gap-3"><div className="rounded-xl bg-[#dce8d8] p-2.5 text-[#426751]"><Leaf size={19}/></div><div><h3 className="mb-1 font-bold">Independent & free</h3><p className="m-0 text-sm leading-5 text-[#68776e]">No sponsored rankings. Just useful places to begin.</p></div></div>
      </div>
    </section>
    <section id="featured" className="shell section-block">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">PLACES TO BEGIN</p><h2 className="serif m-0 text-4xl text-[#254238]">Community worlds</h2></div><Link href="/servers" className="inline-flex items-center gap-2 text-sm font-bold text-[#39644f] no-underline hover:underline" data-testid="link-all-worlds">View all worlds <ArrowRight size={16}/></Link></div>
      {servers.length>0 ? <div className="server-grid editorial-grid grid gap-5 md:grid-cols-3">{servers.slice(0,3).map(server=><ServerCard key={server.id} server={server} onVote={vote}/>)}</div> : <div className="empty-world-panel"><div className="empty-world-blocks" aria-hidden="true"><span className="voxel voxel-grass"><i/></span><span className="voxel voxel-diamond"><i/></span><span className="voxel voxel-amethyst"><i/></span></div><div><p className="mono mb-2 text-[10px] uppercase tracking-[.18em] text-[#d6a34a]">THE ATLAS IS OPEN</p><h3>No community worlds yet.</h3><p>Be among the first to add a Minecraft server. Submissions are currently saved only in this browser. Shared public listings will come after accounts and moderation are ready.</p><Link href="/submit" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Add the first server <ArrowRight size={15}/></Link></div></div>}
    </section>
    <section className="shell section-block">
      <div className="relative overflow-hidden rounded-2xl bg-[#244c40] px-6 py-9 text-[#f4efdf] sm:px-10 sm:py-11">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border border-[#d3a457]/20"/><div className="absolute -right-3 -top-11 h-44 w-44 rounded-full border border-[#d3a457]/20"/>
        <div className="relative max-w-[650px]"><p className="mono mb-3 text-[11px] uppercase tracking-[.18em] text-[#e8bd6d]">KNOW A GOOD PLACE?</p><h2 className="serif mb-3 text-3xl sm:text-4xl">Share your world.</h2><p className="mb-6 max-w-lg text-[#d1ddd3]">Help another player find a community that feels like home. Add your server to the atlas—it takes a minute, and it’s free.</p><Link href="/submit" className="inline-flex items-center gap-2 rounded-lg bg-[#f0d28f] px-4 py-3 font-bold text-[#244439] no-underline hover:bg-[#f5dda4]" data-testid="button-list-server">List your server <ArrowRight size={16}/></Link></div>
      </div>
    </section>
  </main>}</AppDataBridge>;
}
function ServerCard({server,onVote}:{server:ServerRecord;onVote:(id:string)=>void}) {
  const [copied,setCopied]=useState(false);
  const copy=async()=>{ try{await navigator.clipboard.writeText(server.ip);setCopied(true);window.setTimeout(()=>setCopied(false),1600);}catch{setCopied(false);} };
  return <article className="server-card surface-card overflow-hidden rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5]" data-testid={`card-server-${server.id}`}>
    <Link href={`/servers/${server.slug}`} className="server-banner-link relative block h-[170px] overflow-hidden no-underline" data-testid={`link-profile-${server.id}`}><div className="server-voxel-art" aria-hidden="true"><span className="voxel voxel-grass"><i/></span><span className="voxel voxel-diamond"><i/></span><span className="voxel voxel-amethyst"><i/></span></div><div className="server-banner-shade"/>{server.featured&&<span className="absolute left-3 top-3 rounded-full border border-[#f0cd84]/35 bg-[#233f35]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.13em] text-[#f3d895]">Featured</span>}<span className="absolute bottom-3 left-4 serif text-[25px] text-white">{server.name}</span></Link>
    <div className="p-4">
      <p className="mb-2 text-sm font-semibold leading-5 text-[#405a4c]">{server.tagline}</p>
      <div className="mb-3 flex flex-wrap gap-1.5">{server.modes.slice(0,3).map(mode=><span key={mode} className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#e8eee4] px-3 py-1 text-[11px] font-semibold text-[#456252]">{mode}</span>)}<span className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#f0e9da] px-3 py-1 text-[11px] font-medium text-[#896732]">Java {server.version}</span></div>
      <p className="mb-4 line-clamp-2 min-h-[40px] text-xs leading-5 text-[#59665e]">{server.description}</p>
    </div>
    <div className="card-footer border-t border-[#e7e4da] px-3 py-2">
      <button className="card-copy inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-[#53685c] transition" onClick={copy} data-testid={`button-copy-${server.id}`} aria-label={`Copy ${server.name} IP`} title={server.ip}>
        <span className="mono min-w-0 truncate" aria-live="polite">{copied?'Copied':server.ip}</span>{copied?<Check size={14} className="shrink-0 text-[#548564]"/>:<Copy size={13} className="shrink-0"/>}
      </button>
      <span className="card-online inline-flex min-h-9 items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#56645b]" title="Demo status"><i className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#75a772]"/>Demo online status · {server.online}/{server.capacity}</span>
      <button onClick={()=>onVote(server.id)} className="card-vote inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#946526] transition" data-testid={`button-vote-${server.id}`} aria-label={`Vote for ${server.name}`}><Vote size={14}/>{server.votes}</button>
      <a href={server.discord} target="_blank" rel="noreferrer" className="card-discord inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#3f644e] no-underline transition" data-testid={`link-discord-${server.id}`}>Discord <ArrowRight size={12}/></a>
    </div>
  </article>;
}
function DirectoryPage() {
  return <AppDataBridge>{({servers,vote})=><DirectoryContent servers={servers} vote={vote}/>}</AppDataBridge>;
}
function DirectoryContent({servers,vote}:{servers:ServerRecord[];vote:(id:string)=>void}) {
  const [query,setQuery]=useState(''); const [mode,setMode]=useState('All modes'); const [version,setVersion]=useState('All versions'); const [sort,setSort]=useState('popular');
  const versions=useMemo(()=>Array.from(new Set(servers.map(s=>s.version))).sort((a,b)=>b.localeCompare(a)),[servers]);
  const modes=useMemo(()=>Array.from(new Set(servers.flatMap(s=>s.modes))).sort(),[servers]);
  const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return servers.filter(s=>(!q||[s.name,s.description,s.tagline,s.ip,...s.modes].join(' ').toLowerCase().includes(q))&&(mode==='All modes'||s.modes.includes(mode))&&(version==='All versions'||s.version===version)).sort((a,b)=>sort==='popular'?b.votes-a.votes:sort==='online'?b.online-a.online:a.name.localeCompare(b.name));},[servers,query,mode,version,sort]);
  const clear=()=>{setQuery('');setMode('All modes');setVersion('All versions');setSort('popular');};
  return <main className="shell min-h-[65vh] pt-10">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">THE ATLAS</p><h1 className="serif m-0 text-4xl text-[#254238] sm:text-5xl">Find your next world.</h1><p className="mb-0 mt-3 text-[#68776e]">A growing collection of community-minded Minecraft servers.</p></div><span className="result-count mono rounded-full border border-[#d9d7cc] bg-[#f1efe6] px-3 py-2 text-xs text-[#526359]" data-testid="text-server-count">{filtered.length} {filtered.length===1?'world':'worlds'} to explore</span></div>
    <div className="surface-card filter-panel mb-7 rounded-2xl border border-[#d9d7cc] bg-[#f3f1e8] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_1fr]">
        <label className="filter-label" htmlFor="server-search">Search the atlas<div className="relative mt-1.5"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657369]"/><input id="server-search" className="field search-field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, game mode, or address" data-testid="input-server-search"/></div></label>
        <label className="filter-label" htmlFor="server-mode">Game mode<select id="server-mode" className="field mt-1.5" value={mode} onChange={e=>setMode(e.target.value)} aria-label="Filter by game mode" data-testid="select-mode"><option>All modes</option>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-version">Minecraft version<select id="server-version" className="field mt-1.5" value={version} onChange={e=>setVersion(e.target.value)} aria-label="Filter by Minecraft version" data-testid="select-version"><option>All versions</option>{versions.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-sort">Sort by<select id="server-sort" className="field mt-1.5" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort servers" data-testid="select-sort"><option value="popular">Most voted</option><option value="online">Most players</option><option value="name">Name A–Z</option></select></label>
      </div>
      {(query||mode!=='All modes'||version!=='All versions')&&<button onClick={clear} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#617267] hover:text-[#a77532]" data-testid="button-clear-filters"><X size={13}/> Clear filters</button>}
    </div>
    {filtered.length ? <div className="server-grid grid gap-5 pb-8 md:grid-cols-2 lg:grid-cols-3">{filtered.map(server=><ServerCard key={server.id} server={server} onVote={vote}/>)}</div>:
      <div className="mb-10 rounded-2xl border border-dashed border-[#c8cfc2] bg-[#f3f1e8] px-6 py-16 text-center" data-testid="empty-servers"><span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#e1e9dc] text-[#58735f]"><Search size={20}/></span><h2 className="serif mb-2 text-2xl text-[#254238]">No worlds found.</h2>{servers.length===0 ? <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">The directory is ready for its first real community listing. No sample servers or made-up player counts are shown.</p><Link href="/submit" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Add the first server <ArrowRight size={15}/></Link></> : <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">Try another search or loosen a filter. The right place may be just around the path.</p><button onClick={clear} className="btn-primary rounded-lg px-4 py-2.5 text-sm font-bold" data-testid="button-reset-search">Reset search</button></>}</div>}
  </main>;
}
function ProfilePage() {
  const {slug}=useParams<{slug:string}>(); return <AppDataBridge>{({servers,vote})=>{const server=servers.find(s=>s.slug===slug); return server?<ProfileContent key={server.id} server={server} onVote={vote}/>:<NotFound/>;}}</AppDataBridge>;
}
function ProfileContent({server,onVote}:{server:ServerRecord;onVote:(id:string)=>void}) {
  const [copied,setCopied]=useState(false);
  const copy=async()=>{try{await navigator.clipboard.writeText(server.ip);setCopied(true);window.setTimeout(()=>setCopied(false),1800);}catch{setCopied(false);}};
  return <main className="shell min-h-[60vh] pt-7">
    <div className="mb-5 flex items-center gap-2 text-sm text-[#56645b]"><Link href="/servers" className="text-[#557363] no-underline hover:underline" data-testid="link-breadcrumb-directory">Atlas</Link><ChevronRight size={14}/><span>{server.name}</span></div>
    <div className="profile-hero relative h-[240px] overflow-hidden rounded-2xl sm:h-[350px]"><div className="profile-voxel-art" aria-hidden="true"><span className="voxel voxel-grass"><i/></span><span className="voxel voxel-diamond"><i/></span><span className="voxel voxel-amethyst"><i/></span></div><div className="absolute inset-0 bg-gradient-to-t from-[#0b100e]/95 via-[#0b100e]/35 to-transparent"/><div className="absolute bottom-6 left-6 right-6 text-[#fff7e4] sm:bottom-8 sm:left-9"><span className="mono mb-2 inline-block rounded-full border border-[#eed28f]/30 bg-[#14382f]/70 px-3 py-1 text-[10px] uppercase tracking-[.16em] text-[#f1d58f]">{server.region} · Java {server.version}</span><h1 className="serif m-0 text-4xl sm:text-6xl">{server.name}</h1><p className="mb-0 mt-2 text-base text-[#e2e8da]">{server.tagline}</p></div></div>
    <div className="detail-layout grid gap-6 py-7 lg:grid-cols-[1fr_330px]">
      <section className="detail-copy surface-card rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5] p-6 sm:p-8"><p className="mono mb-3 text-[11px] uppercase tracking-[.16em] text-[#a77532]">A NOTE FROM THE COMMUNITY</p><h2 className="serif mb-4 text-3xl text-[#254238]">Welcome to {server.name}.</h2><p className="m-0 max-w-2xl whitespace-pre-line text-[15px] leading-7 text-[#596c60]">{server.description}</p><div className="mt-7 flex flex-wrap gap-2">{server.modes.map(m=><span key={m} className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#e7eee3] px-3 py-1.5 text-xs font-semibold text-[#44614e]">{m}</span>)}</div><div className="mt-8 border-t border-[#e5e2d8] pt-5"><h3 className="mb-2 font-bold text-[#304b3f]">What to expect</h3><p className="m-0 text-sm leading-6 text-[#5c6c62]">A community-run world with a clear code of conduct, active moderation, and a friendly place for new arrivals. Server details are shared by the listing owner.</p></div></section>
      <aside className="detail-aside surface-card h-fit rounded-2xl border border-[#d9d7cc] bg-[#f1efe6] p-5">
        <div className="mb-4 flex items-center justify-between"><span className="mono text-[11px] uppercase tracking-[.13em] text-[#6c7a70]">SERVER DETAILS</span><span className="rounded-full bg-[#e0ebdc] px-2.5 py-1 text-[10px] font-bold text-[#426b4c]">DEMO STATUS</span></div>
         <div className="address-box surface-card mb-4 rounded-xl border border-[#d9d7cc] bg-[#fbfaf5] p-4"><div className="mb-2 flex items-center justify-between text-xs text-[#56645b]"><span>Address</span><Copy size={14}/></div><p className="mono mb-3 break-all text-sm text-[#29453a]" data-testid="text-server-ip">{server.ip}</p><button onClick={copy} className="btn-quiet flex min-h-9 w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold" data-testid="button-copy-server-ip">{copied?<><Check size={15}/> Copied</>:<><Copy size={15}/> Copy server address</>}</button></div>
         <div className="grid grid-cols-2 gap-3"><div className="detail-stat rounded-xl bg-[#e5ebdf] p-3"><span className="mb-1 block text-[11px] text-[#5b6b61]">Players online</span><span className="inline-flex items-center gap-1.5 font-bold text-[#345a43]"><i className="h-2 w-2 rounded-full bg-[#72a36d]"/>{server.online} <span className="font-normal text-[#5f6b62]">/ {server.capacity}</span></span><span className="mt-1 block text-[10px] text-[#56645b]">Example count only</span></div><div className="detail-stat rounded-xl bg-[#f0e6d2] p-3"><span className="mb-1 block text-[11px] text-[#6f624a]">Community votes</span><span className="font-bold text-[#966a2c]" data-testid="text-votes">{server.votes.toLocaleString()}</span><button onClick={()=>onVote(server.id)} className="mt-1 flex items-center gap-1 text-[11px] font-bold text-[#83591f] hover:underline" data-testid="button-vote-server"><Vote size={13}/> Give a vote</button></div></div>
        <a href={server.discord} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#344f44] px-4 py-3 text-sm font-bold text-[#f8f3e5] no-underline transition hover:bg-[#263f35]" data-testid="link-server-discord">Visit community Discord <ArrowRight size={15}/></a>
        <p className="mb-0 mt-3 text-center text-[10px] leading-4 text-[#56645b]">Online count and votes are sample demo data.</p>
      </aside>
    </div>
  </main>;
}
function SubmitPage() {
  return <AppDataBridge>{({submit})=><SubmitContent onSubmit={submit}/>}</AppDataBridge>;
}
function SubmitContent({onSubmit}:{onSubmit:(entry:ServerRecord)=>void}) {
  const [success,setSuccess]=useState(false); const [error,setError]=useState('');
  const [values,setValues]=useState({name:'',tagline:'',description:'',ip:'',version:'1.21.4',modes:'Survival',region:'North America',discord:''});
  const update=(key:keyof typeof values,value:string)=>setValues(v=>({...v,[key]:value}));
  const submit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setError('');const ip=values.ip.trim();const domain=/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+example$/i;if(!domain.test(ip)){setError('Use a server address ending in .example for this demo directory.');return;}const discord=values.discord.trim();if(discord&&!/^https:\/\/discord\.example\//i.test(discord)){setError('Use a Discord link in the format https://discord.example/your-community.');return;}const name=values.name.trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')+'-'+Math.random().toString(36).slice(2,6);const entry:ServerRecord={id:`demo-${Date.now()}`,slug,name,tagline:values.tagline.trim(),description:values.description.trim(),banner:'',ip,version:values.version,modes:values.modes.split(',').map(s=>s.trim()).filter(Boolean),online:0,capacity:100,votes:0,discord:discord||'https://discord.example/community',region:values.region,featured:false};onSubmit(entry);setSuccess(true);};
  if(success)return <main className="shell min-h-[60vh] py-12"><div className="success-paper mx-auto max-w-[650px] rounded-2xl border border-[#d7dece] bg-[#f7f6ef] px-6 py-12 text-center sm:px-12" data-testid="status-submission-success"><span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#dfead9] text-[#4d7855]"><Check size={26}/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">THE LANTERN IS LIT</p><h1 className="serif mb-3 text-4xl text-[#254238]">Your world is on the map.</h1><p className="mx-auto mb-7 max-w-md text-sm leading-6 text-[#68776e]">Thanks for sharing your community. Your draft is saved only in this browser. It is not published to the public directory yet.</p><div className="flex flex-wrap justify-center gap-3"><Link href="/servers" className="btn-primary rounded-lg px-5 py-3 text-sm font-bold no-underline" data-testid="button-view-directory">Explore the directory</Link><button onClick={()=>{setSuccess(false);setValues({name:'',tagline:'',description:'',ip:'',version:'1.21.4',modes:'Survival',region:'North America',discord:''});}} className="btn-quiet rounded-lg px-5 py-3 text-sm font-bold" data-testid="button-submit-another">Add another server</button></div></div></main>;
  return <main className="shell min-h-[60vh] py-10">
    <div className="mx-auto max-w-[850px]"><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">ADD TO THE ATLAS</p><h1 className="serif mb-3 text-4xl text-[#254238] sm:text-5xl">Leave a light on.</h1><p className="mb-8 max-w-xl leading-6 text-[#68776e]">Tell players what makes your corner of Minecraft special. This free demo form saves your listing locally in this browser.</p>
      <form onSubmit={submit} className="grid gap-7 lg:grid-cols-[1fr_270px]" data-testid="form-submit-server">
        <div className="form-paper surface-card rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5] p-5 sm:p-7">
          <h2 className="serif mb-5 text-2xl text-[#2d4a3d]">Your server story</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">Server name <span className="text-[#ae6e2d]">*</span><input required minLength={2} maxLength={42} className="field mt-1.5" value={values.name} onChange={e=>update('name',e.target.value)} placeholder="The name players will remember" data-testid="input-server-name"/></label>
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">A short invitation <span className="text-[#ae6e2d]">*</span><input required maxLength={90} className="field mt-1.5" value={values.tagline} onChange={e=>update('tagline',e.target.value)} placeholder="What makes your world feel like home?" data-testid="input-server-tagline"/></label>
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">Tell us about the community <span className="text-[#ae6e2d]">*</span><textarea required minLength={30} maxLength={700} rows={5} className="field mt-1.5 resize-y" value={values.description} onChange={e=>update('description',e.target.value)} placeholder="What can a new player expect? What do you care about?" data-testid="input-server-description"/><span className="mt-1 block text-right text-[11px] font-normal text-[#56645b]">{values.description.length}/700</span></label>
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">Minecraft server address <span className="text-[#ae6e2d]">*</span><input required className="field mono mt-1.5" value={values.ip} onChange={e=>update('ip',e.target.value)} placeholder="play.yourserver.example" data-testid="input-server-ip"/><span className="mt-1 block text-[11px] font-normal text-[#56645b]">Demo listings use fictional .example addresses.</span></label>
            <label className="text-sm font-semibold text-[#455b4d]">Minecraft version <span className="text-[#ae6e2d]">*</span><select required className="field mt-1.5" value={values.version} onChange={e=>update('version',e.target.value)} data-testid="select-server-version"><option>1.21.4</option><option>1.21.1</option><option>1.20.6</option><option>1.20.4</option><option>Other</option></select></label>
            <label className="text-sm font-semibold text-[#455b4d]">Region <span className="text-[#ae6e2d]">*</span><select required className="field mt-1.5" value={values.region} onChange={e=>update('region',e.target.value)} data-testid="select-server-region">{['North America','Europe','Oceania','Asia','South America','Africa'].map(r=><option key={r}>{r}</option>)}</select></label>
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">Game modes <span className="text-[#ae6e2d]">*</span><input required className="field mt-1.5" value={values.modes} onChange={e=>update('modes',e.target.value)} placeholder="Survival, Creative (separate with commas)" data-testid="input-server-modes"/></label>
            <label className="text-sm font-semibold text-[#455b4d] sm:col-span-2">Discord community link<input className="field mt-1.5" value={values.discord} onChange={e=>update('discord',e.target.value)} placeholder="https://discord.example/your-community" data-testid="input-server-discord"/><span className="mt-1 block text-[11px] font-normal text-[#56645b]">Optional. Demo links use discord.example.</span></label>
          </div>
          {error&&<p role="alert" className="mt-4 rounded-lg border border-[#e8c8b9] bg-[#fbede5] px-4 py-3 text-sm text-[#944d32]" data-testid="status-submit-error">{error}</p>}
          <button type="submit" className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 font-bold sm:w-auto" data-testid="button-submit-form">Add my server to the atlas <ArrowRight size={16}/></button>
        </div>
        <aside className="submit-aside surface-card h-fit rounded-2xl border border-[#d9d7cc] bg-[#efeee5] p-5"><div className="mb-3 flex items-center gap-2 text-[#a77532]"><ShieldCheck size={18}/><h3 className="m-0 text-sm font-bold text-[#365245]">A few good things to know</h3></div><ul className="m-0 space-y-3 pl-5 text-sm leading-5 text-[#68776e]"><li>Listings are free—always.</li><li>Help players understand the kind of community you’re building.</li><li>Use a fictional <span className="mono text-xs">.example</span> server address for this demo.</li><li>New listings are stored locally in this browser.</li></ul><div className="mt-5 rounded-xl bg-[#e1e9dc] p-3 text-xs leading-5 text-[#50675a]">Lantern is a discovery demo, not a live server verification service.</div></aside>
      </form>
    </div>
  </main>;
}
function NotFound(){return <main className="shell grid min-h-[60vh] place-items-center py-14 text-center"><div><span className="notfound-mark mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#e4ebdf] text-[#55745d]"><Compass size={22}/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">PATH NOT FOUND</p><h1 className="serif mb-3 text-4xl text-[#254238]">This trail ends here.</h1><p className="mb-6 text-[#68776e]">That world may have moved—or it may never have been mapped.</p><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 font-bold no-underline" data-testid="link-return-directory">Back to the atlas <ArrowRight size={16}/></Link></div></main>}
function App() {
  return <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><AppShell/></WouterRouter>;
}
export default App;
