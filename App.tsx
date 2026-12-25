import {
  Chivo_400Regular,
  Chivo_500Medium,
  Chivo_700Bold,
  Chivo_800ExtraBold,
  Chivo_900Black,
  useFonts,
} from '@expo-google-fonts/chivo';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlayersSheet } from './src/components/PlayersSheet';
import { UndoBar } from './src/components/UndoBar';
import { getDecks } from './src/data/decks';
import { detectDeviceRegion } from './src/data/regions';
import {
  addPlayer, addRound, choosePlayer, claimRound, closeInactiveGame, createGame, deletePastGame, deletePastGames, endGame,
  getTurn, moveRound, removePlayer, restorePlayer, resumeLastGame, reuseLastPlayers,
} from './src/lib/game';
import {
  loadGames, loadHistory, loadPreferences, loadSeenCards, saveGames, savePreferences, saveRound, saveSeenCards,
} from './src/lib/storage';
import { FinalScreen } from './src/screens/FinalScreen';
import { FirstLaunchScreen } from './src/screens/FirstLaunchScreen';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';
import { ScoreboardScreen } from './src/screens/ScoreboardScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { WheelScreen } from './src/screens/WheelScreen';
import { colors } from './src/theme';
import type { Game, GamesState, Preferences, RoundResult, SeenCards } from './src/types';

type Screen =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'scoreboard' }
  | { name: 'wheel' }
  | { name: 'game'; practice: boolean }
  /** The tilts on their own, opened from the settings. */
  | { name: 'practice' }
  | { name: 'results'; result: RoundResult }
  | { name: 'final'; game: Game };

