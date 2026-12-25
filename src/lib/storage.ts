import AsyncStorage from '@react-native-async-storage/async-storage';

import { normalizeGames } from './game';
import type { GamesState, Preferences, RoundResult, SeenCards } from '../types';

const PREFERENCES_KEY = '@las-charadas/preferences/v1';
const HISTORY_KEY = '@las-charadas/history/v1';
const SEEN_CARDS_KEY = '@las-charadas/seen-cards/v1';
const GAMES_KEY = '@las-charadas/games/v1';

export async function loadPreferences(): Promise<Preferences | null> {
  const raw = await AsyncStorage.getItem(PREFERENCES_KEY);
  if (!raw) return null;
  const stored = JSON.parse(raw) as Preferences;
  // Whoever was already playing before the practice step existed doesn't need it.
  return { ...stored, hasPracticed: stored.hasPracticed ?? stored.hasCompletedOnboarding };
}

export async function savePreferences(preferences: Preferences) {
  await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

export async function loadHistory(): Promise<RoundResult[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  return raw ? (JSON.parse(raw) as RoundResult[]) : [];
}

export async function saveRound(result: RoundResult): Promise<RoundResult[]> {
  const history = await loadHistory();
  const nextHistory = [result, ...history].slice(0, 20);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
  return nextHistory;
}

export async function loadSeenCards(): Promise<SeenCards> {
  const raw = await AsyncStorage.getItem(SEEN_CARDS_KEY);
  return raw ? (JSON.parse(raw) as SeenCards) : {};
}

export async function saveSeenCards(seenCards: SeenCards) {
  await AsyncStorage.setItem(SEEN_CARDS_KEY, JSON.stringify(seenCards));
}

export async function loadGames(): Promise<GamesState | null> {
  const raw = await AsyncStorage.getItem(GAMES_KEY);
  return raw ? normalizeGames(JSON.parse(raw)) : null;
}

export async function saveGames(games: GamesState) {
  await AsyncStorage.setItem(GAMES_KEY, JSON.stringify(games));
}
