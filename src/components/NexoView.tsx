// 💎 NEXO (v128) — Sua vibe. Seu momento. Música e clipes para todos os gostos!
// App NOVO: só cards de gêneros (música + clipes), sem busca, sem menus, sem termos.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, X, Music2, Film, ChevronLeft, Disc3, Sparkles, User } from 'lucide-react';
import type { Track, WorldCuratedPlaylist, WorldArtistProfile, WorldSearchPayload } from '../types';
import { searchWorldMusic } from '../utils/worldMusic';

interface NexoProps {
  catalogTracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (t: Track, queue?: Track[]) => void;
  onPauseCatalogPlayer: () => void;
  onToast: (msg: string) => void;
}

interface Genero {
  id: string;
  nome: string;
  img: string;
  busca: string;
}

const GENEROS: Genero[] = [
  { id: 'funk', nome: 'Funk', img: '/gen-funk.jpg', busca: 'funk 2026 hits' },
  { id: 'sertanejo', nome: 'Sertanejo', img: '/gen-sertanejo.jpg', busca: 'sertanejo universitário 2026' },
  { id: 'rap', nome: 'Rap', img: '/gen-rap.jpg', busca: 'rap nacional 2026' },
  { id: 'pagode', nome: 'Pagode', img: '/gen-pagode.jpg', busca: 'pagode samba 2026' },
  { id: 'pop', nome: 'Pop', img: '/gen-pop.jpg', busca: 'pop hits 2026' },
  { id: 'eletronica', nome: 'Eletrônica', img: '/gen-eletronica.jpg', busca: 'música eletrônica 2026' },
  { id: 'rock', nome: 'Rock', img: '/gen-rock.jpg', busca: 'rock nacional 2026' },
  { id: 'gospel', nome: 'Gospel', img: '/gen-gospel.jpg', busca: 'gospel louvor 2026' },
];

const CLIPES: Genero = { id: 'clipes', nome: 'Clipes', img: '/gen-clipes.jpg', busca: 'videoclipe oficial música 2026' };

function LinhaMusica({ t, tocando, aoTocar, aoClipe }: { t: Track; tocando: boolean; aoTocar: () => void; aoClipe?: () => void }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl transition-all duration-200 min-h-[58px] ${tocando
      ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/15 to-violet-500/20 border border-cyan-300/50 shadow-[0_0_24px_rgba(34,211,238,0.25)]'
      : 'bg-white/[0.045] hover:bg-white/[0.09] border border-white/10 hover:border-cyan-300/30'}`}>
      <button onClick={aoTocar} className="flex items-center gap-3 flex-1 min-w-0 text-left">
        <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tocando ? 'bg-gradient-to-br from-cyan-400 to-violet-500 text-black' : 'bg-white/10 text-cyan-300'}`}>
          {tocando ? <Disc3 size={20} className="animate-spin" style={{ animationDuration: '3s' }} /> : <Play size={18} />}
        </span>
        <span className="flex-1 min-w-0">
          <span className={`block font-bold truncate text-[15px] ${tocando ? 'text-cyan-200' : 'text-white'}`}>{t.title}</span>
          <span className="block truncate text-[12px] text-white/60">{t.artist || t.album || 'NEXO'}</span>
        </span>
      </button>
      {aoClipe && (
        <button onClick={aoClipe} aria-label="Assistir clipe" className="w-11 h-11 rounded-xl bg-violet-500/25 hover:bg-violet-500/50 text-violet-200 flex items-center justify-center shrink-0 border border-violet-300/30">
          <Film size={17} />
        </button>
      )}
    </div>
  );
}

