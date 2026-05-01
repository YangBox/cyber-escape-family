import { useGameStore } from '../store/gameStore';

/**
 * HUD - 顶部状态栏
 * 第一行：烟雾、CO、温度
 * 第二行：逃生时限、体力、功德
 */
export default function StatusBar() {
  const playerStats = useGameStore(s => s.playerStats);
  const environment = useGameStore(s => s.environment);
  const elapsedTime = useGameStore(s => s.elapsedTime);
  const currentLocation = useGameStore(s => s.currentLocation);
  const gameMode = useGameStore(s => s.gameMode);
  const countdown = useGameStore(s => s.countdown);
  const countdownActive = useGameStore(s => s.countdownActive);
  const karma = useGameStore(s => s.karma);

  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // 倒计时显示
  const countdownMinutes = Math.floor(countdown / 60);
  const countdownSeconds = countdown % 60;
  const countdownStr = `${String(countdownMinutes).padStart(2, '0')}:${String(countdownSeconds).padStart(2, '0')}`;

  // 危险等级判定
  const dangerLevel =
    playerStats.smokeInhalation >= 70 || playerStats.injury >= 70 ? 'critical' :
    environment.smokeLevel >= 60 || environment.coPpm >= 3000 ? 'warning' :
    'normal';

  const dangerLabel = {
    critical: '危险',
    warning: '警示',
    normal: '火警',
  }[dangerLevel];

  const dangerColor = {
    critical: 'text-red-400',
    warning: 'text-amber-400',
    normal: 'text-orange-400',
  }[dangerLevel];

  // 第一行：环境数值
  // 烟雾条颜色
  const smokeBarColor =
    environment.smokeLevel >= 70 ? 'linear-gradient(90deg, #f59e0b, #ef4444)' :
    environment.smokeLevel >= 40 ? '#f59e0b' :
    '#facc15';
  const smokeNumColor =
    environment.smokeLevel >= 70 ? 'text-red-400 font-bold' :
    environment.smokeLevel >= 40 ? 'text-amber-400' :
    'text-gray-300';

  // CO 条颜色
  const coBarColor =
    environment.coPpm >= 5000 ? '#ef4444' :
    environment.coPpm >= 2000 ? '#f59e0b' :
    '#14b8a6';
  const coNumColor =
    environment.coPpm >= 5000 ? 'text-red-400 font-bold' :
    environment.coPpm >= 2000 ? 'text-amber-400' :
    'text-teal-400';

  // 温度条颜色
  const tempBarColor =
    environment.temperature >= 200 ? '#ef4444' :
    environment.temperature >= 100 ? '#f59e0b' :
    '#14b8a6';
  const tempNumColor =
    environment.temperature >= 200 ? 'text-red-400 font-bold' :
    environment.temperature >= 100 ? 'text-amber-400' :
    'text-teal-400';

  // 第二行：玩家数值
  // 倒计时条颜色
  const countdownBarColor =
    countdown <= 60 ? '#ef4444' :
    countdown <= 120 ? '#f59e0b' :
    '#14b8a6';
  const countdownNumColor =
    countdown <= 60 ? 'text-red-400 font-bold animate-pulse' :
    countdown <= 120 ? 'text-amber-400' :
    'text-teal-400';

  // 体力条颜色
  const stamBarColor =
    playerStats.stamina >= 60 ? '#14b8a6' :
    playerStats.stamina >= 30 ? '#f59e0b' :
    '#ef4444';
  const stamNumColor =
    playerStats.stamina >= 60 ? 'text-teal-400' :
    playerStats.stamina >= 30 ? 'text-amber-400' :
    'text-red-400 font-bold';

  // 功德条颜色
  const karmaBarColor =
    karma >= 50 ? '#fbbf24' :
    karma >= 0 ? '#14b8a6' :
    '#ef4444';
  const karmaNumColor =
    karma >= 50 ? 'text-amber-400 font-bold' :
    karma >= 0 ? 'text-teal-400' :
    'text-red-400 font-bold';

  return (
    <div className="px-4 pt-3 pb-2 relative">
      {/* HUD 卡片 */}
      <div className="rounded-xl p-3 border border-white/[0.06]" style={{
        background: dangerLevel === 'critical' ? 'rgba(40, 18, 8, 0.7)' : 'rgba(13, 18, 32, 0.7)',
        backdropFilter: 'blur(20px) saturate(180%)',
      }}>
        {/* 第一行：状态点 + 时间 + 位置 */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse-warn ${
              dangerLevel === 'critical' ? 'bg-red-500' :
              dangerLevel === 'warning' ? 'bg-amber-500' :
              'bg-orange-500'
            }`}></div>
            <span className={`text-[10px] tracking-[0.2em] font-bold ${dangerColor}`}>
              <span className="font-mono">{timeStr}</span> {dangerLabel}
            </span>
          </div>
          <span className="text-xs text-gray-400 font-mono truncate max-w-[140px]">
            {currentLocation}
          </span>
        </div>

        {/* 第二行：环境数值（烟雾、CO、温度） */}
        <div className="grid grid-cols-3 gap-2 text-[9px] mb-2">
          <Stat
            label="烟雾"
            value={Math.round(environment.smokeLevel)}
            barColor={smokeBarColor}
            numColor={smokeNumColor}
          />
          <Stat
            label="CO"
            value={Math.round(environment.coPpm)}
            barColor={coBarColor}
            numColor={coNumColor}
            unit="ppm"
          />
          <Stat
            label="温度"
            value={Math.round(environment.temperature)}
            barColor={tempBarColor}
            numColor={tempNumColor}
            unit="°C"
          />
        </div>

        {/* 第三行：玩家数值（逃生时限、体力、功德） */}
        <div className="grid grid-cols-3 gap-2 text-[9px]">
          <Stat
            label="逃生时限"
            value={countdownActive ? countdown : 300}
            barColor={countdownBarColor}
            numColor={countdownNumColor}
            isCountdown={true}
            countdownStr={countdownActive ? countdownStr : '5:00'}
          />
          <Stat
            label="体力"
            value={Math.round(playerStats.stamina)}
            barColor={stamBarColor}
            numColor={stamNumColor}
          />
          <Stat
            label="功德"
            value={karma}
            barColor={karmaBarColor}
            numColor={karmaNumColor}
            showSign={true}
          />
        </div>

        {/* 模式提示 */}
        {gameMode === 'teaching' && (
          <div className="mt-1.5 text-[8px] text-cyan-400/60 text-center">
            教学模式 · 时间用尽可继续游戏
          </div>
        )}
      </div>

      {/* 危险时显示时间警示条 */}
      {dangerLevel !== 'normal' && (
        <div
          className="h-0.5 mt-2 rounded-full"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(239,68,68,0.15), transparent)',
            backgroundSize: '200% 100%',
            animation: 'timePulse 2s linear infinite',
          }}
        />
      )}
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
  barColor: string;
  numColor: string;
  isCountdown?: boolean;
  countdownStr?: string;
  unit?: string;
  showSign?: boolean;
}

function Stat({ label, value, barColor, numColor, isCountdown, countdownStr, unit, showSign }: StatProps) {
  // 倒计时模式下，进度条从100%开始递减
  const barWidth = isCountdown ? (value / 300) * 100 : Math.min(100, Math.max(0, value));
  
  // 格式化显示值
  let displayValue: string;
  if (isCountdown && countdownStr) {
    displayValue = countdownStr;
  } else if (showSign && value > 0) {
    displayValue = `+${value}`;
  } else if (unit) {
    displayValue = `${value}`;
  } else {
    displayValue = `${value}`;
  }

  return (
    <div>
      <div className="flex justify-between mb-0.5">
        <span className="text-gray-500">{label}</span>
        <span className={`font-mono ${numColor}`}>
          {displayValue}
          {unit && <span className="text-[7px] ml-0.5">{unit}</span>}
        </span>
      </div>
      <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${barWidth}%`,
            background: barColor,
          }}
        />
      </div>
    </div>
  );
}
