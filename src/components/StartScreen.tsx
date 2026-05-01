import { useGameStore, GameMode } from '../store/gameStore';

export default function StartScreen() {
  const setPhase = useGameStore(s => s.setPhase);
  const setGameMode = useGameStore(s => s.setGameMode);

  const handleStart = (mode: GameMode) => {
    setGameMode(mode);
    setPhase('config');
  };

  return (
    <div className="w-full h-full relative overflow-hidden">
      {/* 背景图层 */}
      <div className="absolute inset-0 z-0">
        <img
          src="/page-bg.jpg"
          alt=""
          className="w-full h-full object-cover"
          draggable={false}
        />
      </div>

      {/* 烟雾氛围 */}
      <div className="absolute inset-0 pointer-events-none z-5">
        <div
          className="absolute w-[400px] h-[400px] rounded-full"
          style={{
            top: '-150px',
            left: '-150px',
            background: 'radial-gradient(circle, rgba(249,115,22,0.15), transparent 70%)',
            filter: 'blur(60px)',
            animation: 'drift 10s ease-in-out infinite',
          }}
        />
        <div
          className="absolute w-[350px] h-[350px] rounded-full"
          style={{
            bottom: '-100px',
            right: '-100px',
            background: 'radial-gradient(circle, rgba(220,38,38,0.12), transparent 70%)',
            filter: 'blur(50px)',
            animation: 'drift 13s ease-in-out infinite',
            animationDelay: '-4s',
          }}
        />
      </div>

      {/* 主内容 */}
      <div className="relative z-10 flex flex-col h-full p-8 pt-14">
        {/* 标题区 - 顶部 */}
        <div className="text-center flex-shrink-0">
          <div className="text-xs tracking-[0.3em] text-orange-400/70 mb-3">
            CYBER ESCAPE
          </div>
          <div
            className="text-[64px] leading-none font-black text-orange-500 mb-4"
            style={{ textShadow: '0 0 30px rgba(249,115,22,0.5), 0 0 60px rgba(249,115,22,0.3)' }}
          >
            逃掉了吗
          </div>
          <div className="text-[32px] leading-none font-black text-white">
            赛博逃生
          </div>
          <div className="text-sm tracking-[0.5em] text-white/80 mt-3 font-bold" style={{ fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            家 庭 篇
          </div>
        </div>

        {/* 中间区域 - 火焰图标 */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(249,115,22,0.3), transparent 65%)',
                filter: 'blur(20px)',
                animation: 'pulse-warn 3s ease-in-out infinite',
              }}
            />
            <svg width="60" height="60" viewBox="0 0 80 80" className="relative opacity-80">
              <path
                d="M40 70 C 20 70, 15 50, 25 35 C 25 50, 35 50, 40 35 C 45 25, 55 20, 55 35 C 65 30, 65 50, 60 60 C 55 68, 48 70, 40 70 Z"
                fill="url(#flame-grad)"
              />
              <defs>
                <linearGradient id="flame-grad" x1="0" x2="0" y1="100%" y2="0">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="50%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* 底部区域 - 描述和按钮 */}
        <div className="flex-shrink-0 space-y-4 max-w-sm mx-auto w-full">
          <p className="text-center text-sm text-gray-300/90 leading-relaxed font-bold" style={{ fontFamily: '"Microsoft YaHei", "微软雅黑", sans-serif', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
            一场火灾，<span className="text-orange-300 font-medium">每一个选择</span>都决定生死
          </p>

          {/* 逃生专家模式 */}
          <button
            onClick={() => handleStart('expert')}
            className="w-full py-4 rounded-2xl font-bold tracking-widest text-base relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
              boxShadow: '0 12px 40px -10px rgba(234,88,12,0.7), inset 0 1px 0 rgba(255,255,255,0.15)',
              color: 'white',
            }}
          >
            <div className="flex items-center justify-center gap-2.5">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>逃 生 专 家</span>
            </div>
            <div className="text-[10px] font-normal tracking-normal mt-1 opacity-60">
              5分钟限时 · 时间用尽即失败
            </div>
          </button>

          {/* 教学模式 */}
          <button
            onClick={() => handleStart('teaching')}
            className="w-full py-4 rounded-2xl font-bold tracking-widest text-base relative overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] border border-white/15"
            style={{
              background: 'rgba(255,255,255,0.06)',
              backdropFilter: 'blur(20px)',
              color: 'white',
            }}
          >
            <div className="flex items-center justify-center gap-2.5">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span>教 学 模 式</span>
            </div>
            <div className="text-[10px] font-normal tracking-normal mt-1 opacity-60">
              无时间限制 · 从容学习
            </div>
          </button>
        </div>

        {/* 底部署名 */}
        <p className="text-[10px] text-white/80 text-center leading-relaxed mt-6 flex-shrink-0">
          天下无火 · 倾心打造
        </p>
      </div>

      {/* 动画样式 */}
      <style>{`
        @keyframes drift {
          0%, 100% { transform: translateX(0) translateY(0) scale(1); opacity: 0.4; }
          50% { transform: translateX(30px) translateY(-15px) scale(1.05); opacity: 0.6; }
        }
        @keyframes pulse-warn {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.95); }
        }
      `}</style>
    </div>
  );
}
