import { useGameStore } from './store/gameStore';
import StartScreen from './components/StartScreen';
import ShopScreen from './components/ShopScreen';
import GameScreen from './components/GameScreen';
import GameOver from './components/GameOver';
import ReplayScreen from './components/ReplayScreen';

export default function App() {
  const phase = useGameStore(s => s.phase);
  const showReplay = useGameStore(s => s.showReplay);

  // 当 showReplay 为 true 时，显示复盘界面
  if (showReplay) {
    return (
      <div className="w-full h-full max-w-2xl mx-auto bg-fire-bg relative overflow-hidden">
        <ReplayScreen />
      </div>
    );
  }

  const renderScreen = () => {
    switch (phase) {
      case 'start':
        return <StartScreen />;
      case 'config':
        return <ShopScreen />;
      case 'playing':
        return <GameScreen />;
      case 'ended':
        return <GameOver />;
      default:
        return <StartScreen />;
    }
  };

  return (
    <div className="w-full h-full max-w-2xl mx-auto bg-fire-bg relative overflow-hidden">
      {renderScreen()}
    </div>
  );
}
