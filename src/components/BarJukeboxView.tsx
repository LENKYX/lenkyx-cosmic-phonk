// 🍻 MORRO GOLD — Jukebox de Bar (v127): uma página só, música sem anúncio!
// Abre com paisagens bonitas, busca qualquer música/artista/estilo e ao tocar
// uma música mostra o artista + suas músicas + playlists.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search, Play, Pause, X, Music2, ListMusic, Disc3, Sparkles, ChevronRight } from 'lucide-react';
import type { Track, WorldCuratedPlaylist, WorldArtistProfile, WorldSearchPayload } from '../types';
import { searchWorldMusic, getWorldTrending, FALLBACK_CURATED_PLAYLISTS } from '../utils/worldMusic';

interface BarJukeboxProps {
  catalogTracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (t: Track, queue?: Track[]) => void;
  onToast: (msg: string) => void;
}

const PAISAGENS = ['/paisagem-1.jpg', '/paisagem-2.jpg'];

function LinhaMusica({ t, tocando, aoTocar }: { t: Track; tocando: boolean; aoTocar: () => void }) {
  return (
    <button
      onClick={aoTocar}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition-all duration-200 min-h-[58px] ${tocando
        ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/15 to-violet-500/20 border border-cyan-300/50 shadow-[0_0_24px_rgba(34,211,238,0.25)]'
        : 'bg-white/[0.045] hover:bg-white/[0.09] border border-white/10 hover:border-cyan-300/30'}`}
    >
      <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tocando ? 'bg-gradient-to-br from-cyan-400 to-violet-500 text-black' : 'bg-white/10 text-cyan-300'}`}>
        {tocando ? <Disc3 size={20} className="animate-spin" style={{ animationDuration: '3s' }} /> : <Play size={18} />}
      </span>
      <span className="flex-1 min-w-0">
        <span className={`block font-bold truncate text-[15px] ${tocando ? 'text-cyan-200' : 'text-white'}`}>{t.title}</span>
        <span className="block truncate text-[12px] text-white/60">{t.artist || t.album || 'MORRO GOLD'}</span>
      </span>
      <ChevronRight size={18} className="text-white/30 shrink-0" />
    </button>
  );
}

function CardPlaylist({ p, aoAbrir }: { p: WorldCuratedPlaylist; aoAbrir: () => void }) {
  return (
    <button
      onClick={aoAbrir}
      className="text-left rounded-3xl p-4 border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] hover:border-violet-300/40 transition-all duration-200 min-h-[58px]"
    >
      <div className="flex items-center gap-3">
        <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/60 to-cyan-500/50 flex items-center justify-center text-2xl shrink-0">{p.emoji || '🎵'}</span>
        <span className="flex-1 min-w-0">
          <span className="block font-black text-white text-[15px] truncate">{p.title}</span>
          <span className="block text-[11px] text-white/60 truncate">{p.subtitle || p.era}</span>
        </span>
        <ChevronRight size={18} className="text-violet-300 shrink-0" />
      </div>
    </button>
  );
}

