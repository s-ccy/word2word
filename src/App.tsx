import { useState } from 'react';
import GameBoard from './components/GameBoard.js';
import GameOptions from './components/GameOptions.js';
import GameResults from './components/GameResults.js';
import HelpPage from './components/HelpPage.js';
import LoadingScreen from './components/LoadingScreen.js';
import MainMenu from './components/MainMenu.js';
import PlayerSetup from './components/PlayerSetup.js';
import WordLengthSelection from './components/WordLengthSelection.js';
import { useDictionary } from './hooks/useDictionary.js';
import { useGame } from './hooks/useGame.js';
import { useSettings } from './hooks/useSettings.js';
import { GAME_STATUS } from './game/gameReducer.js';
import { unlockAudio } from './services/audioService.js';

type Screen = 'menu' | 'options' | 'help' | 'setup' | 'length' | 'game';

export default function App() {
  const [settings, updateSettings] = useSettings();
  const dictionary = useDictionary(settings.dictionary);
  const game = useGame({ soundEnabled: settings.soundEnabled });
  const [screen, setScreen] = useState<Screen>('menu');
  const [startError, setStartError] = useState('');

  if (dictionary.status !== 'ready') {
    return <LoadingScreen status={dictionary.status} error={dictionary.error} onRetry={dictionary.retry} />;
  }

  const startWithLength = (wordLength: number) => {
    try {
      game.startGame({
        roster: settings.roster,
        orderMode: settings.orderMode,
        wordLength,
        thinkingDelay: settings.thinkingDelay,
        minSteps: settings.minSteps,
      });
      setStartError('');
      setScreen('game');
    } catch (error) {
      setStartError(error instanceof Error && error.message ? error.message : 'The game could not be started.');
      setScreen('length');
    }
  };

  const quitToMenu = () => {
    game.resetGame();
    setScreen('menu');
  };

  if (screen === 'options') {
    return (
      <GameOptions
        settings={settings}
        onChange={(patch) => {
          if (patch.soundEnabled) unlockAudio();
          updateSettings(patch);
        }}
        onBack={() => setScreen('menu')}
      />
    );
  }

  if (screen === 'help') {
    return <HelpPage onBack={() => setScreen('menu')} />;
  }

  if (screen === 'setup') {
    return (
      <PlayerSetup
        initialRoster={settings.roster}
        initialOrderMode={settings.orderMode}
        onBack={() => setScreen('menu')}
        onContinue={({ roster, orderMode }) => {
          updateSettings({ roster, orderMode });
          setScreen('length');
        }}
      />
    );
  }

  if (screen === 'length') {
    return (
      <WordLengthSelection
        error={startError}
        onSelect={startWithLength}
        onBack={() => setScreen('setup')}
      />
    );
  }

  if (screen === 'game' && game.state.status === GAME_STATUS.FINISHED) {
    return (
      <GameResults
        state={game.state}
        onPlayAgain={() => startWithLength(game.state.wordLength)}
        onChangeLength={() => {
          game.resetGame();
          setScreen('length');
        }}
        onMainMenu={quitToMenu}
      />
    );
  }

  if (screen === 'game' && game.state.status === GAME_STATUS.PLAYING) {
    return (
      <GameBoard
        state={game.state}
        currentPlayer={game.currentPlayer}
        onBegin={game.beginGame}
        onSubmit={game.submitWord}
        onSkip={game.skipTurn}
        onNext={game.nextPlayer}
        onQuit={quitToMenu}
      />
    );
  }

  return (
    <MainMenu
      onStart={() => setScreen('setup')}
      onOptions={() => setScreen('options')}
      onHelp={() => setScreen('help')}
    />
  );
}
