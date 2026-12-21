export interface UsuarioResumen {
  idUsuario: number;
  apodoUsuario: string;
  email: string;
  rol: 'JUGADOR' | 'SUPERADMIN' | 'EDITOR' | 'MODERADOR' | string;
  fechaRegistro: string | null;
  avatarUrl: string;
}

export interface CartaDto {
  idCarta: string;
  nombreCarta: string;
  imagen: string;
  tipo: string;
  arquetipo: string | null;
  color: string | null;
  coste: number;
  poder: number;
  atributoCarta: string | null;
  precio: number;
}

export interface MazoDto {
  idMazo: number;
  nombreMazo: string;
  descripcion: string | null;
  fechaCreacion: string | null;
  esPublico: boolean;
  esOficial: boolean;
  winrate: number;
  idUsuarioCreador: number;
  idCartaLider: string;
  cartaLider: CartaDto | null;
  usuarioCreador: UsuarioResumen | null;
}

export interface ArticuloDto {
  idArticulo: number;
  titulo: string;
  descripcion: string | null;
  categoria: 'NOTICIA' | 'GUIA' | 'TORNEO' | string;
  fechaCreacion: string | null;
  fechaEdicion: string | null;
  enlaceExterno: string | null;
  portada: string;
  idAdminAutor: number;
}

export interface ComentarioDto {
  idComentario: number;
  contenido: string;
  fechaCreacion: string | null;
  usuarioAutor: UsuarioResumen | null;
}

export interface ContieneCartaDto {
  idCarta: string;
  cantidad: number;
  carta: CartaDto | null;
}

export interface TcgDto {
  id: string;
  nombre: string;
  estado: 'active' | 'coming_soon';
  logo: string;
  descripcion: string;
  totalCartas: number;
  totalMazos: number;
  ruta: string | null;
}

export interface InicioResponse {
  mazosRecomendados: MazoDto[];
  guiasRecomendadas: ArticuloDto[];
  noticiasRecientes: ArticuloDto[];
  torneosRecientes: ArticuloDto[];
  cartasDestacadas: CartaDto[];
  stats: {
    totalCartas: number;
    totalMazos: number;
    totalArticulos: number;
    totalUsuarios?: number;
  };
  usuario: UsuarioResumen | null;
}

export interface ExpansionDto {
  codigo: string;
  total: number;
}

export interface CartasListResponse {
  items: CartaDto[];
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  registrosPorPagina: number;
  expansionesDisponibles?: ExpansionDto[];
}

export interface CartaDetailResponse {
  carta: CartaDto;
  enWishlist: boolean;
}

export interface MazosListResponse {
  items: MazoDto[];
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  tipoMazoActivo: string;
}

export interface MazoDetailResponse {
  mazo: MazoDto;
  cartas: ContieneCartaDto[];
  comentarios: ComentarioDto[];
  notaMedia: number;
  totalVotos: number;
  miVoto: number | null;
  esMiMazo: boolean;
  enFavoritos?: boolean;
  precioEstimado?: number;
  traduccionMazo: string | null;
  idComentarioTraducido: number | null;
  traduccionComentario: string | null;
}

export interface ArticulosListResponse {
  tipo: 'NOTICIA' | 'GUIA' | 'TORNEO' | string;
  items: ArticuloDto[];
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  idArticuloTraducido: number | null;
  traduccionArticulo: string | null;
}

export interface TcgsListResponse {
  items: TcgDto[];
}

export interface AuthMeResponse {
  authenticated: boolean;
  usuario: UsuarioResumen | null;
}

export interface AuthLoginResponse {
  usuario: UsuarioResumen;
}

export interface DeckBuilderItem {
  cantidad: number;
  carta: CartaDto;
}

export interface DeckBuilderState {
  lider: CartaDto | null;
  items: DeckBuilderItem[];
  totalCartas: number;
  mazoEditandoId: number | null;
  message?: string;
}

export interface DeckBuilderCatalogResponse extends DeckBuilderState {
  catalogo: CartaDto[];
  paginaActual: number;
  totalPaginas: number;
  totalCatalogo: number;
  colorFiltro: string;
  tipoFiltro: string;
}

export interface DeckBuilderSaveResponse {
  idMazo: number;
  message: string;
}

export interface PerfilResponse {
  usuario: UsuarioResumen;
  misMazos: MazoDto[];
  favoritos: MazoDto[];
  wishlist: CartaDto[];
  stats: {
    totalMazosCreados: number;
    totalFavoritos: number;
    totalWishlist: number;
  };
}
