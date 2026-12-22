import { createContext, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { ArrowRight, Check, ChevronRight, Copy, Search, ShieldCheck, Vote, X } from 'lucide-react';
import type { ServerRecord, ServerStatus } from './servers';
import { backendConfigured, listenToAuthSession, loadPublishedServers, parseServerAddress, requestMagicLink, restoreAuthSession, signOut, submitServerListing, voteForServer, type AuthSession, type DirectoryRow, type ServerSubmission } from './lib/supabase';

type PixelMaterial = 'grass' | 'diamond' | 'obsidian' | 'stone' | 'end-frame';
const PIXEL_FACES = ['front', 'back', 'left', 'right', 'top', 'bottom'] as const;

function PixelBlock({ material, className = '' }: { material: PixelMaterial; className?: string }) {
  return <span className={`pixel-block pixel-block-${material} ${className}`} aria-hidden="true">
    {PIXEL_FACES.map(face => <i key={face} className={`pixel-face pixel-face-${face}`} />)}
  </span>;
}

function TorchIcon({ className = '' }: { className?: string }) {
  return <img src="/blocks/torch.svg" alt="" aria-hidden="true" className={`pixel-torch-sprite ${className}`} />;
}



type AuthContextValue = {
  session: AuthSession | null;
  ready: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
  signOutUser: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);
function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('MineSeek auth context is missing.');
  return value;
}
function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ready, setReady] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  useEffect(() => {
    let active = true;
    const stop = listenToAuthSession(next => { if (active) setSession(next); });
    restoreAuthSession().then(next => { if (active) setSession(next); }).finally(() => { if (active) setReady(true); });
    return () => { active = false; stop(); };
  }, []);
  const signOutUser = async () => { await signOut(session); setSession(null); };
  const value = useMemo(() => ({
    session, ready, openSignIn: () => setSignInOpen(true), closeSignIn: () => setSignInOpen(false), signOutUser,
  }), [session, ready]);
  return <AuthContext.Provider value={value}>
    {children}
    {signInOpen && <SignInDialog onClose={() => setSignInOpen(false)}/>}
  </AuthContext.Provider>;
}
function SignInDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(''); setMessage(''); setSending(true);
    try {
      await requestMagicLink(email, window.location.origin + window.location.pathname);
      setMessage('Check your email for the one-time sign-in link, then return to MineSeek.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The sign-in link could not be sent.');
    } finally { setSending(false); }
  };
  return <div className="auth-dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title">
      <button type="button" className="auth-dialog-close" onClick={onClose} aria-label="Close sign-in"><X size={18}/></button>
      <p className="mono auth-dialog-kicker">MINESEEK ACCOUNT</p>
      <h2 id="auth-dialog-title">Sign in to MineSeek.</h2>
      <p>Use a one-time link to submit server listings and vote. You can browse without an account.</p>
      <form onSubmit={submit}>
        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/>
        <button type="submit" disabled={sending}>{sending ? 'Sending link…' : 'Email me a sign-in link'} <ArrowRight size={16}/></button>
      </form>
      {message && <p className="auth-dialog-message" role="status">{message}</p>}
      {error && <p className="auth-dialog-error" role="alert">{error}</p>}
      {!backendConfigured && <p className="auth-dialog-error" role="alert">Database connection is not configured.</p>}
      <p className="auth-dialog-footnote">For public sign-in, this Supabase project needs custom SMTP. Its built-in mailer only sends to project team addresses.</p>
    </section>
  </div>;
}

