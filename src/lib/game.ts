import type { Game, GamesState, GameRound, RoundResult } from '../types';
import { formatNames } from './text';

const MAX_PAST_GAMES = 20;
export const INACTIVITY_LIMIT_MS = 6 * 60 * 60 * 1000;

export type Standing = {
  name: string;
  points: number;
  rounds: number;
  /** Players tied on points share a position. */
  position: number;
};

export function createGame(players: string[] = [], now = Date.now()): Game {
  const startedAt = new Date(now).toISOString();
  return { id: `${now}`, startedAt, lastActivityAt: startedAt, players, rounds: [], unclaimed: [] };
}

/** What earlier versions of the app stored: no activity date and no unclaimed rounds. */
type StoredGame = Partial<Game>;

function normalizeGame(stored: StoredGame, now: number): Game {
  const rounds = stored.rounds ?? [];
  // Round ids are the time they ended, so they date games stored before `lastActivityAt`.
  const dates = [Date.parse(stored.startedAt ?? ''), ...rounds.map((round) => Number(round.id))]
    .filter((date) => Number.isFinite(date) && date <= now);
  const lastKnownDate = new Date(dates.length ? Math.max(...dates) : now).toISOString();
  return {
    ...stored,
    id: stored.id ?? `${now}`,
    startedAt: stored.startedAt ?? lastKnownDate,
    lastActivityAt: stored.lastActivityAt ?? lastKnownDate,
    players: stored.players ?? [],
    rounds,
    unclaimed: stored.unclaimed ?? [],
  };
}

export function normalizeGames(stored: { current?: StoredGame; past?: StoredGame[] }, now = Date.now()): GamesState {
  return {
    current: stored.current ? normalizeGame(stored.current, now) : createGame([], now),
    past: (stored.past ?? []).map((game) => normalizeGame(game, now)),
  };
}

export function findPlayer(game: Game, name: string): string | undefined {
  const key = name.trim().toLocaleLowerCase();
  return game.players.find((player) => player.toLocaleLowerCase() === key);
}

export function addPlayer(game: Game, name: string, now = Date.now()): Game {
  const trimmed = name.trim();
  if (!trimmed || findPlayer(game, trimmed)) return game;
  return { ...game, players: [...game.players, trimmed], lastActivityAt: new Date(now).toISOString() };
}

export function removePlayer(game: Game, name: string, now = Date.now()): Game {
  return {
    ...game,
    lastActivityAt: new Date(now).toISOString(),
    players: game.players.filter((player) => player !== name),
    rounds: game.rounds.filter((round) => round.playerName !== name),
    chosenPlayer: game.chosenPlayer === name ? undefined : game.chosenPlayer,
  };
}

/** Undoes `removePlayer`, keeping whatever happened in the game since then. */
export function restorePlayer(game: Game, before: Game, name: string, now = Date.now()): Game {
  // They may have been typed in again meanwhile: then only the points are missing.
  const current = findPlayer(game, name);
  const players = [...game.players];
  if (!current) players.splice(before.players.indexOf(name), 0, name);
  const lost = before.rounds.filter((round) => round.playerName === name);
  return {
    ...game,
    lastActivityAt: new Date(now).toISOString(),
    players,
    rounds: [...game.rounds, ...lost.map((round) => ({ ...round, playerName: current ?? name }))],
    chosenPlayer: game.chosenPlayer ?? (before.chosenPlayer === name ? name : undefined),
  };
}

export function choosePlayer(game: Game, name: string, now = Date.now()): Game {
  return { ...game, chosenPlayer: name, lastActivityAt: new Date(now).toISOString() };
}

export function addRound(game: Game, result: RoundResult): Game {
  const points = result.answers.filter((answer) => answer.status === 'correct').length;
  const finished: Game = { ...game, lastActivityAt: result.playedAt, chosenPlayer: undefined };
  if (!result.playerName) {
    if (!points) return finished;
    return { ...finished, unclaimed: [...game.unclaimed, { id: result.id, deckId: result.deck.id, points }] };
  }
  const withPlayer = addPlayer(finished, result.playerName, Date.parse(result.playedAt));
  const round: GameRound = {
    id: result.id,
    playerName: findPlayer(withPlayer, result.playerName) ?? result.playerName,
    points,
  };
  return { ...withPlayer, rounds: [...withPlayer.rounds, round] };
}

