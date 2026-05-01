import { useGameStore } from '../store/gameStore';
import { STAT_LABELS } from '../types';

export default function PlayerStatus() {
  const playerStats = useGameStore(s => s.playerStats);
  const environment = useGameStore(s => s.environment);
  const karma = useGameStore(s => s.karma);

  const getBarColor = (value: number, type: 'high_is_good' | 'high_is_bad') => {
    if (type === 'high_is_good') {
      if (value >= 70) return 'bg-green-500';
      if (value >= 40) return 'bg-yellow-500';
      return 'bg-red-500';
    }
    // high_is_bad: smokeInhalation, panic, injury
    if (value <= 30) return 'bg-green-500';
    if (value <= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const statEntries: [string, number, 'high_is_good' | 'high_is_bad'][] = [
    ['stamina', playerStats.stamina, 'high_is_good'],
    ['awareness', playerStats.awareness, 'high_is_good'],
    ['heatTolerance', playerStats.heatTolerance, 'high_is_good'],
    ['smokeInhalation', playerStats.smokeInhalation, 'high_is_bad'],
    ['panic', playerStats.panic, 'high_is_bad'],
    ['injury', playerStats.injury, 'high_is_bad'],
  ];

  return (
    <div className="bg-fire-panel/90 backdrop-blur rounded-lg p-3 space-y-2">
      <div className="text-xs font-medium text-fire-text/60 tracking-wider mb-2">
        状态监测
      </div>
      {statEntries.map(([key, value, type]) => (
        <div key={key} className="space-y-0.5">
          <div className="flex justify-between text-xs">
            <span className="text-fire-text/80">{STAT_LABELS[key as keyof typeof STAT_LABELS]}</span>
            <span className={`font-mono ${value <= 30 && type === 'high_is_good' ? 'text-fire-danger' : value >= 70 && type === 'high_is_bad' ? 'text-fire-danger' : 'text-fire-text/60'}`}>
              {Math.round(value)}
            </span>
          </div>
          <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getBarColor(value, type)}`}
              style={{ width: `${Math.min(100, value)}%` }}
            />
          </div>
        </div>
      ))}

      {/* 环境信息 */}
      <div className="pt-2 mt-2 border-t border-white/5 space-y-1">
        <div className="text-xs font-medium text-fire-text/60">环境</div>
        <div className="grid grid-cols-2 gap-1 text-xs text-fire-text/60">
          <span>CO: {Math.round(environment.coPpm)} ppm</span>
          <span>温度: {Math.round(environment.temperature)}°C</span>
          <span>烟雾: {Math.round(environment.smokeLevel)}%</span>
          <span>功德: {karma}</span>
        </div>
      </div>
    </div>
  );
}