function AppShell() {
  const [location] = useLocation();
  const { session, openSignIn, signOutUser } = useAuth();
  return <div className="min-h-[100dvh]">
    <header className={`topbar ${location === '/' ? 'topbar-cinematic' : 'sticky top-0 z-40'}`}>
      <div className="shell flex h-[72px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3 no-underline" data-testid="link-home">
          <span className="brand-mark"><TorchIcon className="brand-torch-image"/></span>
          <span><span className="block serif text-[20px] leading-none text-[#fff2ce]">MineSeek</span><span className="mono text-[9px] uppercase tracking-[.2em] text-[#b7c9bc]">MINECRAFT THE DIRECTORY</span></span>
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1">
          <Link href="/servers" className={`navlink nav-directory ${location.startsWith('/servers')?'active':''}`} data-testid="link-directory">Browse servers</Link>
          <Link href="/submit" className={`navlink hidden sm:block ${location==='/submit'?'active':''}`} data-testid="link-submit-nav">Submit a server</Link>
          <button type="button" className="navlink hidden md:inline-flex" onClick={session ? () => { void signOutUser(); } : openSignIn} data-testid={session ? "button-sign-out" : "button-sign-in"}>{session ? "Sign out" : "Sign in"}</button>
          <Link href="/submit" className={`btn-primary nav-submit ml-2 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline ${location==='/submit'?'current':''}`} data-testid="button-submit-nav">Submit a server <ArrowRight size={15}/></Link>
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
          <div className="flex items-center gap-2"><span className="brand-mark !h-7 !w-7 !rounded-lg"><TorchIcon className="brand-torch-image"/></span><span className="font-semibold text-[#343434]">MineSeek</span></div>
          <p className="mb-0 mt-2">A directory for finding Minecraft servers.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:justify-end">
          <nav aria-label="Footer navigation" className="flex items-center gap-4">
            <Link href="/servers" className="footer-link" data-testid="link-footer-directory">Browse servers</Link>
            <Link href="/submit" className="footer-link" data-testid="link-footer-submit">Submit a server</Link>
          </nav>
          <span className="mono text-xs">MINESEEK</span>
          <p className="minecraft-disclaimer">NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p>
        </div>
      </div>
    </footer>
  </div>;
}
function mapDirectoryRow(row: DirectoryRow): ServerRecord {
  const defaultPort = row.edition === 'Bedrock' ? 19132 : 25565;
  const ip = row.port === defaultPort ? row.address : row.address + ':' + row.port;
  return {
    id: row.id, slug: row.slug, name: row.name, tagline: row.tagline, description: row.description,
    banner: '', ip, address: row.address, port: row.port, edition: row.edition, version: row.version,
    modes: row.game_modes ?? [], online: 0, capacity: 0, status: 'unknown',
    votes: row.votes_count ?? 0, discord: row.discord_url ?? '', region: row.region, featured: false,
  };
}
function useServers(session: AuthSession | null, openSignIn: () => void) {
  const [servers, setServers] = useState<ServerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    loadPublishedServers(session).then(rows => {
      if (!cancelled) setServers(rows.map(mapDirectoryRow));
    }).catch(reason => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : 'The server directory could not be loaded.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [session?.access_token, refreshKey]);
  const reload = () => setRefreshKey(key => key + 1);
  const vote = async (id: string): Promise<string> => {
    if (!session) { openSignIn(); return 'Sign in to vote for this server.'; }
    try {
      const count = await voteForServer(session, id);
      setServers(current => current.map(server => server.id === id ? { ...server, votes: count } : server));
      return 'Vote saved.';
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : '';
      if (/duplicate key|server_votes_server_id_voter_id_key/i.test(message)) return 'You have already voted for this server.';
      return 'Your vote could not be saved. Please try again.';
    }
  };
  const updateStatus = (id: string, status: ServerStatus) => {
    setServers(current => current.map(server => server.id === id ? {
      ...server, status: status.state, online: status.online, capacity: status.max,
    } : server));
  };
  const submit = async (entry: Omit<ServerSubmission, 'owner_id'>) => {
    if (!session) { openSignIn(); throw new Error('Sign in before submitting a server.'); }
    await submitServerListing(session, { ...entry, owner_id: session.user.id });
  };
  return { servers, loading, error, reload, vote, updateStatus, submit };
}
function AppDataBridge({ children }: { children: (data: ReturnType<typeof useServers>) => ReactNode }) {
  const { session, openSignIn } = useAuth();
  const data = useServers(session, openSignIn);
  return <>{children(data)}</>;
}
function DirectoryMessage({ loading, error, onRetry }: { loading: boolean; error: string; onRetry: () => void }) {
  if (loading) return <p className="directory-status" role="status">Loading the shared server directory…</p>;
  if (!error) return null;
  return <div className="directory-error" role="alert"><p>{error}</p><button className="btn-quiet" onClick={onRetry}>Try again</button></div>;
}
function HomePage() {
  return <AppDataBridge>{({ servers, vote, loading, error, reload, updateStatus }) =>
    <CinematicHome servers={servers} vote={vote} loading={loading} error={error} reload={reload} updateStatus={updateStatus}/>
  }</AppDataBridge>;
}

type CinematicHomeProps = {
  servers: ServerRecord[];
  vote: (id: string) => Promise<string>;
  loading: boolean;
  error: string;
  reload: () => void;
  updateStatus: (id: string, status: ServerStatus) => void;
};

function CinematicHome({ servers, vote, loading, error, reload, updateStatus }: CinematicHomeProps) {
  const journeyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [, navigate] = useLocation();
  const [discoveryQuery, setDiscoveryQuery] = useState('');
  const reduceMotion = useReducedMotion();
  const [videoReady, setVideoReady] = useState(false);
  const [posterReady, setPosterReady] = useState(false);
  const worldVideoSrc = import.meta.env.VITE_MINESEEK_WORLD_VIDEO as string | undefined;
  const worldPosterSrc = import.meta.env.VITE_MINESEEK_WORLD_POSTER as string | undefined;
  const { scrollYProgress } = useScroll({
    target: journeyRef,
    offset: ['start start', 'end end'],
  });
  const cameraY = useTransform(scrollYProgress, [0, 1], ['0vh', '-300vh']);
  const cameraScale = useTransform(scrollYProgress, [0, 1], [1, 1.035]);
  const posterY = useTransform(scrollYProgress, [0, 1], ['0%', '-7%']);
  const posterScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.16]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.08, 0.2], [1, 1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.2], [0, -38]);
  const mediaReady = videoReady || posterReady;
  const submitDiscoverySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = discoveryQuery.trim();
    navigate(query ? `/servers?q=${encodeURIComponent(query)}` : '/servers');
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !worldVideoSrc || reduceMotion) return;
    const seekToProgress = (progress: number) => {
      if (document.visibilityState !== 'visible' || !videoReady || video.readyState < 2 || !Number.isFinite(video.duration) || video.duration <= 0) return;
      const nextTime = Math.min(1, Math.max(0, progress)) * video.duration;
      if (Math.abs(video.currentTime - nextTime) > 0.045) {
        video.pause();
        video.currentTime = nextTime;
      }
    };
    const unsubscribe = scrollYProgress.on('change', seekToProgress);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') seekToProgress(scrollYProgress.get());
      else video.pause();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [scrollYProgress, worldVideoSrc, videoReady, reduceMotion]);

  return <main className={`cinematic-home ${mediaReady ? 'cinematic-home-media-ready' : ''}`}>
    <div className="world-journey" ref={journeyRef}>
      <div className="world-sticky">
        <div className="world-video-layer" aria-hidden="true">
          {worldPosterSrc && <motion.img
            className="world-cinematic-poster"
            src={worldPosterSrc}
            alt=""
            draggable={false}
            style={{ y: reduceMotion ? 0 : posterY, scale: reduceMotion ? 1.06 : posterScale }}
            onLoad={() => setPosterReady(true)}
            onError={() => setPosterReady(false)}
          />}
          {worldVideoSrc && !reduceMotion && <video
            ref={videoRef}
            className={`world-cinematic-video ${videoReady ? 'is-ready' : ''}`}
            src={worldVideoSrc}
            poster={worldPosterSrc}
            muted
            playsInline
            preload="metadata"
            tabIndex={-1}
            onLoadedMetadata={() => {
              const video = videoRef.current;
              if (video && Number.isFinite(video.duration) && video.duration > 0) {
                video.currentTime = scrollYProgress.get() * video.duration;
              }
            }}
            onCanPlay={() => setVideoReady(true)}
            onError={() => setVideoReady(false)}
          />}
          <div className="world-video-ambience">
            <div className="world-cloud world-cloud-one" />
            <div className="world-cloud world-cloud-two" />
            <div className="world-fireflies" />
            <div className="world-video-haze" />
          </div>
        </div>
        <motion.div className="world-camera" style={{ y: reduceMotion ? 0 : cameraY, scale: reduceMotion ? 1 : cameraScale }}>
          <section className="world-segment world-castle" aria-label="Castle approach">
            <div className="world-sky"/>
            <div className="world-sun-glow"/>
            <div className="world-cloud world-cloud-one"/>
            <div className="world-cloud world-cloud-two"/>
            <div className="world-mountain world-mountain-back"/>
            <div className="world-mountain world-mountain-front"/>
            <div className="castle-silhouette" aria-hidden="true">
              <div className="castle-wing castle-wing-left"><i/><i/><i/></div>
              <div className="castle-wing castle-wing-right"><i/><i/><i/></div>
              <div className="castle-main"><i/><i/><i/><i/></div>
              <div className="castle-tower castle-tower-left"><b/><b/></div>
              <div className="castle-tower castle-tower-right"><b/><b/></div>
              <div className="castle-keep"><i/><i/><i/></div>
              <div className="castle-gate"><span/></div>
            </div>
            <div className="castle-foreground"/>
            <div className="world-fireflies world-fireflies-high"/>
            <div className="world-vignette"/>
          </section>

          <section className="world-segment world-courtyard" aria-label="Castle courtyard">
            <div className="courtyard-sky"/>
            <div className="courtyard-wall"/>
            <div className="courtyard-tower"/>
            <div className="pine pine-one"/><div className="pine pine-two"/><div className="pine pine-three"/>
            <div className="courtyard-path"/>
            <div className="courtyard-water"><i/><i/><i/></div>
            <div className="courtyard-lantern lantern-one"/><div className="courtyard-lantern lantern-two"/>
            <div className="courtyard-fog"/>
            <div className="world-vignette"/>
          </section>

          <section className="world-segment world-hall" aria-label="Castle interior">
            <div className="hall-stone-wall"/>
            <div className="hall-arch hall-arch-left"/><div className="hall-arch hall-arch-right"/>
            <div className="hall-window"><i/><i/><i/></div>
            <div className="hall-floor"/>
            <div className="hall-light hall-light-one"/><div className="hall-light hall-light-two"/>
            <div className="hall-dust"/>
            <div className="world-vignette"/>
          </section>

          <section className="world-segment world-depths" aria-label="Underground discovery hall">
            <div className="cave-ceiling"/>
            <div className="cave-rock cave-rock-left"/><div className="cave-rock cave-rock-right"/>
            <div className="cave-pool"/>
            <div className="cave-glow cave-glow-one"/><div className="cave-glow cave-glow-two"/>
            <div className="cave-stalactites"><i/><i/><i/><i/><i/></div>
            <div className="world-vignette"/>
          </section>
        <section className="world-discovery" aria-labelledby="world-discovery-title">
          <div className="world-discovery-heading">
            <p className="mono world-eyebrow">BEYOND THE GATE / SERVER DISCOVERY</p>
            <h2 id="world-discovery-title">Find your people.</h2>
            <p>Explore communities built around the way you love to play.</p>
          </div>
          <div className="world-discovery-toolbar">
            <span className="world-live-indicator"><i/> COMMUNITY WORLDS</span>
            <form className="world-discovery-search" onSubmit={submitDiscoverySearch} role="search">
              <Search size={16} aria-hidden="true"/>
              <input aria-label="Search Minecraft servers" value={discoveryQuery} onChange={event => setDiscoveryQuery(event.target.value)} placeholder="Search servers or game modes" maxLength={80}/>
              <button type="submit" aria-label="Search servers"><ArrowRight size={16}/></button>
            </form>
            <Link href="/servers" className="world-all-servers">Browse all servers <ArrowRight size={15}/></Link>
          </div>
          <DirectoryMessage loading={loading} error={error} onRetry={reload}/>
          {!loading && !error && (servers.length > 0
            ? <div className="world-server-grid">{servers.slice(0, 3).map(server =>
                <ServerCard key={server.id} server={server} onVote={vote} onStatus={updateStatus}/>
              )}</div>
            : <div className="world-empty">
                <p className="mono">THE HALL IS QUIET</p>
                <h3>Your next server starts here.</h3>
                <p>There are no published listings yet. Be one of the first to add a community.</p>
                <Link href="/submit" className="world-cta world-cta-small">Submit a server <ArrowRight size={15}/></Link>
              </div>
          )}
        </section>

        <div className="world-end-note">
          <p className="mono">THE WORLD IS BIGGER TOGETHER</p>
          <Link href="/submit">Bring your server to MineSeek <ArrowRight size={15}/></Link>
        </div>
        </motion.div>

        <motion.div className="world-intro" style={{ opacity: reduceMotion ? 1 : introOpacity, y: reduceMotion ? 0 : introY }}>
          <div className="world-intro-copy">
            <p className="mono world-eyebrow">MINESEEK <span/> THE MINECRAFT SERVER ATLAS</p>
            <h1>Find your next<br/><em>world to call home.</em></h1>
            <p className="world-intro-description">A better way to discover the Minecraft communities worth joining.</p>
            <Link href="/servers" className="world-cta" data-testid="button-explore-servers">Explore servers <ArrowRight size={17}/></Link>
          </div>
          <div className="world-scroll-hint"><span className="world-scroll-line"/>SCROLL TO EXPLORE</div>
        </motion.div>

        <div className="world-top-shade"/>
        <div className="world-bottom-shade"/>
        <div className="world-grain"/>
        <div className="world-chapter-label">01 <span>THE KEEP</span></div>


      </div>
    </div>
    <section className="world-afterword">
      <div className="shell">
        <p className="mono">KEEP EXPLORING</p>
        <h2>There is a world for every kind of player.</h2>
        <Link href="/servers" className="world-afterword-link">Open the full directory <ArrowRight size={16}/></Link>
      </div>
    </section>
  </main>;
}