/** Puts a name, existing or new, on a round that was played without one. */
export function claimRound(game: Game, roundId: string, name: string, now = Date.now()): Game {
  const round = game.unclaimed.find((item) => item.id === roundId);
  if (!round || !name.trim()) return game;
  const withPlayer = addPlayer(game, name, now);
  return {
    ...withPlayer,
    lastActivityAt: new Date(now).toISOString(),
    rounds: [...withPlayer.rounds, { id: round.id, playerName: findPlayer(withPlayer, name)!, points: round.points }],
    unclaimed: withPlayer.unclaimed.filter((item) => item.id !== roundId),
  };
}

/**
 * Gives a round to someone else. With `dropIfEmpty`, the name that had it goes away
 * when it is left without rounds: it was a typo, not a player.
 */
export function moveRound(game: Game, roundId: string, name: string, dropIfEmpty: boolean, now = Date.now()): Game {
  const from = game.rounds.find((round) => round.id === roundId)?.playerName;
  if (!from || !name.trim() || findPlayer(game, name) === from) return game;
  const withPlayer = addPlayer(game, name, now);
  const to = findPlayer(withPlayer, name)!;
  const moved: Game = {
    ...withPlayer,
    lastActivityAt: new Date(now).toISOString(),
    rounds: withPlayer.rounds.map((round) => (round.id === roundId ? { ...round, playerName: to } : round)),
  };
  const isEmpty = !moved.rounds.some((round) => round.playerName === from);
  return dropIfEmpty && isEmpty ? removePlayer(moved, from, now) : moved;
}

export function getStandings(game: Game): Standing[] {
  const totals = game.players.map((name) => {
    const rounds = game.rounds.filter((round) => round.playerName === name);
    return { name, rounds: rounds.length, points: rounds.reduce((sum, round) => sum + round.points, 0) };
  });
  return totals
    .map((total) => ({ ...total, position: 1 + totals.filter((other) => other.points > total.points).length }))
    .sort((a, b) => a.position - b.position || b.rounds - a.rounds);
}

/** Whoever has played the fewest rounds goes next, in the order they were added. */
export function getNextPlayer(game: Game): string | undefined {
  const roundsOf = (name: string) => game.rounds.filter((round) => round.playerName === name).length;
  return game.players.reduce<string | undefined>(
    (next, name) => (next === undefined || roundsOf(name) < roundsOf(next) ? name : next),
    undefined,
  );
}

/** Whose turn it is: the person picked by hand or, without one, whoever is next. */
export function getTurn(game: Game): string | undefined {
  return game.chosenPlayer ?? getNextPlayer(game);
}

/** Everyone tied for first place. Empty when nobody has points. */
export function getLeaders(game: Game): string[] {
  return getStandings(game)
    .filter((standing) => standing.position === 1 && standing.points > 0)
    .map((standing) => standing.name);
}

export function describeLeader(game: Game, finished = false): string {
  const leaders = getLeaders(game);
  if (!leaders.length) return finished ? 'Nadie sumó puntos' : 'Nadie ha sumado puntos';
  if (leaders.length > 1) return `Empate: ${formatNames(leaders)}`;
  return `${finished ? 'Ganó' : 'Va ganando'} ${leaders[0]}`;
}

/** Closes the current game: kept in past games if anybody scored under a name, discarded otherwise. */
export function endGame(state: GamesState, now = Date.now()): GamesState {
  return {
    current: createGame([], now),
    past: state.current.rounds.length ? [state.current, ...state.past].slice(0, MAX_PAST_GAMES) : state.past,
  };
}

/** Closes a game nobody has touched for hours. Returns the same state when there is nothing to close. */
export function closeInactiveGame(state: GamesState, now: number): GamesState {
  const { players, rounds, unclaimed, lastActivityAt } = state.current;
  if (!players.length && !rounds.length && !unclaimed.length) return state;
  return now - Date.parse(lastActivityAt) >= INACTIVITY_LIMIT_MS ? endGame(state, now) : state;
}

/** Continues the newest past game, along with any nameless rounds played since. */
export function resumeLastGame(state: GamesState, now = Date.now()): GamesState {
  const [last, ...past] = state.past;
  if (!last) return state;
  return {
    current: {
      ...last,
      unclaimed: [...last.unclaimed, ...state.current.unclaimed],
      // Otherwise a game that closed by itself would close again right away.
      lastActivityAt: new Date(now).toISOString(),
    },
    past,
  };
}

/** Brings the names of the newest past game into the current one, without their points. */
export function reuseLastPlayers(state: GamesState, now = Date.now()): GamesState {
  const names = state.past[0]?.players ?? [];
  return { ...state, current: names.reduce((game, name) => addPlayer(game, name, now), state.current) };
}

export function deletePastGame(state: GamesState, id: string): GamesState {
  return { ...state, past: state.past.filter((game) => game.id !== id) };
}

export function deletePastGames(state: GamesState): GamesState {
  return { ...state, past: [] };
}
