import type { Game, GamesState, GameRound, RoundResult } from '../types';

const MAX_PAST_GAMES = 20;

export type Standing = {
  name: string;
  points: number;
  rounds: number;
  /** Players tied on points share a position. */
  position: number;
};

export function createGame(players: string[] = []): Game {
  return { id: `${Date.now()}`, startedAt: new Date().toISOString(), players, rounds: [] };
}

export function findPlayer(game: Game, name: string): string | undefined {
  const key = name.trim().toLocaleLowerCase();
  return game.players.find((player) => player.toLocaleLowerCase() === key);
}

export function addPlayer(game: Game, name: string): Game {
  const trimmed = name.trim();
  if (!trimmed || findPlayer(game, trimmed)) return game;
  return { ...game, players: [...game.players, trimmed] };
}

export function removePlayer(game: Game, name: string): Game {
  return {
    ...game,
    players: game.players.filter((player) => player !== name),
    rounds: game.rounds.filter((round) => round.playerName !== name),
  };
}

export function addRound(game: Game, result: RoundResult): Game {
  if (!result.playerName) return game;
  const withPlayer = addPlayer(game, result.playerName);
  const round: GameRound = {
    id: result.id,
    playerName: findPlayer(withPlayer, result.playerName) ?? result.playerName,
    points: result.answers.filter((answer) => answer.status === 'correct').length,
  };
  return { ...withPlayer, rounds: [...withPlayer.rounds, round] };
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

export function describeLeader(game: Game, finished = false): string {
  const standings = getStandings(game);
  const top = standings[0];
  if (!top || top.points === 0) return finished ? 'Nadie sumó puntos' : 'Nadie ha sumado puntos';
  const leaders = standings.filter((standing) => standing.position === 1);
  if (leaders.length > 1) return `Empate: ${leaders.map((leader) => leader.name).join(', ')}`;
  return finished ? `Ganó ${top.name}` : `Va ganando ${top.name}`;
}

/** Archives the current game (if anybody played) and starts another one. */
export function startNewGame(state: GamesState, keepPlayers: boolean): GamesState {
  return {
    current: createGame(keepPlayers ? state.current.players : []),
    past: state.current.rounds.length ? [state.current, ...state.past].slice(0, MAX_PAST_GAMES) : state.past,
  };
}
