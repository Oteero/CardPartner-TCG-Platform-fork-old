import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ExternalLink,
  Flame,
  Gamepad2,
  Layers,
  RefreshCw,
  RotateCcw,
  Shield,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { fetchMazoById, fetchMazos } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClasses } from '@/components/ui/Button';
import { TcgImage } from '@/components/tcg/TcgImage';
import { EASE_OUT } from '@/lib/motion';
import type { CartaDto, MazoDetailResponse, MazoDto } from '@/types/api';

interface SimCard {
  uid: string;
  carta: CartaDto;
  rested: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SimulatorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDeckId = searchParams.get('mazo') ?? '';

  const [decks, setDecks] = useState<MazoDto[]>([]);
  const [selectedId, setSelectedId] = useState<string>(initialDeckId);
  const [deckDetail, setDeckDetail] = useState<MazoDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [turn, setTurn] = useState(1);
  const [totalDon, setTotalDon] = useState(1);
  const [activeDon, setActiveDon] = useState(1);
  const [mulliganUsed, setMulliganUsed] = useState(false);

  const [library, setLibrary] = useState<SimCard[]>([]);
  const [hand, setHand] = useState<SimCard[]>([]);
  const [life, setLife] = useState<SimCard[]>([]);
  const [board, setBoard] = useState<SimCard[]>([]);
  const [trash, setTrash] = useState<SimCard[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const setupGame = useCallback((detail: MazoDetailResponse) => {
    const expanded: SimCard[] = [];
    let counter = 0;
    for (const cc of detail.cartas) {
      if (!cc.carta || cc.idCarta === detail.mazo.idCartaLider) continue;
      for (let i = 0; i < cc.cantidad; i++) {
        expanded.push({
          uid: `${cc.idCarta}-${counter++}`,
          carta: cc.carta,
          rested: false,
        });
      }
    }
    const shuffled = shuffle(expanded);
    const nextLife = shuffled.slice(0, 5);
    const nextHand = shuffled.slice(5, 10);
    const nextLib = shuffled.slice(10);

    setTurn(1);
    setTotalDon(1);
    setActiveDon(1);
    setMulliganUsed(false);
    setLife(nextLife);
    setHand(nextHand);
    setLibrary(nextLib);
    setBoard([]);
    setTrash([]);
  }, []);

  useEffect(() => {
    let active = true;
    fetchMazos({ size: 20 })
      .then((res) => {
        if (!active) return;
        setDecks(res.items);
        if (!initialDeckId && res.items.length > 0) {
          const shanks = res.items.find((d) => d.idMazo === 5) ?? res.items[0];
          setSelectedId(String(shanks.idMazo));
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialDeckId]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoading(true);
    fetchMazoById(selectedId)
      .then((detail) => {
        if (!active) return;
        setDeckDetail(detail);
        setupGame(detail);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId, setupGame]);

  const handleSelectDeck = (nextId: string) => {
    setSelectedId(nextId);
    setSearchParams({ mazo: nextId });
  };

  const handleNextTurn = () => {
    const nextTurn = turn + 1;
    const nextTotal = Math.min(10, totalDon + 2);
    setTurn(nextTurn);
    setTotalDon(nextTotal);
    setActiveDon(nextTotal);
    setBoard((prev) => prev.map((c) => ({ ...c, rested: false })));

    if (library.length === 0) {
      showToast('Tu mazo se ha quedado sin cartas.');
      return;
    }
    const [drawn, ...rest] = library;
    setLibrary(rest);
    setHand((prevHand) => [...prevHand, drawn]);
    showToast(`Turno ${nextTurn}: +2 DON!! (${nextTotal}) y robas 1 carta.`);
  };

  const handleDrawOne = () => {
    if (library.length === 0) {
      showToast('No quedan cartas en el mazo.');
      return;
    }
    const [drawn, ...rest] = library;
    setLibrary(rest);
    setHand((prevHand) => [...prevHand, drawn]);
  };

  const handleMulligan = () => {
    if (!deckDetail) return;
    const combined = shuffle([...hand, ...library]);
    setHand(combined.slice(0, 5));
    setLibrary(combined.slice(5));
    setMulliganUsed(true);
    showToast('Mulligan realizado: nueva mano de 5 cartas.');
  };

  const handleTakeLife = () => {
    if (life.length === 0) {
      showToast('No te quedan cartas de vida.');
      return;
    }
    const [top, ...rest] = life;
    setLife(rest);
    setHand((prev) => [...prev, top]);
    showToast(`Vida añadida a la mano: ${top.carta.nombreCarta}`);
  };

  const handlePlayCard = (item: SimCard) => {
    const cost = Math.max(0, item.carta.coste ?? 0);
    if (cost > activeDon) {
      showToast(`Necesitas ${cost} DON!! activos (tienes ${activeDon}).`);
      return;
    }
    setActiveDon((d) => d - cost);
    setHand((prev) => prev.filter((c) => c.uid !== item.uid));
    if ((item.carta.tipo ?? '').toUpperCase() === 'EVENTO') {
      setTrash((prev) => [item, ...prev]);
      showToast(`Evento jugado: ${item.carta.nombreCarta} (-${cost} DON!!)`);
    } else {
      setBoard((prev) => [...prev, { ...item, rested: false }]);
      showToast(`Jugado al campo: ${item.carta.nombreCarta} (-${cost} DON!!)`);
    }
  };

  const handleToggleRest = (uid: string) => {
    setBoard((prev) =>
      prev.map((c) => (c.uid === uid ? { ...c, rested: !c.rested } : c)),
    );
  };

  const handleSendToTrash = (uid: string) => {
    const target = board.find((c) => c.uid === uid);
    if (!target) return;
    setBoard((prev) => prev.filter((c) => c.uid !== uid));
    setTrash((prev) => [target, ...prev]);
  };

  const handStats = useMemo(() => {
    if (hand.length === 0) return { avgCost: 0, playable: 0 };
    const totalCost = hand.reduce((acc, c) => acc + Math.max(0, c.carta.coste ?? 0), 0);
    const playable = hand.filter((c) => Math.max(0, c.carta.coste ?? 0) <= activeDon).length;
    return {
      avgCost: totalCost / hand.length,
      playable,
    };
  }, [hand, activeDon]);

  const leader = deckDetail?.mazo.cartaLider ?? null;

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-white/8 pb-4">
        <div>
          <Badge variant="accent" className="mb-2">
            <Gamepad2 className="h-3.5 w-3.5" /> Playtester Interactivo
          </Badge>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Simulador de Mano y Turnos
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Prueba salidas, gestiona DON!! y simula jugadas con cualquier mazo de CardPartner.
          </p>
        </div>
        <a
          href="https://optcgsim.com/"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('glass', 'sm')}
        >
          <ExternalLink className="h-3.5 w-3.5" /> OPTCGSim Externo
        </a>
      </div>

      {/* Controls Bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-surface/90 p-3.5 ring-1 ring-inset ring-white/5">
        <select
          value={selectedId}
          onChange={(e) => handleSelectDeck(e.target.value)}
          aria-label="Seleccionar mazo"
          className="min-w-[220px] flex-1 rounded-xl border border-white/14 bg-elevated px-3.5 py-2 text-sm font-medium text-ink focus:border-accent-hover focus:outline-none sm:max-w-xs"
        >
          {decks.map((d) => (
            <option key={d.idMazo} value={d.idMazo}>
              {d.esOficial ? '★ ' : ''}{d.nombreMazo}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="primary" size="sm" onClick={handleNextTurn}>
            <ArrowRight className="h-4 w-4" /> Siguiente Turno
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleMulligan}
            disabled={turn > 1 && mulliganUsed}
          >
            <Shuffle className="h-3.5 w-3.5" /> Mulligan
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={handleDrawOne}>
            <Layers className="h-3.5 w-3.5" /> Robar 1
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => deckDetail && setupGame(deckDetail)}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reiniciar
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <div className="rounded-xl border border-white/10 bg-elevated px-3 py-1.5 text-xs font-bold text-ink tabular-nums">
            Turno <span className="text-accent-hover">{turn}</span>
          </div>
          <div className="rounded-xl border border-gold/35 bg-gold/10 px-3 py-1.5 text-xs font-bold text-amber-300 tabular-nums">
            DON!! {activeDon} / {totalDon}
          </div>
        </div>
      </div>

      {/* Live Toast */}
      <div className="mb-3 min-h-[28px]" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/15 px-3.5 py-1 text-xs font-semibold text-rose-200"
            >
              <Sparkles className="h-3.5 w-3.5" /> {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {loading || !deckDetail ? (
        <div className="h-96 animate-pulse rounded-3xl bg-surface" />
      ) : (
        <div className="space-y-5">
          {/* Playmat Grid */}
          <div className="grid grid-cols-1 gap-5 rounded-3xl border border-white/10 bg-[#0d1322]/90 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/5 lg:grid-cols-12">
            {/* Leader & Life Zone */}
            <div className="flex flex-col gap-4 border-b border-white/8 pb-5 lg:col-span-3 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <span className="flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-accent-hover" /> Líder
                  </span>
                  <Link
                    to={`/mazos/${deckDetail.mazo.idMazo}`}
                    className="text-rose-300 hover:underline"
                  >
                    Ver mazo
                  </Link>
                </div>
                <div className="mx-auto w-36 overflow-hidden rounded-xl border border-gold/45 bg-elevated p-1.5 shadow-[0_12px_28px_rgba(245,158,11,0.18)] lg:w-full lg:max-w-[170px]">
                  <TcgImage
                    src={leader?.imagen}
                    alt={leader?.nombreCarta ?? deckDetail.mazo.nombreMazo}
                    aspectClassName="aspect-[5/7]"
                    priority
                  />
                </div>
              </div>

              {/* Life Zone */}
              <div>
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <span className="flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-sky-300" /> Vidas ({life.length})
                  </span>
                  {life.length > 0 && (
                    <button
                      type="button"
                      onClick={handleTakeLife}
                      className="cursor-pointer text-[11px] font-semibold text-sky-300 hover:underline"
                    >
                      Tomar 1
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleTakeLife}
                  disabled={life.length === 0}
                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-elevated/80 p-2.5 transition-colors hover:border-sky-accent/50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {life.length === 0 ? (
                    <span className="text-xs text-ink-muted">Sin vidas restantes</span>
                  ) : (
                    life.map((l, idx) => (
                      <img
                        key={l.uid}
                        src="/brand/card-back.png"
                        alt="Carta de vida"
                        className="h-14 w-10 rounded border border-gold/40 object-cover shadow"
                        style={{ marginLeft: idx > 0 ? '-14px' : 0 }}
                      />
                    ))
                  )}
                </button>
              </div>
            </div>

            {/* Battlefield + DON!! Zone */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-9">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    Campo de Batalla ({board.length}) — clic para activar/descansar
                  </span>
                  <div className="flex items-center gap-3 text-[11px] font-semibold text-ink-secondary tabular-nums">
                    <span>Mazo: {library.length}</span>
                    <span>Descarte: {trash.length}</span>
                  </div>
                </div>

                <div className="min-h-[190px] rounded-2xl border border-dashed border-white/12 bg-base/60 p-3">
                  {board.length === 0 ? (
                    <div className="flex h-[164px] items-center justify-center text-center text-xs text-ink-muted">
                      Haz clic en una carta de tu mano abajo para jugarla al campo.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      <AnimatePresence>
                        {board.map((item) => (
                          <motion.div
                            key={item.uid}
                            layout
                            initial={{ opacity: 0, scale: 0.85, y: 18 }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              y: 0,
                              rotate: item.rested ? 90 : 0,
                            }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.22, ease: EASE_OUT }}
                            className="group relative w-[96px] shrink-0"
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleRest(item.uid)}
                              title={item.rested ? 'Enderezar (Activar)' : 'Descansar (Atacar)'}
                              className={`block w-full cursor-pointer overflow-hidden rounded-xl border bg-surface p-1 transition-colors ${
                                item.rested
                                  ? 'border-gold/55 opacity-80'
                                  : 'border-emerald/45 hover:border-emerald'
                              }`}
                            >
                              <TcgImage
                                src={item.carta.imagen}
                                alt={item.carta.nombreCarta}
                                aspectClassName="aspect-[5/7]"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendToTrash(item.uid)}
                              title="Enviar al descarte"
                              className="absolute -right-1.5 -top-1.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-danger/50 bg-base text-red-300 opacity-0 transition-opacity group-hover:opacity-100"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </div>

              {/* DON!! Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-elevated/80 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-display text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    DON!!
                  </span>
                  {Array.from({ length: 10 }, (_, idx) => {
                    const isUnlocked = idx < totalDon;
                    const isActive = idx < activeDon;
                    return (
                      <span
                        key={idx}
                        className={`h-5 w-3.5 rounded-sm border transition-colors ${
                          isActive
                            ? 'border-amber-300 bg-gradient-to-t from-accent to-gold shadow-[0_0_8px_rgba(245,158,11,0.45)]'
                            : isUnlocked
                              ? 'border-white/20 bg-surface'
                              : 'border-white/8 bg-base/40 opacity-35'
                        }`}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 text-xs text-ink-secondary tabular-nums">
                  <span>Coste medio mano: <strong>{handStats.avgCost.toFixed(1)}</strong></span>
                  <span>Jugables ahora: <strong className="text-emerald-300">{handStats.playable}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Hand Zone */}
          <section className="rounded-3xl border border-white/10 bg-surface/90 p-5 ring-1 ring-inset ring-white/5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-ink">
                <RotateCcw className="h-4 w-4 text-accent-hover" /> Tu Mano ({hand.length})
              </h2>
              <span className="text-xs text-ink-muted">
                Haz clic en una carta iluminada en verde para jugarla.
              </span>
            </div>

            {hand.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/12 py-10 text-center text-sm text-ink-muted">
                Tu mano está vacía. Pulsa «Robar 1» o «Siguiente Turno».
              </div>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2">
                <AnimatePresence>
                  {hand.map((item) => {
                    const cost = Math.max(0, item.carta.coste ?? 0);
                    const canPlay = cost <= activeDon;
                    return (
                      <motion.button
                        key={item.uid}
                        layout
                        type="button"
                        initial={{ opacity: 0, y: 20, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85, y: -12 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        onClick={() => handlePlayCard(item)}
                        className={`group relative w-[124px] shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-elevated p-1.5 text-left transition-transform duration-150 hover:-translate-y-2 ${
                          canPlay
                            ? 'border-emerald/55 shadow-[0_8px_20px_rgba(16,185,129,0.16)]'
                            : 'border-white/10 opacity-75'
                        }`}
                      >
                        <TcgImage
                          src={item.carta.imagen}
                          alt={item.carta.nombreCarta}
                          aspectClassName="aspect-[5/7]"
                        />
                        <div className="mt-1.5 flex items-center justify-between px-0.5 text-[10px] font-bold tabular-nums">
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
                            {cost} DON
                          </span>
                          <span className="text-ink-muted">
                            {item.carta.poder > 0 ? item.carta.poder : item.carta.tipo}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
