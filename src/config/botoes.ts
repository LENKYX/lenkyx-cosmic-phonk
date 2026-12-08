// ============================================================
// 🗂️ BANCO DE BOTÕES DO MORRO GOLD
// Todos os botões do menu "Você & Mais" ficam AQUI!
// Para mudar: edite esta lista (não precisa caçar no App!)
// ============================================================

export type AcaoBotao =
  | 'tab'        // abre uma aba (alvo = id da aba)
  | 'futuristic' // abre recurso futurista (alvo = wrapped | shazam | jam ...)
  | 'pix'        // abre VIP & PIX
  | 'share'      // abre Compartilhar (com voz!)
  | 'legal'      // abre Termos
  | 'charter'    // abre Direitos & Licenças
  | 'baixar';    // baixa o app (PC)

export type IconeBotao =
  | 'Radio' | 'Clapperboard' | 'TrendingUp' | 'Mic' | 'Headphones' | 'Car'
  | 'Crown' | 'Wand2' | 'Music' | 'Share2' | 'Scale' | 'Download';

export type BadgeBotao = 'ouro' | 'rosa' | 'roxa';

export interface BotaoMenu {
  id: string;
  label: string;
  icone: IconeBotao;
  badge?: BadgeBotao;
  acao: AcaoBotao;
  alvo?: string;
  grupo: 'menu' | 'destaque' | 'rapidos';
  ordem: number;
  destaque?: boolean;
  condicao?: 'naoApk'; // só aparece se NÃO for app Android
}

export const BOTOES_MENU: BotaoMenu[] = [
  // === MENU PRINCIPAL ===
  { id: 'radio', label: '📻 Rádio do Morro', icone: 'Radio', acao: 'tab', alvo: 'radio', grupo: 'menu', ordem: 1 },
  { id: 'movies', label: 'Filmes & Séries', icone: 'Clapperboard', acao: 'tab', alvo: 'movies', grupo: 'menu', ordem: 2 },
  { id: 'paradas', label: 'Paradas & Top BR', icone: 'TrendingUp', acao: 'futuristic', alvo: 'wrapped', grupo: 'menu', ordem: 3 },
  { id: 'podcasts', label: 'Podcasts & Radar Som', icone: 'Mic', acao: 'futuristic', alvo: 'shazam', grupo: 'menu', ordem: 4 },
  { id: 'junto', label: 'Ouvir Junto (Sala Festa)', icone: 'Headphones', acao: 'futuristic', alvo: 'jam', grupo: 'menu', ordem: 5 },
  { id: 'offline', label: 'Som Offline', icone: 'Car', acao: 'tab', alvo: 'offline', grupo: 'menu', ordem: 6 },

  // === DESTAQUES (VIP / Cria / Music) ===
  { id: 'vip', label: 'MORRO GOLD VIP & PIX', icone: 'Crown', badge: 'ouro', acao: 'pix', grupo: 'destaque', ordem: 1 },
  { id: 'studio', label: 'MORRO GOLD Studio', icone: 'Wand2', badge: 'rosa', acao: 'tab', alvo: 'studio', grupo: 'destaque', ordem: 2 },
  { id: 'music', label: 'MORRO GOLD Music', icone: 'Music', badge: 'roxa', acao: 'tab', alvo: 'playlists', grupo: 'destaque', ordem: 3 },

  // === ATALHOS RÁPIDOS (pílulas) ===
  { id: 'convidar', label: 'Convidar', icone: 'Share2', acao: 'share', grupo: 'rapidos', ordem: 1, destaque: false },
  { id: 'termos', label: 'Termos', icone: 'Scale', acao: 'legal', grupo: 'rapidos', ordem: 2 },
  { id: 'direitos', label: 'Direitos & Licenças', icone: 'Scale', acao: 'charter', grupo: 'rapidos', ordem: 3 },
  { id: 'baixar', label: 'Baixar App', icone: 'Download', acao: 'baixar', grupo: 'rapidos', ordem: 4, destaque: true, condicao: 'naoApk' },
];