export default function BarJukeboxView({ catalogTracks, currentTrack, isPlaying, onPlayTrack, onToast }: BarJukeboxProps) {
  const [query, setQuery] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [resultado, setResultado] = useState<WorldSearchPayload | null>(null);
  const [artista, setArtista] = useState<{ perfil: WorldArtistProfile | null; musicas: Track[]; playlists: WorldCuratedPlaylist[]; nome: string } | null>(null);
  const [trending, setTrending] = useState<WorldSearchPayload | null>(null);
  const [paisagem, setPaisagem] = useState(0);
  const artistaRef = useRef<HTMLDivElement | null>(null);

  // 🏞️ paisagens bonitas alternando sozinhas!
  useEffect(() => {
    const id = window.setInterval(() => setPaisagem((p) => (p + 1) % PAISAGENS.length), 9000);
    return () => window.clearInterval(id);
  }, []);

  // 🔥 carrega o que está em alta ao abrir
  useEffect(() => {
    let vivo = true;
    getWorldTrending()
      .then((r) => { if (vivo && r && (r.tracks?.length || r.playlists?.length)) setTrending(r); })
      .catch(() => undefined);
    return () => { vivo = false; };
  }, []);

  const buscar = useCallback(async (q: string, silencioso = false) => {
    const termo = q.trim();
    if (!termo) return;
    if (!silencioso) setBuscando(true);
    try {
      const r = await searchWorldMusic(termo);
      setResultado(r);
      setArtista(null);
    } catch {
      if (!silencioso) onToast('😕 Não deu pra buscar agora — tente de novo!');
    } finally {
      if (!silencioso) setBuscando(false);
    }
  }, [onToast]);

  // 🎤 clicar numa música: toca E abre o artista com suas músicas e playlists!
  const tocarEAbrirArtista = useCallback((t: Track, fila: Track[]) => {
    onPlayTrack(t, fila.length ? fila : [t]);
    const nome = (t.artist || '').trim() || t.title.split(' - ')[0].trim();
    if (!nome) return;
    setArtista({ perfil: null, musicas: [], playlists: [], nome });
    artistaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    searchWorldMusic(nome)
      .then((r) => setArtista({ perfil: r.artistProfile, musicas: r.tracks || [], playlists: r.playlists || [], nome }))
      .catch(() => setArtista((a) => a ? { ...a, musicas: [], playlists: [] } : a));
  }, [onPlayTrack]);

  const filaAtual = resultado?.tracks?.length ? resultado.tracks : trending?.tracks?.length ? trending.tracks : catalogTracks;

  return (
    <div className="space-y-10">

      {/* ============ 🏞️ HERO: PAISAGENS BONITAS! ============ */}
      <section className="relative rounded-[28px] overflow-hidden border border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-0">
          {PAISAGENS.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              aria-hidden
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-[2500ms]"
              style={{ opacity: paisagem === i ? 1 : 0, animation: 'mg-kenburns 22s ease-in-out infinite alternate' }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#05080f]/45 to-[#05080f]/25" />
          <div className="absolute inset-0 mg24k-aurora opacity-70" />
        </div>
        <div className="relative z-10 px-6 pt-12 pb-10 sm:px-10 sm:pt-16 sm:pb-14 text-center">
          <p className="text-[11px] sm:text-xs font-black tracking-[0.35em] text-cyan-300/95 drop-shadow-[0_2px_12px_rgba(34,211,238,0.6)]">🍻 FEITO PRO SEU BAR</p>
          <h1 className="mt-3 text-4xl sm:text-6xl font-black text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.8)]">
            MORRO <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-300">GOLD</span>
          </h1>
          <p className="mt-3 text-sm sm:text-lg text-white/90 font-semibold drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
            Música boa, <span className="text-cyan-300 font-black">sem anúncio</span>, do jeito que a galera pede! 🎶
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-white/70">
            <span className="px-3 py-1.5 rounded-full bg-black/35 border border-white/15 backdrop-blur">🎵 Tocando agora</span>
            <span className="px-3 py-1.5 rounded-full bg-black/35 border border-white/15 backdrop-blur">✨ Todos os estilos</span>
            <span className="px-3 py-1.5 rounded-full bg-black/35 border border-white/15 backdrop-blur">🎤 Artistas & Playlists</span>
          </div>
        </div>
      </section>

      {/* ============ 🔍 BUSCA: QUALQUER MÚSICA! ============ */}
      <section>
        <form
          onSubmit={(e) => { e.preventDefault(); void buscar(query); }}
          className="flex gap-2"
        >
          <div className="flex-1 flex items-center gap-3 bg-white/[0.06] border border-white/15 rounded-2xl px-4 min-h-[58px] focus-within:border-cyan-300/60 transition-colors">
            <Search size={20} className="text-cyan-300 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Toque qualquer música, artista ou estilo..."
              aria-label="Buscar música"
              className="flex-1 bg-transparent outline-none text-white text-[16px] font-semibold placeholder:text-white/45"
            />
          </div>
          <button
            type="submit"
            disabled={buscando}
            className="px-6 rounded-2xl bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400 text-[#05080f] font-black text-[16px] min-h-[58px] disabled:opacity-60 active:scale-[0.97] transition-transform shadow-[0_10px_30px_rgba(34,211,238,0.3)]"
          >
            {buscando ? '🔎' : 'Buscar'}
          </button>
        </form>
      </section>

      {/* ============ 🎤 PAINEL DO ARTISTA (abre ao tocar!) ============ */}
      {artista && (
        <section ref={artistaRef} className="rounded-[26px] border border-violet-300/30 bg-gradient-to-b from-violet-500/15 via-white/[0.05] to-white/[0.03] overflow-hidden">
          <div className="flex items-center gap-4 p-5">
            {artista.perfil?.photoUrl ? (
              <img src={artista.perfil.photoUrl} alt="" className="w-20 h-20 rounded-3xl object-cover border-2 border-violet-300/50 shadow-[0_10px_30px_rgba(167,139,250,0.35)]" />
            ) : (
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-400 to-cyan-400 flex items-center justify-center text-black text-3xl shadow-[0_10px_30px_rgba(167,139,250,0.35)]">🎤</div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-black tracking-[0.3em] text-violet-300">🎤 ARTISTA</p>
              <h3 className="text-2xl font-black text-white truncate">{artista.perfil?.name || artista.nome}</h3>
              {(artista.perfil?.genre || artista.perfil?.era) && (
                <p className="text-xs text-white/70 truncate">{[artista.perfil.genre, artista.perfil.era].filter(Boolean).join(' · ')}</p>
              )}
            </div>
            <button onClick={() => setArtista(null)} aria-label="Fechar artista" className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center">
              <X size={20} />
            </button>
          </div>
          {artista.perfil?.bio && <p className="px-5 pb-3 text-xs text-white/70 leading-relaxed line-clamp-3">{artista.perfil.bio}</p>}

          <div className="px-5 pb-5 space-y-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-black text-white mb-2"><Music2 size={16} className="text-cyan-300" /> Músicas de {artista.perfil?.name || artista.nome}</p>
              <div className="space-y-2 max-h-[380px] overflow-y-auto no-scrollbar pr-1">
                {artista.musicas.length ? artista.musicas.slice(0, 12).map((t) => (
                  <LinhaMusica key={t.id} t={t} tocando={currentTrack?.id === t.id} aoTocar={() => onPlayTrack(t, artista.musicas)} />
                )) : <p className="text-xs text-white/50 py-2">Buscando as músicas do artista... 🎵</p>}
              </div>
            </div>
            {artista.playlists.length > 0 && (
              <div>
                <p className="flex items-center gap-2 text-sm font-black text-white mb-2"><ListMusic size={16} className="text-violet-300" /> Playlists</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {artista.playlists.slice(0, 4).map((p) => (
                    <CardPlaylist key={p.id} p={p} aoAbrir={() => { setQuery(p.title); void buscar(p.searchQuery || p.title); }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ 📋 RESULTADO DA BUSCA ============ */}
      {resultado && !artista && (
        <section className="space-y-4">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Search size={18} className="text-cyan-300" /> Resultados para “{resultado.query}”
          </h2>
          {resultado.artistProfile && (
            <button
              onClick={() => setArtista({ perfil: resultado.artistProfile, musicas: resultado.tracks || [], playlists: resultado.playlists || [], nome: resultado.artistProfile.name })}
              className="w-full flex items-center gap-4 p-4 rounded-3xl bg-gradient-to-r from-violet-500/20 to-cyan-500/10 border border-violet-300/30 text-left hover:border-violet-300/60 transition-colors min-h-[58px]"
            >
              {resultado.artistProfile.photoUrl
                ? <img src={resultado.artistProfile.photoUrl} alt="" className="w-16 h-16 rounded-2xl object-cover" />
                : <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-400 to-cyan-400 flex items-center justify-center text-black text-2xl">🎤</div>}
              <span className="flex-1 min-w-0">
                <span className="block text-[10px] font-black tracking-[0.25em] text-violet-300">🎤 ARTISTA</span>
                <span className="block text-xl font-black text-white truncate">{resultado.artistProfile.name}</span>
                {resultado.artistProfile.genre && <span className="block text-xs text-white/70 truncate">{resultado.artistProfile.genre}</span>}
              </span>
              <ChevronRight size={20} className="text-white/40" />
            </button>
          )}
          <div className="space-y-2">
            {(resultado.tracks || []).slice(0, 15).map((t) => (
              <LinhaMusica key={t.id} t={t} tocando={currentTrack?.id === t.id} aoTocar={() => tocarEAbrirArtista(t, resultado.tracks || [])} />
            ))}
            {(resultado.tracks || []).length === 0 && <p className="text-sm text-white/60 py-3">Nada encontrado — tenta outro nome! 🔎</p>}
          </div>
          {(resultado.playlists || []).length > 0 && (
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {resultado.playlists.slice(0, 6).map((p) => (
                <CardPlaylist key={p.id} p={p} aoAbrir={() => void buscar(p.searchQuery || p.title)} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ============ 🏠 INÍCIO: EM ALTA + PLAYLISTS ============ */}
      {!resultado && (
        <section className="space-y-6">
          {(trending?.playlists?.length || FALLBACK_CURATED_PLAYLISTS.length > 0) && (
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2 mb-3">
                <ListMusic size={18} className="text-violet-300" /> Escolha o clima 🎶
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {(trending?.playlists?.length ? trending.playlists : FALLBACK_CURATED_PLAYLISTS).slice(0, 6).map((p) => (
                  <CardPlaylist key={p.id} p={p} aoAbrir={() => { setQuery(p.title); void buscar(p.searchQuery || p.title); }} />
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2 mb-3">
              <Sparkles size={18} className="text-cyan-300" /> 🔥 Tocando na região
            </h2>
            <div className="space-y-2">
              {(trending?.tracks?.length ? trending.tracks.slice(0, 10) : catalogTracks.slice(0, 10)).map((t) => (
                <LinhaMusica key={t.id} t={t} tocando={currentTrack?.id === t.id} aoTocar={() => tocarEAbrirArtista(t, trending?.tracks?.length ? trending.tracks : catalogTracks)} />
              ))}
            </div>
          </div>

          {catalogTracks.length > 0 && (
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2 mb-3">
                <Music2 size={18} className="text-cyan-300" /> 🎵 Catálogo do Morro
              </h2>
              <div className="space-y-2">
                {catalogTracks.slice(0, 12).map((t) => (
                  <LinhaMusica key={t.id} t={t} tocando={currentTrack?.id === t.id} aoTocar={() => tocarEAbrirArtista(t, catalogTracks)} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
