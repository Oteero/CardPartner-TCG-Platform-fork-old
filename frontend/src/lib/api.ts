import type {
  ArticulosListResponse,
  AuthLoginResponse,
  AuthMeResponse,
  CartaDetailResponse,
  CartasListResponse,
  DeckBuilderCatalogResponse,
  DeckBuilderSaveResponse,
  DeckBuilderState,
  InicioResponse,
  MazoDetailResponse,
  MazosListResponse,
  PerfilResponse,
  TcgsListResponse,
  ComentarioDto,
} from '@/types/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // keep fallback message
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export function fetchInicio() {
  return apiFetch<InicioResponse>('/api/inicio');
}

export function fetchCartas(params?: {
  nombre?: string;
  color?: string[];
  tipo?: string[];
  atributo?: string[];
  expansion?: string[];
  categoria?: string;
  soloPromos?: boolean;
  soloAltArt?: boolean;
  precioMin?: string;
  precioMax?: string;
  orden?: string;
  pagina?: number;
  size?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.nombre) qs.set('nombre', params.nombre);
  params?.color?.forEach((c) => qs.append('color', c));
  params?.tipo?.forEach((t) => qs.append('tipo', t));
  params?.atributo?.forEach((a) => qs.append('atributo', a));
  params?.expansion?.forEach((e) => qs.append('expansion', e));
  if (params?.categoria) qs.set('categoria', params.categoria);
  if (params?.soloPromos) qs.set('soloPromos', 'true');
  if (params?.soloAltArt) qs.set('soloAltArt', 'true');
  if (params?.precioMin) qs.set('precioMin', params.precioMin);
  if (params?.precioMax) qs.set('precioMax', params.precioMax);
  if (params?.orden && params.orden !== 'id_asc') qs.set('orden', params.orden);
  if (params?.pagina) qs.set('pagina', String(params.pagina));
  if (params?.size) qs.set('size', String(params.size));
  const query = qs.toString();
  return apiFetch<CartasListResponse>(`/api/cartas${query ? `?${query}` : ''}`);
}

export function fetchCartaById(id: string) {
  return apiFetch<CartaDetailResponse>(`/api/cartas/${encodeURIComponent(id)}`);
}

export function fetchMazos(params?: {
  tipo_mazo?: 'comunidad' | 'oficial' | string;
  nombre?: string;
  color?: string;
  lider?: string;
  pagina?: number;
  size?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.tipo_mazo) qs.set('tipo_mazo', params.tipo_mazo);
  if (params?.nombre) qs.set('nombre', params.nombre);
  if (params?.color) qs.set('color', params.color);
  if (params?.lider) qs.set('lider', params.lider);
  if (params?.pagina) qs.set('pagina', String(params.pagina));
  if (params?.size) qs.set('size', String(params.size));
  const query = qs.toString();
  return apiFetch<MazosListResponse>(`/api/mazos${query ? `?${query}` : ''}`);
}

export function fetchMazoById(
  id: number | string,
  options?: { traducirMazo?: boolean; traducirCom?: number },
) {
  const qs = new URLSearchParams();
  if (options?.traducirMazo) qs.set('traducirMazo', 'true');
  if (options?.traducirCom) qs.set('traducirCom', String(options.traducirCom));
  const query = qs.toString();
  return apiFetch<MazoDetailResponse>(
    `/api/mazos/${encodeURIComponent(String(id))}${query ? `?${query}` : ''}`,
  );
}

export function fetchArticulos(params: {
  tipo: 'NOTICIA' | 'GUIA' | 'TORNEO';
  pagina?: number;
  size?: number;
  traducir?: number;
}) {
  const qs = new URLSearchParams();
  qs.set('tipo', params.tipo);
  if (params.pagina) qs.set('pagina', String(params.pagina));
  if (params.size) qs.set('size', String(params.size));
  if (params.traducir) qs.set('traducir', String(params.traducir));
  return apiFetch<ArticulosListResponse>(`/api/articulos?${qs.toString()}`);
}

export function fetchTcgs() {
  return apiFetch<TcgsListResponse>('/api/tcgs');
}

export function fetchAuthMe() {
  return apiFetch<AuthMeResponse>('/api/auth/me');
}

export function apiLogin(payload: { email: string; password: string; recordar?: boolean }) {
  return apiFetch<AuthLoginResponse>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function apiGoogleLogin(credential: string) {
  return apiFetch<AuthLoginResponse>('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
}

export function apiRegister(formData: FormData) {
  return apiFetch<AuthLoginResponse>('/api/auth/register', {
    method: 'POST',
    body: formData,
  });
}

export function apiLogout() {
  return apiFetch<{ ok: boolean }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function fetchDeckBuilder(params?: { color?: string; tipo?: string; page?: number }) {
  const qs = new URLSearchParams();
  if (params?.color) qs.set('color', params.color);
  if (params?.tipo) qs.set('tipo', params.tipo);
  if (params?.page) qs.set('page', String(params.page));
  const query = qs.toString();
  return apiFetch<DeckBuilderCatalogResponse>(`/api/deck-builder${query ? `?${query}` : ''}`);
}

export function deckBuilderAdd(idCarta: string) {
  return apiFetch<DeckBuilderState>('/api/deck-builder/agregar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idCarta }),
  });
}

export function deckBuilderRemove(idCarta: string) {
  return apiFetch<DeckBuilderState>('/api/deck-builder/quitar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idCarta }),
  });
}

export function deckBuilderClear() {
  return apiFetch<DeckBuilderState>('/api/deck-builder/limpiar', {
    method: 'POST',
  });
}

export function deckBuilderSave(payload: {
  nombre: string;
  descripcion: string;
  visibilidad: 'Público' | 'Privado' | 'Meta';
  winrate?: number;
}) {
  return apiFetch<DeckBuilderSaveResponse>('/api/deck-builder/guardar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function fetchPerfil() {
  return apiFetch<PerfilResponse>('/api/perfil');
}

export function apiValorarMazo(idMazo: number, puntuacion: number) {
  return apiFetch<{ notaMedia: number; totalVotos: number; miVoto: number }>(
    '/api/social/valorar',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idMazo, puntuacion }),
    },
  );
}

export function apiCrearComentario(idMazo: number, contenido: string) {
  return apiFetch<{ comentarios: ComentarioDto[] }>('/api/social/comentar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idMazo, contenido }),
  });
}

export function apiBorrarComentario(idComentario: number, idMazo: number) {
  return apiFetch<{ comentarios: ComentarioDto[] }>('/api/social/comentario/borrar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idComentario, idMazo }),
  });
}

export function apiToggleWishlist(idCarta: string) {
  return apiFetch<{ enWishlist: boolean }>('/api/social/wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idCarta }),
  });
}

export function apiToggleFavorito(idMazo: number) {
  return apiFetch<{ enFavoritos: boolean }>('/api/social/favorito', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idMazo }),
  });
}
