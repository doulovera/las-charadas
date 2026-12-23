import {
  Chivo_400Regular,
  Chivo_500Medium,
  Chivo_700Bold,
  Chivo_800ExtraBold,
  Chivo_900Black,
  useFonts,
} from '@expo-google-fonts/chivo';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getDecks } from './src/data/decks';
import { detectDeviceRegion } from './src/data/regions';
import { addPlayer, addRound, createGame, removePlayer, startNewGame } from './src/lib/game';
import {
  loadGames, loadHistory, loadPreferences, loadSeenCards, saveGames, savePreferences, saveRound, saveSeenCards,
} from './src/lib/storage';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ResultsScreen } from './src/screens/ResultsScreen';
import { RoundSetupScreen } from './src/screens/RoundSetupScreen';
import { ScoreboardScreen } from './src/screens/ScoreboardScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { TutorialScreen } from './src/screens/TutorialScreen';
import { colors } from './src/theme';
import type { Game, GamesState, Preferences, ResolvedDeck, RoundConfig, RoundResult, SeenCards } from './src/types';

type Screen =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'scoreboard' }
  | { name: 'setup'; deck: ResolvedDeck; previous?: RoundConfig }
  | { name: 'tutorial'; config: RoundConfig }
  | { name: 'game'; config: RoundConfig }
  | { name: 'results'; result: RoundResult };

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
    region: detectedRegion,
    soundEnabled: true,
    hapticsEnabled: true,
  });
  const [history, setHistory] = useState<RoundResult[]>([]);
  const [seenCards, setSeenCards] = useState<SeenCards>({});
  const [games, setGames] = useState<GamesState>(() => ({ current: createGame(), past: [] }));
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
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
        if (storedGames) setGames(storedGames);
      })
      .finally(() => setHydrated(true));
  }, []);

  const decks = useMemo(() => getDecks(preferences.region), [preferences.region]);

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

  const finishRound = (result: RoundResult, shownCardIds: string[]) => {
    setScreen({ name: 'results', result });
    // Leaving before the first card shows up doesn't use up the player's turn.
    if (shownCardIds.length) {
      const now = Date.now();
      const nextSeenCards = { ...seenCards, ...Object.fromEntries(shownCardIds.map((id) => [id, now])) };
      setSeenCards(nextSeenCards);
      void saveSeenCards(nextSeenCards);
      changeCurrentGame((game) => addRound(game, result));
    }
    void saveRound(result).then(setHistory);
  };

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
        <StatusBar style="dark" />
        <OnboardingScreen
          detectedRegion={preferences.region}
          onComplete={(region) => changePreferences({ region, hasCompletedOnboarding: true })}
        />
      </>
    );
  }

  if (screen.name === 'settings') {
    return <><StatusBar style="dark" /><SettingsScreen preferences={preferences} onBack={() => setScreen({ name: 'home' })} onChange={changePreferences} /></>;
  }
  if (screen.name === 'scoreboard') {
    return (
      <>
        <StatusBar style="dark" />
        <ScoreboardScreen
          games={games}
          onAddPlayer={(name) => changeCurrentGame((game) => addPlayer(game, name))}
          onBack={() => setScreen({ name: 'home' })}
          onNewGame={(keepPlayers) => changeGames((state) => startNewGame(state, keepPlayers))}
          onRemovePlayer={(name) => changeCurrentGame((game) => removePlayer(game, name))}
        />
      </>
    );
  }
  if (screen.name === 'setup') {
    return (
      <>
        <StatusBar style="dark" />
        <RoundSetupScreen
          deck={screen.deck}
          game={games.current}
          initialDuration={screen.previous?.duration ?? history[0]?.duration ?? 60}
          initialPlayerName={screen.previous?.playerName}
          onAddPlayer={(name) => changeCurrentGame((game) => addPlayer(game, name))}
          onBack={() => setScreen({ name: 'home' })}
          onPlay={(config) => setScreen({ name: 'game', config })}
          onTutorial={(config) => setScreen({ name: 'tutorial', config })}
        />
      </>
    );
  }
  if (screen.name === 'tutorial') {
    return <><StatusBar style="dark" /><TutorialScreen config={screen.config} onBack={() => setScreen({ name: 'setup', deck: screen.config.deck, previous: screen.config })} onStart={() => setScreen({ name: 'game', config: screen.config })} /></>;
  }
  if (screen.name === 'game') {
    return <GameScreen config={screen.config} preferences={preferences} seenCards={seenCards} onFinish={finishRound} />;
  }
  if (screen.name === 'results') {
    return (
      <>
        <StatusBar style="dark" />
        <ResultsScreen
          result={screen.result}
          game={games.current}
          onHome={() => setScreen({ name: 'home' })}
          onPlayAgain={() => setScreen({ name: 'setup', deck: screen.result.deck })}
        />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <HomeScreen
        decks={decks}
        game={games.current}
        onOpenScoreboard={() => setScreen({ name: 'scoreboard' })}
        onOpenSettings={() => setScreen({ name: 'settings' })}
        onSelectDeck={(deck) => setScreen({ name: 'setup', deck })}
        regionCode={preferences.region}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: colors.table },
});
