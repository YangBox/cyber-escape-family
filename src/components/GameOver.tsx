import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { getImageForEvent } from '../data/imageMap';
import ShareCard from './ShareCard';

/**
 * 结局画面（ui-mockup v0.2 风格）
 * - 死亡：红色基调 + 死因卡 + 致命决策卡
 * - 胜利：青色基调 + 评分环 + 五星评级 + 功德分卡
 * - 完美结局：特殊标识
 */
export default function GameOver() {
  const endingResult = useGameStore(s => s.endingResult);
  const storyLog = useGameStore(s => s.storyLog);
  const karma = useGameStore(s => s.karma);
  const elapsedTime = useGameStore(s => s.elapsedTime);
  const currentNodeId = useGameStore(s => s.currentNodeId);
  const resetGame = useGameStore(s => s.resetGame);
  const setShowReplay = useGameStore(s => s.setShowReplay);
  const [showShare, setShowShare] = useState(false);

  if (!endingResult) return null;

  const isDeath = endingResult.type === 'death';
  const isPerfect = endingResult.type === 'perfect';
  const score = endingResult.score;
  const isTimeout = endingResult.deathCause === 'timeout';

  const correctCount = storyLog.filter(e => e.tags?.correct).length;
  const wrongCount = storyLog.filter(e => e.tags?.wrong).length;

  // 致命决策（死亡时找最近的错误选择）
  const fatalChoice = isDeath
    ? [...storyLog].reverse().find(e => e.tags?.wrong)
    : null;

  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // 评分环
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  // 颜色主题
  const accentRgba = isDeath ? '220,38,38' : isPerfect ? '20,184,166' : '20,184,166';

  // 星级（基于 score）
  const stars = isDeath ? 0 : Math.min(5, Math.max(1, Math.round(score / 20)));

  // 背景图
  const bgImage = getImageForEvent(currentNodeId);

  // 大标题
  const displayTitle = isTimeout ? '逃生失败' : endingResult.title;

  // 英文小标题
  const subtitle = isDeath
    ? (endingResult.deathCause === 'smoke' ? 'UNCONSCIOUS BY SMOKE' :
       endingResult.deathCause === 'jump' ? 'FALL FROM HEIGHTS' :
       endingResult.deathCause === 'injury' ? 'CRITICAL INJURY' :
       isTimeout ? 'TIME RAN OUT' : 'GAME OVER')
    : (isPerfect ? 'PERFECT ESCAPE' :
       endingResult.type === 'safe' ? 'MISSION COMPLETE' :
       'YOU SURVIVED');

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden" style={{ background: 'var(--bg-deep)' }}>
      {/* 背景图层 */}
      {bgImage && (
        <div className="absolute inset-0 z-0">
          <img
            src={bgImage}
            alt=""
            className="w-full h-full object-cover animate-ken-burns"
            draggable={false}
          />
          <div className="absolute inset-0" style={{
            background: isDeath
              ? 'linear-gradient(180deg, rgba(16,4,8,0.85) 0%, rgba(6,8,15,0.95) 100%)'
              : 'linear-gradient(180deg, rgba(5,25,20,0.80) 0%, rgba(6,8,15,0.95) 100%)'
          }} />
          <div className="absolute inset-0 pointer-events-none" style={{
            background: isDeath
              ? 'radial-gradient(ellipse at center, rgba(127,29,29,0.3) 0%, transparent 70%)'
              : 'radial-gradient(ellipse at top, rgba(20,184,166,0.2) 0%, transparent 60%)'
          }} />
        </div>
      )}

      {/* 内容层 */}
      <div className="relative z-10 flex flex-col h-full overflow-y-auto px-6 pt-10 pb-6">
        {/* 顶部标题 */}
        <div className="text-center mb-3">
          <div className={`text-[10px] tracking-[0.5em] mb-2 ${
            isDeath ? 'text-red-500/70' : 'text-teal-400/80'
          }`}>
            {isDeath ? '◤ G A M E   O V E R ◥' : '▲  ' + subtitle + '  ▲'}
          </div>

          <h2
            className={`text-3xl md:text-4xl font-black mb-1 tracking-wider ${isDeath ? 'text-red-500' : 'text-white'}`}
            style={{ textShadow: `0 0 30px rgba(${accentRgba},0.4)` }}
          >
            {displayTitle}
          </h2>

          {isDeath && (
            <p className="text-xs text-gray-500 tracking-widest">{subtitle}</p>
          )}
        </div>

        {/* 评分环 */}
        <div className="flex justify-center my-4">
          <div className="relative w-36 h-36">
            <svg width="144" height="144" className="-rotate-90">
              <circle cx="72" cy="72" r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="none" />
              {!isDeath ? (
                <>
                  <defs>
                    <linearGradient id="score-grad" gradientTransform="rotate(90)">
                      <stop offset="0%" stopColor="#14b8a6" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="72" cy="72" r={radius}
                    stroke="url(#score-grad)" strokeWidth="6" fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ filter: 'drop-shadow(0 0 12px rgba(20,184,166,0.6))', transition: 'stroke-dashoffset 1.2s ease-out' }}
                  />
                </>
              ) : (
                <circle
                  cx="72" cy="72" r={radius}
                  stroke="#dc2626" strokeWidth="6" fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference}
                  style={{ filter: 'drop-shadow(0 0 8px rgba(220,38,38,0.5))' }}
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`text-5xl font-black font-mono leading-none ${isDeath ? 'text-red-500' : 'text-white'}`}>
                {score}
              </div>
              <div className="text-[10px] text-gray-500 mt-1">/ 100</div>
              {!isDeath && stars > 0 && (
                <div className="flex gap-0.5 mt-1.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < stars ? 'text-amber-400' : 'text-amber-400/30'}>★</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 描述 */}
        <div
          className="rounded-xl p-4 mb-4 border"
          style={{
            background: 'rgba(13, 18, 32, 0.7)',
            backdropFilter: 'blur(20px)',
            borderColor: `rgba(${accentRgba},0.2)`,
          }}
        >
          <p className="text-[13px] text-gray-200 leading-[1.8]">
            {endingResult.description}
          </p>
        </div>

        {/* 数据 */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <Stat value={storyLog.length} label="决策" color={isDeath ? 'text-white' : 'text-teal-300'} accent={!isDeath} accentRgba={accentRgba} />
          <Stat value={correctCount} label="正确" color="text-teal-400" />
          <Stat value={wrongCount} label="错误" color="text-red-400" />
          <Stat value={timeStr} label="用时" color="text-white" small />
        </div>

        {/* 致命决策卡（仅死亡时） */}
        {isDeath && fatalChoice && (
          <div
            className="rounded-xl p-4 mb-4"
            style={{
              background: 'rgba(220,38,38,0.08)',
              border: '1px solid rgba(220,38,38,0.25)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="text-[10px] text-red-400 tracking-widest font-bold">致 命 决 策</span>
            </div>
            <p className="text-[12px] text-gray-300 leading-relaxed mb-2">
              你选择了：<span className="text-amber-300 font-medium">"{fatalChoice.chosenOption}"</span>
            </p>
            {fatalChoice.knowledgePoint && (
              <p className="text-[11px] text-gray-400 leading-relaxed">
                {fatalChoice.knowledgePoint}
              </p>
            )}
          </div>
        )}

        {/* 胜利时显示功德分 */}
        {!isDeath && karma !== 0 && (
          <div className="rounded-lg p-3 mb-4" style={{
            background: 'rgba(56,189,248,0.06)',
            border: '1px solid rgba(56,189,248,0.15)',
          }}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-cyan-300/80 tracking-widest font-medium">功 德 分</span>
              <span className={`text-2xl font-black font-mono ${karma > 0 ? 'text-amber-300' : 'text-red-400'}`}>
                {karma > 0 ? '+' : ''}{karma}
              </span>
            </div>
          </div>
        )}

        {/* 按钮 */}
        <div className="flex flex-col gap-2 mt-auto pt-4">
          {/* 主要按钮行 */}
          <div className="flex gap-2">
            <button
              onClick={() => resetGame()}
              className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
              style={{
                background: isDeath
                  ? 'linear-gradient(135deg, #dc2626, #991b1b)'
                  : 'linear-gradient(135deg, #14b8a6, #0891b2)',
                boxShadow: `0 8px 24px -8px rgba(${accentRgba},0.5)`,
              }}
            >
              {isDeath ? '重 新 开 始' : '再 玩 一 次'}
            </button>
            <button
              onClick={() => setShowReplay(true)}
              className="flex-1 py-3 rounded-xl text-sm font-bold transition-colors hover:bg-white/5"
              style={{
                color: isDeath ? '#5eead4' : '#cbd5e1',
                border: `1px solid ${isDeath ? 'rgba(20,184,166,0.4)' : 'rgba(255,255,255,0.15)'}`,
              }}
            >
              查 看 复 盘
            </button>
          </div>
          
          {/* 分享按钮 - 始终显示 */}
          <button
            onClick={() => setShowShare(true)}
            className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg, rgba(249,115,22,0.2) 0%, rgba(234,88,12,0.2) 100%)',
              border: '1px solid rgba(249,115,22,0.4)',
              color: '#f97316',
            }}
          >
            <div className="flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>分享到朋友圈</span>
            </div>
          </button>
        </div>
      </div>

      {/* 分享弹窗 */}
      <ShareCard
        open={showShare}
        data={{
          score,
          endingTitle: endingResult.title,
          endingType: endingResult.type,
          correctCount,
          wrongCount,
          karma,
        }}
        onClose={() => setShowShare(false)}
      />
    </div>
  );
}

interface StatProps {
  value: number | string;
  label: string;
  color: string;
  accent?: boolean;
  accentRgba?: string;
  small?: boolean;
}

function Stat({ value, label, color, accent, accentRgba, small }: StatProps) {
  return (
    <div
      className="text-center p-2 rounded-lg"
      style={{
        background: accent ? `rgba(${accentRgba},0.08)` : 'rgba(255,255,255,0.03)',
        border: accent ? `1px solid rgba(${accentRgba},0.15)` : 'none',
      }}
    >
      <div className={`${small ? 'text-base' : 'text-2xl'} font-black font-mono ${color}`}>
        {value}
      </div>
      <div className="text-[9px] text-gray-500 tracking-wider mt-0.5">{label}</div>
    </div>
  );
}