export default function NexoView({ catalogTracks, currentTrack, isPlaying, onPlayTrack, onPauseCatalogPlayer, onToast }: NexoProps) {
  const [aberto, setAberto] = useState<Genero | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [payload, setPayload] = useState<WorldSearchPayload | null>(null);
  const [artista, setArtista] = useState<{ perfil: WorldArtistProfile | null; musicas: Track[]; playlists: WorldCuratedPlaylist[]; nome: string } | null>(null);
  const [video, setVideo] = useState<Track | null>(null);
  const topoRef = useRef<HTMLDivElement | null>(null);

  const abrirGenero = useCallback(async (g: Genero) => {
    setAberto(g);
    setArtista(null);
    setPayload(null);
    setCarregando(true);
    topoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      const r = await searchWorldMusic(g.busca);
      setPayload(r);
    } catch {
      onToast('😕 Não deu pra carregar — toca de novo!');
    } finally {
      setCarregando(false);
    }
  }, [onToast]);

  // 🎤 clicar numa música: toca + mostra o artista, as músicas e playlists dele!
  const tocarEAbrirArtista = useCallback((t: Track, fila: Track[]) => {
    onPlayTrack(t, fila.length ? fila : [t]);
    const nome = (t.artist || '').trim() || t.title.split(' - ')[0].trim();
    if (!nome) return;
    setArtista({ perfil: null, musicas: [], playlists: [], nome });
    searchWorldMusic(nome)
      .then((r) => setArtista({ perfil: r.artistProfile, musicas: r.tracks || [], playlists: r.playlists || [], nome }))
      .catch(() => setArtista((a) => (a ? { ...a, musicas: [], playlists: [] } : a)));
  }, [onPlayTrack]);

  const abrirClipe = useCallback((t: Track) => {
    if (!t.youtubeVideoId) return;
    onPauseCatalogPlayer();
    setVideo(t);
  }, [onPauseCatalogPlayer]);

  const musicas = payload?.tracks || [];
  const clipesDoGenero = musicas.filter((t) => !!t.youtubeVideoId);
  const temResultado = musicas.length > 0;

  return (
    <div className="space-y-8" ref={topoRef}>

      {/* ============ 🎨 CABEÇALHO NOVO: NEXO ============ */}
      {!aberto && (
        <section className="relative rounded-[28px] overflow-hidden border border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.5)] bg-gradient-to-b from-[#0b1020] via-[#0b1020] to-[#05080f]">
          <div className="absolute inset-0 mg24k-aurora opacity-80" />
          <div className="relative z-10 px-6 pt-10 pb-9 sm:px-10 sm:pt-14 sm:pb-12">
            <div className="flex items-center gap-4">
              <img src="/nexo-logo.png" alt="NEXO" className="w-20 h-20 sm:w-24 sm:h-24 rounded-[26px] object-cover border border-white/15 shadow-[0_14px_44px_rgba(34,211,238,0.35)]" />
              <div>
                <h1 className="text-4xl sm:text-6xl font-black text-white leading-none">
                  NE<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-indigo-300 to-violet-300">XO</span>
                </h1>
                <p className="mt-1.5 text-sm sm:text-lg font-bold text-white/90">Sua vibe. <span className="text-cyan-300">Seu momento.</span></p>
              </div>
            </div>
            <p className="mt-4 text-sm sm:text-base text-white/70 font-semibold">Música e clipes para todos os gostos 🎶</p>
          </div>
        </section>
      )}

      {/* ============ 🎵 CARDS DE GÊNEROS (o menu!) ============ */}
      {!aberto && (
        <section>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {GENEROS.map((g) => (
              <button
                key={g.id}
                onClick={() => void abrirGenero(g)}
                className="group relative aspect-[4/3] rounded-[22px] overflow-hidden border border-white/12 hover:border-cyan-300/50 transition-all duration-300 hover:shadow-[0_16px_50px_rgba(34,211,238,0.25)] active:scale-[0.97]"
              >
                <img src={g.img} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute left-3.5 bottom-3 text-left">
                  <p className="text-lg sm:text-2xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{g.nome}</p>
                  <div className="mt-1 h-[3px] w-11 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" />
                </div>
              </button>
            ))}
          </div>

          {/* 🎬 CLIPES — card largo embaixo! */}
          <button
            onClick={() => void abrirGenero(CLIPES)}
            className="group relative w-full mt-3 sm:mt-4 aspect-[16/6] sm:aspect-[16/5] rounded-[22px] overflow-hidden border border-white/12 hover:border-violet-300/50 transition-all duration-300 hover:shadow-[0_16px_50px_rgba(167,139,250,0.3)] active:scale-[0.98]"
          >
            <img src={CLIPES.img} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent" />
            <div className="relative z-10 h-full flex items-center justify-between px-6 sm:px-9">
              <div className="text-left">
                <p className="text-2xl sm:text-4xl font-black text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">Clipes</p>
                <p className="mt-1 text-xs sm:text-base text-violet-200 font-bold">Assista. Sinta. Viva.</p>
                <div className="mt-1.5 h-[3px] w-14 rounded-full bg-gradient-to-r from-violet-300 to-cyan-300" />
              </div>
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-cyan-300/80 bg-black/35 backdrop-blur flex items-center justify-center shadow-[0_0_36px_rgba(34,211,238,0.5)]">
                <Play size={30} className="text-cyan-300 ml-1" />
              </span>
            </div>
          </button>
        </section>
      )}

      {/* ============ 📂 DENTRO DO GÊNERO (músicas + clipes + artista) ============ */}
      {aberto && (
        <section className="space-y-6">
          <button
            onClick={() => { setAberto(null); setPayload(null); setArtista(null); }}
            className="flex items-center gap-2 text-white/80 hover:text-white font-bold min-h-[48px] px-3 -ml-3 rounded-2xl hover:bg-white/10 transition-colors"
          >
            <ChevronLeft size={22} /> Voltar
          </button>

          {/* capa do gênero */}
          <div className="relative rounded-[24px] overflow-hidden border border-white/12">
            <img src={aberto.img} alt="" className="w-full h-40 sm:h-56 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-transparent to-transparent" />
            <div className="absolute left-5 bottom-4">
              <p className="text-3xl sm:text-5xl font-black text-white drop-shadow-[0_3px_16px_rgba(0,0,0,0.85)]">{aberto.nome}</p>
              <div className="mt-1.5 h-[3px] w-16 rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" />
            </div>
          </div>

          {carregando && (
            <div className="py-12 text-center text-sm text-cyan-300 font-bold">Carregando {aberto.nome}... 🎵</div>
          )}

          {!carregando && !temResultado && (
            <div className="py-12 text-center text-white/60 text-sm">Nada por aqui agora — tenta de novo! 🎧</div>
          )}

          {/* 🎵 Músicas */}
          {temResultado && (
            <div>
              <h3 className="flex items-center gap-2 text-lg font-black text-white mb-3"><Music2 size={18} className="text-cyan-300" /> Músicas</h3>
              <div className="space-y-2">
                {musicas.slice(0, 15).map((t) => (
                  <LinhaMusica
                    key={t.id}
                    t={t}
                    tocando={currentTrack?.id === t.id}
                    aoTocar={() => tocarEAbrirArtista(t, musicas)}
                    aoClipe={t.youtubeVideoId ? () => abrirClipe(t) : undefined}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 🎬 Clipes do gênero */}
          {clipesDoGenero.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-lg font-black text-white mb-3"><Film size={18} className="text-violet-300" /> Clipes</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {clipesDoGenero.slice(0, 9).map((t) => (
                  <button
                    key={`c-${t.id}`}
                    onClick={() => abrirClipe(t)}
                    className="group relative aspect-video rounded-2xl overflow-hidden border border-white/12 hover:border-violet-300/60 transition-all active:scale-[0.97]"
                  >
                    <img src={t.coverUrl || `/gen-clipes.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full border-2 border-white/80 bg-black/40 flex items-center justify-center shadow-[0_0_24px_rgba(167,139,250,0.55)]">
                        <Play size={20} className="text-white ml-0.5" />
                      </span>
                    </div>
                    <p className="absolute left-2.5 right-2.5 bottom-2 text-left text-[11px] font-bold text-white truncate drop-shadow">{t.title}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 🎤 ARTISTA (clicou numa música!) */}
          {artista && (
            <div className="rounded-[24px] border border-violet-300/30 bg-gradient-to-b from-violet-500/15 via-white/[0.05] to-white/[0.03] overflow-hidden">
              <div className="flex items-center gap-4 p-5">
                {artista.perfil?.photoUrl ? (
                  <img src={artista.perfil.photoUrl} alt="" className="w-18 h-18 w-[72px] h-[72px] rounded-3xl object-cover border-2 border-violet-300/50" />
                ) : (
                  <div className="w-[72px] h-[72px] rounded-3xl bg-gradient-to-br from-violet-400 to-cyan-400 flex items-center justify-center text-black text-3xl">🎤</div>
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
              <div className="px-5 pb-5 space-y-4">
                <div>
                  <p className="flex items-center gap-2 text-sm font-black text-white mb-2"><Music2 size={16} className="text-cyan-300" /> Músicas de {artista.perfil?.name || artista.nome}</p>
                  <div className="space-y-2 max-h-[360px] overflow-y-auto no-scrollbar pr-1">
                    {artista.musicas.length ? artista.musicas.slice(0, 12).map((t) => (
                      <LinhaMusica key={`a-${t.id}`} t={t} tocando={currentTrack?.id === t.id} aoTocar={() => onPlayTrack(t, artista.musicas)} aoClipe={t.youtubeVideoId ? () => abrirClipe(t) : undefined} />
                    )) : <p className="text-xs text-white/50 py-2">Buscando as músicas do artista... 🎵</p>}
                  </div>
                </div>
                {artista.playlists.length > 0 && (
                  <div>
                    <p className="flex items-center gap-2 text-sm font-black text-white mb-2"><Sparkles size={16} className="text-violet-300" /> Playlists</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {artista.playlists.slice(0, 4).map((p) => (
                        <div key={p.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.06] border border-white/10">
                          <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500/60 to-cyan-500/50 flex items-center justify-center text-xl">{p.emoji || '🎵'}</span>
                          <span className="flex-1 min-w-0">
                            <span className="block font-bold text-white text-[13px] truncate">{p.title}</span>
                            <span className="block text-[10px] text-white/60 truncate">{p.subtitle || p.era}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============ 🎬 MODAL DO CLIPE (toca vídeo!) ============ */}
      {video?.youtubeVideoId && (
        <div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-3" onClick={() => setVideo(null)}>
          <button onClick={() => setVideo(null)} aria-label="Fechar clipe" className="absolute top-4 right-4 w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center z-10">
            <X size={22} />
          </button>
          <div
            className="w-full max-w-3xl aspect-video rounded-2xl overflow-hidden border border-violet-300/40 shadow-[0_20px_80px_rgba(167,139,250,0.35)]"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${video.youtubeVideoId}?autoplay=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