type StatusHookResult = { status: ServerStatus; ref: React.RefObject<HTMLElement | null> };
const liveStatusCache = new Map<string, { savedAt: number; status: ServerStatus }>();
function useLiveStatus(server: ServerRecord, onStatus?: (id: string, status: ServerStatus) => void, immediate = false): StatusHookResult {
  const ref = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<ServerStatus>(() => {
    const cached = liveStatusCache.get(server.id);
    return cached && Date.now() - cached.savedAt < 60_000 ? cached.status : { state: 'unknown', online: 0, max: 0, version: null };
  });
  const onStatusRef = useRef(onStatus);
  onStatusRef.current = onStatus;
  useEffect(() => {
    const cached = liveStatusCache.get(server.id);
    if (cached && Date.now() - cached.savedAt < 60_000) {
      setStatus(cached.status); onStatusRef.current?.(server.id, cached.status); return;
    }
    let cancelled = false;
    const check = async () => {
      setStatus({ state: 'checking', online: 0, max: 0, version: null });
      const query = new URLSearchParams({ address: server.address, port: String(server.port), edition: server.edition });
      try {
        const response = await fetch(`/api/server-status?${query}`);
        if (!response.ok) throw new Error('Status unavailable');
        const result = await response.json() as { online: boolean; players: number; max: number; version: string | null };
        if (cancelled) return;
        const next: ServerStatus = { state: result.online ? 'online' : 'offline', online: result.players, max: result.max, version: result.version };
        liveStatusCache.set(server.id, { savedAt: Date.now(), status: next });
        setStatus(next); onStatusRef.current?.(server.id, next);
      } catch {
        if (cancelled) return;
        const next: ServerStatus = { state: 'unavailable', online: 0, max: 0, version: null };
        liveStatusCache.set(server.id, { savedAt: Date.now(), status: next });
        setStatus(next); onStatusRef.current?.(server.id, next);
      }
    };
    if (immediate || typeof IntersectionObserver === 'undefined') { void check(); return () => { cancelled = true; }; }
    const node = ref.current;
    if (!node) return () => { cancelled = true; };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); void check(); }
    }, { rootMargin: '120px' });
    observer.observe(node);
    return () => { cancelled = true; observer.disconnect(); };
  }, [server.id, server.address, server.port, server.edition, immediate]);
  return { status, ref };
}
function statusLabel(status: ServerStatus) {
  if (status.state === 'checking') return 'Checking live status…';
  if (status.state === 'online') return `Online · ${status.online}/${status.max}`;
  if (status.state === 'offline') return 'Offline';
  if (status.state === 'unavailable') return 'Status unavailable';
  return 'Live status not checked';
}
function ServerCard({server,onVote,onStatus}:{server:ServerRecord;onVote:(id:string)=>Promise<string>;onStatus:(id:string,status:ServerStatus)=>void}) {
  const [copied,setCopied]=useState(false); const [voteMessage,setVoteMessage]=useState('');
  const { status, ref } = useLiveStatus(server,onStatus);
  const copy=async()=>{ try{await navigator.clipboard.writeText(server.ip);setCopied(true);window.setTimeout(()=>setCopied(false),1600);}catch{setCopied(false);} };
  const vote=async()=>{setVoteMessage(await onVote(server.id));};
  return <article ref={ref} className="server-card surface-card overflow-hidden rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5]" data-testid={`card-server-${server.id}`}>
    <Link href={`/servers/${server.slug}`} className="server-banner-link relative block h-[170px] overflow-hidden no-underline" data-testid={`link-profile-${server.id}`}><div className="server-voxel-art" aria-hidden="true"><PixelBlock material="grass" className="banner-cube banner-cube-grass"/><PixelBlock material="diamond" className="banner-cube banner-cube-diamond"/><PixelBlock material="obsidian" className="banner-cube banner-cube-obsidian"/></div><div className="server-banner-shade"/>{server.featured&&<span className="absolute left-3 top-3 rounded-full border border-[#f0cd84]/35 bg-[#313131]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.13em] text-[#f3d895]">Featured</span>}<span className="absolute bottom-3 left-4 serif text-[25px] text-white">{server.name}</span></Link>
    <div className="p-4">
      <p className="mb-2 text-sm font-semibold leading-5 text-[#4d4d4d]">{server.tagline}</p>
      <div className="mb-3 flex flex-wrap gap-1.5">{server.modes.slice(0,3).map(mode=><span key={mode} className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#e8eee4] px-3 py-1 text-[11px] font-semibold text-[#545454]">{mode}</span>)}<span className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#f0e9da] px-3 py-1 text-[11px] font-medium text-[#896732]">{server.edition} {server.version}</span></div>
      <p className="mb-4 line-clamp-2 min-h-[40px] text-xs leading-5 text-[#59665e]">{server.description}</p>
    </div>
    <div className="card-footer border-t border-[#e7e4da] px-3 py-2">
      <button className="card-copy inline-flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-2 text-[11px] font-medium text-[#5e5e5e] transition" onClick={copy} data-testid={`button-copy-${server.id}`} aria-label={`Copy ${server.name} IP`} title={server.ip}>
        <span className="mono min-w-0 truncate" aria-live="polite">{copied?'Copied':server.ip}</span>{copied?<Check size={14} className="shrink-0 text-[#6d6d6d}"/>:<Copy size={13} className="shrink-0"/>}
      </button>
      <span className={`card-online status-${status.state} inline-flex min-h-9 items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#56645b]`} title="Live status checked through the Minecraft status API" aria-live="polite"><i className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#8d8d8d]"/>{statusLabel(status)}</span>
      <button onClick={()=>{void vote();}} className="card-vote inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#946526] transition" data-testid={`button-vote-${server.id}`} aria-label={`Vote for ${server.name}`}><Vote size={14}/>{server.votes}</button>
      {server.discord && <a href={server.discord} target="_blank" rel="noreferrer" className="card-discord inline-flex min-h-9 items-center justify-center gap-1 rounded-lg px-2 text-xs font-bold text-[#525252] no-underline transition" data-testid={`link-discord-${server.id}`}>Discord <ArrowRight size={12}/></a>}
      {voteMessage && <span className="vote-result" role="status">{voteMessage}</span>}
    </div>
  </article>;
}
function DirectoryPage() {
  return <AppDataBridge>{({servers,vote,loading,error,reload,updateStatus})=><DirectoryContent servers={servers} vote={vote} loading={loading} error={error} reload={reload} onStatus={updateStatus}/>}</AppDataBridge>;
}
function DirectoryContent({servers,vote,loading,error,reload,onStatus}:{servers:ServerRecord[];vote:(id:string)=>Promise<string>;loading:boolean;error:string;reload:()=>void;onStatus:(id:string,status:ServerStatus)=>void}) {
  const [query,setQuery]=useState(()=>new URLSearchParams(window.location.search).get('q') ?? ''); const [mode,setMode]=useState('All modes'); const [version,setVersion]=useState('All versions'); const [sort,setSort]=useState('popular');
  const versions=useMemo(()=>Array.from(new Set(servers.map(s=>s.version))).sort((a,b)=>b.localeCompare(a)),[servers]);
  const modes=useMemo(()=>Array.from(new Set(servers.flatMap(s=>s.modes))).sort(),[servers]);
  const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return servers.filter(s=>(!q||[s.name,s.description,s.tagline,s.ip,...s.modes].join(' ').toLowerCase().includes(q))&&(mode==='All modes'||s.modes.includes(mode))&&(version==='All versions'||s.version===version)).sort((a,b)=>sort==='popular'?b.votes-a.votes:sort==='online'?b.online-a.online:a.name.localeCompare(b.name));},[servers,query,mode,version,sort]);
  const clear=()=>{setQuery('');setMode('All modes');setVersion('All versions');setSort('popular');};
  return <main className="shell min-h-[65vh] pt-10">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">SERVER DIRECTORY</p><h1 className="serif m-0 text-4xl text-[#343434] sm:text-5xl">Browse Minecraft servers.</h1><p className="mb-0 mt-3 text-[#68776e]">Search by server name, game mode, or Minecraft version.</p></div><span className="result-count mono rounded-full border border-[#d9d7cc] bg-[#f1efe6] px-3 py-2 text-xs text-[#5b5b5b]" data-testid="text-server-count">{filtered.length} {filtered.length===1?'server':'servers'} to explore</span></div>
    <div className="surface-card filter-panel mb-7 rounded-2xl border border-[#d9d7cc] bg-[#f3f1e8] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_1fr]">
        <label className="filter-label" htmlFor="server-search">Search listings<div className="relative mt-1.5"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#657369]"/><input id="server-search" className="field search-field" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, game mode, or address" data-testid="input-server-search"/></div></label>
        <label className="filter-label" htmlFor="server-mode">Game mode<select id="server-mode" className="field mt-1.5" value={mode} onChange={e=>setMode(e.target.value)} aria-label="Filter by game mode" data-testid="select-mode"><option>All modes</option>{modes.map(m=><option key={m}>{m}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-version">Minecraft version<select id="server-version" className="field mt-1.5" value={version} onChange={e=>setVersion(e.target.value)} aria-label="Filter by Minecraft version" data-testid="select-version"><option>All versions</option>{versions.map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="filter-label" htmlFor="server-sort">Sort by<select id="server-sort" className="field mt-1.5" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort servers" data-testid="select-sort"><option value="popular">Most voted</option><option value="online">Most players</option><option value="name">Name A–Z</option></select></label>
      </div>
      {(query||mode!=='All modes'||version!=='All versions')&&<button onClick={clear} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#617267] hover:text-[#a77532]" data-testid="button-clear-filters"><X size={13}/> Clear filters</button>}
    </div>
    {loading || error ? <DirectoryMessage loading={loading} error={error} onRetry={reload}/> : filtered.length ? <div className="server-grid grid gap-5 pb-8 md:grid-cols-2 lg:grid-cols-3">{filtered.map(server=><ServerCard key={server.id} server={server} onVote={vote} onStatus={onStatus}/>)}</div>:
      <div className="mb-10 rounded-2xl border border-dashed border-[#c8cfc2] bg-[#f3f1e8] px-6 py-16 text-center" data-testid="empty-servers"><span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#e1e9dc] text-[#666666]"><Search size={20}/></span><h2 className="serif mb-2 text-2xl text-[#343434]">No servers match your search.</h2>{servers.length===0 ? <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">No server has been approved for the shared directory yet.</p><Link href="/submit" className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold no-underline">Submit a server <ArrowRight size={15}/></Link></> : <><p className="mx-auto mb-5 max-w-sm text-sm text-[#6c7a70]">Try a different search or remove one of the filters.</p><button onClick={clear} className="btn-primary rounded-lg px-4 py-2.5 text-sm font-bold" data-testid="button-reset-search">Reset search</button></>}</div>}
  </main>;
}
function ProfilePage() {
  const {slug}=useParams<{slug:string}>(); return <AppDataBridge>{({servers,vote,loading,error,reload,updateStatus})=>{const server=servers.find(s=>s.slug===slug); return server?<ProfileContent key={server.id} server={server} onVote={vote} onStatus={updateStatus}/>:loading||error?<DirectoryMessage loading={loading} error={error} onRetry={reload}/>:<NotFound/>;}}</AppDataBridge>;
}
function ProfileContent({server,onVote,onStatus}:{server:ServerRecord;onVote:(id:string)=>Promise<string>;onStatus:(id:string,status:ServerStatus)=>void}) {
  const [copied,setCopied]=useState(false); const [voteMessage,setVoteMessage]=useState('');
  const {status,ref}=useLiveStatus(server,onStatus,true);
  const copy=async()=>{try{await navigator.clipboard.writeText(server.ip);setCopied(true);window.setTimeout(()=>setCopied(false),1800);}catch{setCopied(false);}};
  return <main ref={ref} className="shell min-h-[60vh] pt-7">
    <div className="mb-5 flex items-center gap-2 text-sm text-[#56645b]"><Link href="/servers" className="text-[#646464] no-underline hover:underline" data-testid="link-breadcrumb-directory">Servers</Link><ChevronRight size={14}/><span>{server.name}</span></div>
    <div className="profile-hero relative h-[240px] overflow-hidden rounded-2xl sm:h-[350px]"><div className="profile-voxel-art" aria-hidden="true"><PixelBlock material="grass" className="banner-cube banner-cube-grass"/><PixelBlock material="diamond" className="banner-cube banner-cube-diamond"/><PixelBlock material="obsidian" className="banner-cube banner-cube-obsidian"/></div><div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e]/95 via-[#0e0e0e]/35 to-transparent"/><div className="absolute bottom-6 left-6 right-6 text-[#fff7e4] sm:bottom-8 sm:left-9"><span className="mono mb-2 inline-block rounded-full border border-[#eed28f]/30 bg-[#262626]/70 px-3 py-1 text-[10px] uppercase tracking-[.16em] text-[#f1d58f]">{server.region} · {server.edition} {server.version}</span><h1 className="serif m-0 text-4xl sm:text-6xl">{server.name}</h1><p className="mb-0 mt-2 text-base text-[#e2e8da]">{server.tagline}</p></div></div>
    <div className="detail-layout grid gap-6 py-7 lg:grid-cols-[1fr_330px]">
      <section className="detail-copy surface-card rounded-2xl border border-[#d9d7cc] bg-[#fbfaf5] p-6 sm:p-8"><p className="mono mb-3 text-[11px] uppercase tracking-[.16em] text-[#a77532]">SERVER DESCRIPTION</p><h2 className="serif mb-4 text-3xl text-[#343434]">About {server.name}</h2><p className="m-0 max-w-2xl whitespace-pre-line text-[15px] leading-7 text-[#636363]">{server.description}</p><div className="mt-7 flex flex-wrap gap-2">{server.modes.map(m=><span key={m} className="mode-chip inline-flex min-h-9 items-center rounded-full bg-[#e7eee3] px-3 py-1.5 text-xs font-semibold text-[#535353]">{m}</span>)}</div><div className="mt-8 border-t border-[#e5e2d8] pt-5"><h3 className="mb-2 font-bold text-[#3e3e3e]">Listing information</h3><p className="m-0 text-sm leading-6 text-[#5c6c62]">Server information is supplied by the listing owner. Check the details and community rules before joining.</p></div></section>
      <aside className="detail-aside surface-card h-fit rounded-2xl border border-[#d9d7cc] bg-[#f1efe6] p-5">
        <div className="mb-4 flex items-center justify-between"><span className="mono text-[11px] uppercase tracking-[.13em] text-[#6c7a70]">SERVER INFORMATION</span><span className={`rounded-full bg-[#e0ebdc] px-2.5 py-1 text-[10px] font-bold text-[#575757] status-${status.state}`}>{status.state === 'online' ? 'LIVE STATUS' : status.state === 'offline' ? 'OFFLINE' : status.state === 'checking' ? 'CHECKING' : 'STATUS UNKNOWN'}</span></div>
         <div className="address-box surface-card mb-4 rounded-xl border border-[#d9d7cc] bg-[#fbfaf5] p-4"><div className="mb-2 flex items-center justify-between text-xs text-[#56645b]"><span>Address</span><Copy size={14}/></div><p className="mono mb-3 break-all text-sm text-[#373737]" data-testid="text-server-ip">{server.ip}</p><button onClick={copy} className="btn-quiet flex min-h-9 w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold" data-testid="button-copy-server-ip">{copied?<><Check size={15}/> Copied</>:<><Copy size={15}/> Copy server address</>}</button></div>
         <div className="grid grid-cols-2 gap-3"><div className="detail-stat rounded-xl bg-[#e5ebdf] p-3"><span className="mb-1 block text-[11px] text-[#5b6b61]">Player count</span><span className="inline-flex items-center gap-1.5 font-bold text-[#474747]"><i className="h-2 w-2 rounded-full bg-[#888888]"/>{status.state === 'online' ? status.online : '—'} <span className="font-normal text-[#5f6b62]">/ {status.state === 'online' ? status.max : '—'}</span></span><span className="mt-1 block text-[10px] text-[#56645b]">{status.state === 'online' && status.version ? status.version : statusLabel(status)}</span></div><div className="detail-stat rounded-xl bg-[#f0e6d2] p-3"><span className="mb-1 block text-[11px] text-[#6f624a]">Votes</span><span className="font-bold text-[#966a2c]" data-testid="text-votes">{server.votes.toLocaleString()}</span><button onClick={async()=>setVoteMessage(await onVote(server.id))} className="mt-1 flex items-center gap-1 text-[11px] font-bold text-[#83591f] hover:underline" data-testid="button-vote-server"><Vote size={13}/> Vote for this server</button>{voteMessage&&<span className="vote-result" role="status">{voteMessage}</span>}</div></div>
        <a href={server.discord} target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#424242] px-4 py-3 text-sm font-bold text-[#f8f3e5] no-underline transition hover:bg-[#333333]" data-testid="link-server-discord">Visit community Discord <ArrowRight size={15}/></a>
        <p className="mb-0 mt-3 text-center text-[10px] leading-4 text-[#56645b]">Live player data is refreshed on demand. Votes are limited to one per account.</p>
      </aside>
    </div>
  </main>;
}
function SubmitPage() {
  return <AppDataBridge>{({submit})=><SubmitContent onSubmit={submit}/>}</AppDataBridge>;
}
function SubmitContent({onSubmit}:{onSubmit:(entry:Omit<ServerSubmission,'owner_id'>)=>Promise<void>}) {
  const {session,ready,openSignIn}=useAuth();
  const [success,setSuccess]=useState(false); const [error,setError]=useState('');
  const [values,setValues]=useState({name:'',tagline:'',description:'',ip:'',version:'26.3',edition:'Java' as 'Java'|'Bedrock',modes:'Survival',region:'Europe',discord:''});
  const update=(key:keyof typeof values,value:string)=>setValues(v=>({...v,[key]:value}));
  const submit=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();setError('');
    const name=values.name.trim();const tagline=values.tagline.trim();const description=values.description.trim();
    const modes=Array.from(new Set(values.modes.split(',').map(mode=>mode.trim()).filter(Boolean)));
    const discord=values.discord.trim();
    if(name.length<2||name.length>64){setError('Server name must be between 2 and 64 characters.');return;}
    if(tagline.length<2||tagline.length>100){setError('Short description must be between 2 and 100 characters.');return;}
    if(description.length<30){setError('Add at least 30 characters about your server.');return;}
    if(!modes.length||modes.length>8||modes.some(mode=>mode.length>30)){setError('Enter up to eight game modes, separated with commas.');return;}
    let parsedAddress;
    try{parsedAddress=parseServerAddress(values.ip,values.edition);}catch(reason){setError(reason instanceof Error?reason.message:'Enter a valid server address.');return;}
    let discordUrl:string|null=null;
    if(discord){
      try{const parsed=new URL(discord);const valid=parsed.protocol==='https:'&&((parsed.hostname==='discord.gg'&&parsed.pathname.length>1)||(parsed.hostname==='discord.com'&&parsed.pathname.startsWith('/invite/')));if(!valid)throw new Error();discordUrl=parsed.toString();}
      catch{setError('Use a valid invite link from discord.gg or discord.com/invite.');return;}
    }
    if(!session){openSignIn();return;}
    try{
      await onSubmit({name,tagline,description,address:parsedAddress.address,port:parsedAddress.port,edition:values.edition,version:values.version,region:values.region,game_modes:modes,discord_url:discordUrl});
      setSuccess(true);
    }catch(reason){setError(reason instanceof Error?reason.message:'The listing could not be submitted. Please try again.');}
  };
  if(!ready)return <main className="shell min-h-[60vh] py-12"><p className="directory-status" role="status">Checking your sign-in…</p></main>;
  if(!session)return <main className="shell min-h-[60vh] py-12"><section className="auth-required surface-card mx-auto max-w-[650px] rounded-2xl border p-8 text-center sm:p-12"><p className="mono mb-2 text-[11px] uppercase tracking-[.18em]">SUBMIT A SERVER</p><h1 className="serif mb-3 text-4xl">List your server.</h1><p className="mx-auto mb-6 max-w-md">Sign in with email to send a listing for review. Published listings appear in the shared directory for everyone.</p><button type="button" onClick={openSignIn} className="btn-primary inline-flex items-center gap-2 px-5 py-3 font-bold">Sign in to continue <ArrowRight size={16}/></button></section></main>;
  if(success)return <main className="shell min-h-[60vh] py-12"><div className="success-paper mx-auto max-w-[650px] rounded-2xl border border-[#d7dece] bg-[#f7f6ef] px-6 py-12 text-center sm:px-12" data-testid="status-submission-success"><span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-[#dfead9] text-[#636363]"><Check size={26}/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em]">SUBMISSION RECEIVED</p><h1 className="serif mb-3 text-4xl">Your server is in review.</h1><p className="mx-auto mb-7 max-w-md text-sm leading-6">We saved the listing to MineSeek. It will appear in the shared directory after review.</p><div className="flex flex-wrap justify-center gap-3"><Link href="/servers" className="btn-primary rounded-lg px-5 py-3 text-sm font-bold no-underline" data-testid="button-view-directory">Return to the directory</Link><button onClick={()=>{setSuccess(false);setValues({name:'',tagline:'',description:'',ip:'',version:'26.3',edition:'Java',modes:'Survival',region:'Europe',discord:''});}} className="btn-quiet rounded-lg px-5 py-3 text-sm font-bold" data-testid="button-submit-another">Submit another listing</button></div></div></main>;
  return <main className="shell min-h-[60vh] py-10">
    <div className="mx-auto max-w-[850px]"><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">SUBMIT A SERVER</p><h1 className="serif mb-3 text-4xl sm:text-5xl">Add your server.</h1><p className="mb-8 max-w-xl leading-6">Your listing will be sent for review before it becomes public.</p>
      <form onSubmit={submit} className="grid gap-7 lg:grid-cols-[1fr_270px]" data-testid="form-submit-server">
        <div className="form-paper surface-card rounded-2xl border p-5 sm:p-7">
          <h2 className="serif mb-5 text-2xl">Server details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold sm:col-span-2">Server name <span>*</span><input required minLength={2} maxLength={64} className="field mt-1.5" value={values.name} onChange={e=>update('name',e.target.value)} placeholder="The name players will remember" data-testid="input-server-name"/></label>
            <label className="text-sm font-semibold sm:col-span-2">Short description <span>*</span><input required minLength={2} maxLength={100} className="field mt-1.5" value={values.tagline} onChange={e=>update('tagline',e.target.value)} placeholder="What should players know at a glance?" data-testid="input-server-tagline"/></label>
            <label className="text-sm font-semibold sm:col-span-2">About your server <span>*</span><textarea required minLength={30} maxLength={700} rows={5} className="field mt-1.5 resize-y" value={values.description} onChange={e=>update('description',e.target.value)} placeholder="Describe the game modes, features, rules, and community." data-testid="input-server-description"/><span className="mt-1 block text-right text-[11px] font-normal">{values.description.length}/700</span></label>
            <label className="text-sm font-semibold sm:col-span-2">Minecraft server address <span>*</span><input required className="field mono mt-1.5" value={values.ip} onChange={e=>update('ip',e.target.value)} placeholder={values.edition==='Bedrock'?'play.yourserver.net:19132':'play.yourserver.net'} data-testid="input-server-ip"/><span className="mt-1 block text-[11px] font-normal">Use a public hostname or IP address. Add a port only when it differs from the default.</span></label>
            <label className="text-sm font-semibold">Edition <span>*</span><select required className="field mt-1.5" value={values.edition} onChange={e=>{const edition=e.target.value as 'Java'|'Bedrock';setValues(v=>({...v,edition,version:edition==='Java'?'26.3':'1.21.4'}));}} data-testid="select-server-edition"><option>Java</option><option>Bedrock</option></select></label>
            <label className="text-sm font-semibold">Minecraft version <span>*</span><select required className="field mt-1.5" value={values.version} onChange={e=>update('version',e.target.value)} data-testid="select-server-version">{values.edition==='Java'?['26.3','26.2','26.1','1.21.11','1.21.10','1.21.4']:['1.21.4','1.21.1','1.20.80','1.20.70','1.20.6'].map(v=><option key={v}>{v}</option>)}</select></label>
            <label className="text-sm font-semibold">Region <span>*</span><select required className="field mt-1.5" value={values.region} onChange={e=>update('region',e.target.value)} data-testid="select-server-region">{['Europe','North America','Oceania','Asia','South America','Africa'].map(r=><option key={r}>{r}</option>)}</select></label>
            <label className="text-sm font-semibold sm:col-span-2">Game modes <span>*</span><input required className="field mt-1.5" value={values.modes} onChange={e=>update('modes',e.target.value)} placeholder="Survival, Creative (separate with commas)" data-testid="input-server-modes"/></label>
            <label className="text-sm font-semibold sm:col-span-2">Discord invite link<input className="field mt-1.5" value={values.discord} onChange={e=>update('discord',e.target.value)} placeholder="https://discord.gg/your-invite" data-testid="input-server-discord"/></label>
          </div>
          {error&&<p role="alert" className="mt-4 rounded-lg border px-4 py-3 text-sm" data-testid="status-submit-error">{error}</p>}
          <button type="submit" className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 px-5 py-3 font-bold sm:w-auto" data-testid="button-submit-form">Submit for review <ArrowRight size={16}/></button>
        </div>
        <aside className="submit-aside surface-card h-fit rounded-2xl border p-5"><div className="mb-3 flex items-center gap-2"><ShieldCheck size={18}/><h3 className="m-0 text-sm font-bold">Before you submit</h3></div><ul className="m-0 space-y-3 pl-5 text-sm leading-5"><li>Use an address players can reach from the public internet.</li><li>Include accurate details about your server and community.</li><li>Listings are reviewed before they appear publicly.</li></ul><div className="mt-5 rounded-xl p-3 text-xs leading-5">Player status is checked live. Vote totals are shared across visitors.</div></aside>
      </form>
    </div>
  </main>;
}
function NotFound(){return <main className="shell grid min-h-[60vh] place-items-center py-14 text-center"><div><span className="notfound-mark mx-auto mb-4 grid h-12 w-12 place-items-center rounded-lg"><TorchIcon className="notfound-torch-image"/></span><p className="mono mb-2 text-[11px] uppercase tracking-[.18em] text-[#a77532]">PAGE NOT FOUND</p><h1 className="serif mb-3 text-4xl text-[#343434]">This page is unavailable.</h1><p className="mb-6 text-[#68776e]">The address may be incorrect, or this listing may no longer exist.</p><Link href="/servers" className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 font-bold no-underline" data-testid="link-return-directory">Back to servers <ArrowRight size={16}/></Link></div></main>}
function App() {
  return <AuthProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><AppShell/></WouterRouter></AuthProvider>;
}
export default App;