type Undo = {
  message: string;
  apply: (games: GamesState) => GamesState;
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const detectedRegion = useMemo(detectDeviceRegion, []);
  const [hydrated, setHydrated] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>({
    hasCompletedOnboarding: false,
    hasPracticed: false,
    region: detectedRegion,
    soundEnabled: true,
    hapticsEnabled: true,
  });
  const [history, setHistory] = useState<RoundResult[]>([]);
  const [seenCards, setSeenCards] = useState<SeenCards>({});
  const [games, setGames] = useState<GamesState>(() => ({ current: createGame(), past: [] }));
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [playersOpen, setPlayersOpen] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);
  const roundInProgressRef = useRef(false);
  const [fontsLoaded, fontError] = useFonts({
    Chivo_400Regular,
    Chivo_500Medium,
    Chivo_700Bold,
    Chivo_800ExtraBold,
    Chivo_900Black,
  });

  useEffect(() => {
    void Promise.all([loadPreferences(), loadHistory(), loadSeenCards(), loadGames()])
      .then(([storedPreferences, storedHistory, storedSeenCards, storedGames]) => {
        if (storedPreferences) setPreferences(storedPreferences);
        setHistory(storedHistory);
        setSeenCards(storedSeenCards);
        if (!storedGames) return;
        const nextGames = closeInactiveGame(storedGames, Date.now());
        setGames(nextGames);
        if (nextGames !== storedGames) void saveGames(nextGames);
      })
      .finally(() => setHydrated(true));
  }, []);

  const decks = useMemo(() => getDecks(preferences.region), [preferences.region]);
  const [openDeckId, setOpenDeckId] = useState(decks[0]!.id);
  const openDeck = decks.find((deck) => deck.id === openDeckId) ?? decks[0]!;

  const changePreferences = (changes: Partial<Preferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...changes };
      void savePreferences(next);
      return next;
    });
  };

  const changeGames = (change: (games: GamesState) => GamesState) => {
    setGames((current) => {
      const next = change(current);
      void saveGames(next);
      return next;
    });
  };
  const changeCurrentGame = (change: (game: Game) => Game) =>
    changeGames((state) => ({ ...state, current: change(state.current) }));

  // Moving on is accepting what was done, so the chance to undo it ends.
  const goTo = (next: Screen) => {
    setUndo(null);
    setPlayersOpen(false);
    setScreen(next);
  };
  const goHome = () => goTo({ name: 'home' });
  const goToSettings = () => goTo({ name: 'settings' });

  const startRound = (deckId: string) => {
    setOpenDeckId(deckId);
    goTo({ name: 'game', practice: !preferences.hasPracticed });
  };

  const finishRound = (result: RoundResult, shownCardIds: string[]) => {
    roundInProgressRef.current = false;
    goTo({ name: 'results', result });
    const now = Date.now();
    const nextSeenCards = { ...seenCards, ...Object.fromEntries(shownCardIds.map((id) => [id, now])) };
    setSeenCards(nextSeenCards);
    void saveSeenCards(nextSeenCards);
    changeCurrentGame((game) => addRound(game, result));
    void saveRound(result).then(setHistory);
  };

  const removeFromGame = (name: string) => {
    const before = games.current;
    changeCurrentGame((game) => removePlayer(game, name));
    if (!before.rounds.some((round) => round.playerName === name)) return;
    setUndo({
      message: `Se quitó a ${name}`,
      apply: (state) => ({ ...state, current: restorePlayer(state.current, before, name) }),
    });
  };

  const finishGame = () => {
    const before = games;
    changeGames((state) => endGame(state));
    if (before.current.rounds.length) {
      goTo({ name: 'final', game: before.current });
      return;
    }
    goHome();
    setUndo({ message: 'Se quitaron los nombres', apply: () => before });
  };

  const deletePast = (message: string, change: (games: GamesState) => GamesState) => {
    const { past } = games;
    changeGames(change);
    setUndo({ message, apply: (state) => ({ ...state, past }) });
  };

  const continueLastGame = () => {
    changeGames((state) => resumeLastGame(state));
    goHome();
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status !== 'active' || !hydrated || roundInProgressRef.current) return;
      const closed = closeInactiveGame(games, Date.now());
      if (closed === games) return;
      changeGames(() => closed);
      goHome();
    });
    return () => subscription.remove();
  });

  if (!hydrated || (!fontsLoaded && !fontError)) {
    return (
      <View style={styles.loading}>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (!preferences.hasCompletedOnboarding) {
    return (
      <>
        <StatusBar style="light" />
        <FirstLaunchScreen
          detectedRegion={preferences.region}
          onDone={(region) => changePreferences({ region, hasCompletedOnboarding: true })}
        />
      </>
    );
  }

  if (screen.name === 'game' || screen.name === 'practice') {
    const isOnlyPractice = screen.name === 'practice';
    return (
      <GameScreen
        deck={openDeck}
        initialDuration={history[0]?.duration ?? 60}
        playerName={getTurn(games.current) ?? ''}
        preferences={preferences}
        seenCards={seenCards}
        startsWithPractice={isOnlyPractice || screen.practice}
        onExit={isOnlyPractice ? goToSettings : goHome}
        onFinish={finishRound}
        onPracticed={() => {
          changePreferences({ hasPracticed: true });
          if (isOnlyPractice) goToSettings();
        }}
        onStart={() => { roundInProgressRef.current = true; }}
      />
    );
  }
  if (screen.name === 'wheel') {
    return (
      <>
        <StatusBar style="dark" />
        <WheelScreen decks={decks} hapticsEnabled={preferences.hapticsEnabled} onClose={goHome} onPlay={startRound} />
      </>
    );
  }
  if (screen.name === 'results') {
    const { result } = screen;
    return (
      <>
        <StatusBar style={result.deck.onColor === colors.white ? 'light' : 'dark'} />
        <ResultsScreen
          game={games.current}
          result={result}
          onAddPlayer={(name) => changeCurrentGame((game) => addPlayer(game, name))}
          onClaim={(name) => changeCurrentGame((game) => claimRound(game, result.id, name))}
          onHome={goHome}
          onMove={(name, isTypo) => changeCurrentGame((game) => moveRound(game, result.id, name, isTypo))}
          onNext={() => startRound(result.deck.id)}
        />
      </>
    );
  }
  if (screen.name === 'final') {
    return (
      <>
        <StatusBar style="dark" />
        <FinalScreen
          game={screen.game}
          onDone={goHome}
          onRematch={() => {
            changeGames((state) => reuseLastPlayers(state));
            goHome();
          }}
          onResume={continueLastGame}
        />
      </>
    );
  }
  if (screen.name === 'settings') {
    return (
      <>
        <StatusBar style="dark" />
        <SettingsScreen
          preferences={preferences}
          onBack={goHome}
          onChange={changePreferences}
          onPractice={() => goTo({ name: 'practice' })}
        />
      </>
    );
  }

  const undoBar = undo && !playersOpen ? (
    <UndoBar
      message={undo.message}
      onDismiss={() => setUndo(null)}
      onUndo={() => {
        changeGames(undo.apply);
        setUndo(null);
      }}
    />
  ) : null;

  if (screen.name === 'scoreboard') {
    return (
      <WithUndoBar bar={undoBar}>
        <ScoreboardScreen
          games={games}
          onBack={goHome}
          onDelete={(id) => deletePast('Partida borrada', (state) => deletePastGame(state, id))}
          onDeleteAll={() => deletePast('Partidas borradas', deletePastGames)}
          onEndGame={finishGame}
          onResume={continueLastGame}
        />
      </WithUndoBar>
    );
  }

  return (
    <WithUndoBar bar={undoBar}>
      <HomeScreen
        decks={decks}
        hasScoreboard={games.current.players.length > 0 || games.past.length > 0}
        openDeckId={openDeck.id}
        playerName={getTurn(games.current)}
        onOpenDeck={setOpenDeckId}
        onOpenPlayers={() => {
          setUndo(null);
          setPlayersOpen(true);
        }}
        onOpenScoreboard={() => goTo({ name: 'scoreboard' })}
        onOpenSettings={goToSettings}
        onOpenWheel={() => goTo({ name: 'wheel' })}
        onPlay={startRound}
      />
      <PlayersSheet
        decks={decks}
        game={games.current}
        lastPlayers={games.past[0]?.players ?? []}
        visible={playersOpen}
        onAdd={(name) => changeCurrentGame((game) => addPlayer(game, name))}
        onChoose={(name) => changeCurrentGame((game) => choosePlayer(game, name))}
        onClaim={(roundId, name) => changeCurrentGame((game) => claimRound(game, roundId, name))}
        onClose={() => setPlayersOpen(false)}
        onEndGame={finishGame}
        onRemove={removeFromGame}
        onReuse={() => changeGames((state) => reuseLastPlayers(state))}
      />
    </WithUndoBar>
  );
}

/** The bar takes the bottom of the screen, home indicator included, and the screen gets the rest. */
function WithUndoBar({ bar, children }: { bar: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.withBar}>
      <StatusBar style="dark" />
      <View style={styles.aboveBar}>
        <SafeAreaInsetsContext.Provider value={bar ? { ...insets, bottom: 0 } : insets}>{children}</SafeAreaInsetsContext.Provider>
      </View>
      {bar}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.table },
  withBar: { flex: 1, backgroundColor: colors.table },
  aboveBar: { flex: 1 },
});
