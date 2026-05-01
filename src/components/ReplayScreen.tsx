import { useGameStore } from '../store/gameStore';
import { getEventById } from '../data/scenes/s01-midnight';
import { useState } from 'react';

/**
 * 复盘页 — 时间线视图（ui-mockup v0.2 风格）
 * 上半：每条决策一个图标卡片（✓ ⚐ !），紧凑可滚动
 * 下半：点击展开看原题 + 全部选项 + 知识点对比
 */
export default function ReplayScreen() {
  const storyLog = useGameStore(s => s.storyLog);
  const resetGame = useGameStore(s => s.resetGame);
  const setShowReplay = useGameStore(s => s.setShowReplay);
  const endingResult = useGameStore(s => s.endingResult);

  // 按 eventId 去重
  const seenEvents = new Set<string>();
  const uniqueEntries = storyLog.filter(entry => {
    if (seenEvents.has(entry.eventId)) return false;
    seenEvents.add(entry.eventId);
    return true;
  });

  // 默认展开所有决策
  const [expanded, setExpanded] = useState<Set<number>>(() => {
    const s = new Set<number>();
    uniqueEntries.forEach((_, i) => {
      s.add(i);
    });
    return s;
  });

  const toggle = (i: number) => {
    const next = new Set(expanded);
    if (next.has(i)) next.delete(i); else next.add(i);
    setExpanded(next);
  };

  const correctCount = uniqueEntries.filter(e => e.tags?.correct).length;
  const goodCount = uniqueEntries.filter(e => e.tags?.good).length;
  const wrongCount = uniqueEntries.filter(e => e.tags?.wrong).length;

  const isDeath = endingResult?.type === 'death';

  return (
    <div className="w-full h-full flex flex-col relative" style={{ background: 'var(--bg-deep)' }}>
      {/* 氛围背景 */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          className="absolute w-[300px] h-[300px] rounded-full"
          style={{
            top: '-100px',
            right: '-100px',
            background: 'radial-gradient(circle, rgba(20,184,166,0.12), transparent 70%)',
            filter: 'blur(40px)',
            animation: 'drift 8s ease-in-out infinite',
          }}
        />
        <div
          className="absolute w-[300px] h-[300px] rounded-full"
          style={{
            bottom: '-100px',
            left: '-100px',
            background: 'radial-gradient(circle, rgba(249,115,22,0.10), transparent 70%)',
            filter: 'blur(40px)',
            animation: 'drift 11s ease-in-out infinite',
            animationDelay: '-3s',
          }}
        />
      </div>

      {/* 内容 */}
      <div className="relative z-10 flex flex-col h-full">
        {/* 顶部 */}
        <div className="px-5 pt-4 pb-3 border-b border-white/[0.06]" style={{ background: 'rgba(13, 18, 32, 0.7)', backdropFilter: 'blur(20px)' }}>
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setShowReplay(false)}
              className="text-gray-500 hover:text-gray-200 text-xs flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
              返回
            </button>
            <span className="text-[10px] text-gray-500 tracking-widest">D E C I S I O N S</span>
          </div>

          <h2 className="text-xl font-black text-white mb-0.5">决策复盘</h2>
          <p className="text-xs text-gray-400">回顾你今晚做过的每一步选择</p>

          {/* 统计三栏 */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.15)' }}>
              <div className="text-2xl font-black text-teal-300 font-mono leading-none">{correctCount}</div>
              <div className="text-[9px] text-gray-500 mt-1 tracking-wider">正确</div>
            </div>
            <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.15)' }}>
              <div className="text-2xl font-black text-cyan-300 font-mono leading-none">{goodCount}</div>
              <div className="text-[9px] text-gray-500 mt-1 tracking-wider">次优</div>
            </div>
            <div className="rounded-lg p-2 text-center" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <div className="text-2xl font-black text-red-400 font-mono leading-none">{wrongCount}</div>
              <div className="text-[9px] text-gray-500 mt-1 tracking-wider">错误</div>
            </div>
          </div>
        </div>

        {/* 时间线 */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {uniqueEntries.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-12">没有决策记录</p>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-3">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15"></span>
                <span className="text-[10px] text-gray-500 tracking-[0.3em]">你 的 关 键 决 策</span>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15"></span>
              </div>

              <div className="relative">
                {/* 左侧时间线轴 */}
                <div className="absolute left-[10px] top-3 bottom-3 w-px bg-gradient-to-b from-white/10 via-white/15 to-white/5"></div>

                <div className="space-y-2">
                  {uniqueEntries.map((entry, i) => {
                    const event = getEventById(entry.eventId);
                    const isExpanded = expanded.has(i);
                    const tag = entry.tags;

                    const dotStyle = tag?.correct
                      ? 'bg-teal-500/30 border-teal-400/60 text-teal-300'
                      : tag?.good
                      ? 'bg-cyan-500/30 border-cyan-400/60 text-cyan-300'
                      : tag?.wrong
                      ? 'bg-red-500/30 border-red-400/60 text-red-300'
                      : 'bg-white/10 border-white/20 text-gray-500';

                    const icon = tag?.correct ? '✓' : tag?.good ? '⚐' : tag?.wrong ? '!' : '·';

                    return (
                      <div key={i} className="relative pl-8">
                        {/* 时间线节点 */}
                        <div className={`absolute left-0 top-2.5 w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-bold ${dotStyle}`}>
                          {icon}
                        </div>

                        {/* 卡片 */}
                        <button
                          onClick={() => toggle(i)}
                          className="w-full text-left rounded-lg transition-all border"
                          style={{
                            background: tag?.wrong
                              ? 'rgba(239,68,68,0.04)'
                              : 'rgba(255,255,255,0.02)',
                            borderColor: tag?.wrong
                              ? 'rgba(239,68,68,0.15)'
                              : 'rgba(255,255,255,0.06)',
                          }}
                        >
                          <div className="p-2.5">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div className="flex-1 min-w-0">
                                <div className="text-[12px] text-gray-200 leading-snug">
                                  {entry.chosenOption}
                                </div>
                              </div>
                              <span className="text-[9px] text-gray-500 font-mono shrink-0">
                                +{entry.timestamp}s
                              </span>
                            </div>
                            {entry.knowledgePoint && !isExpanded && (
                              <div className="text-[10px] text-gray-500 line-clamp-1">
                                💡 {entry.knowledgePoint}
                              </div>
                            )}
                          </div>

                          {/* 展开区 */}
                          {isExpanded && (
                            <div className="px-2.5 pb-2.5 pt-1 space-y-2 border-t border-white/[0.06]">
                              {/* 原题 */}
                              {event && (
                                <div className="text-[11px] text-gray-400 leading-relaxed pt-2 italic">
                                  "{event.text.split('\n').filter(Boolean).slice(0, 2).join(' ')}{event.text.split('\n').filter(Boolean).length > 2 ? '...' : ''}"
                                </div>
                              )}

                              {/* 你选项的知识点 */}
                              {entry.knowledgePoint && (
                                <div
                                  className="rounded-lg p-2.5"
                                  style={{
                                    background: tag?.wrong ? 'rgba(239,68,68,0.06)' : 'rgba(20,184,166,0.06)',
                                    border: `1px solid ${tag?.wrong ? 'rgba(239,68,68,0.2)' : 'rgba(20,184,166,0.2)'}`,
                                  }}
                                >
                                  <div className={`text-[9px] tracking-widest font-bold mb-1 ${tag?.wrong ? 'text-red-400' : 'text-teal-400'}`}>
                                    {tag?.wrong ? '⚠ 教 训' : '💡 知 识 点'}
                                  </div>
                                  <p className="text-[11px] text-gray-300 leading-relaxed">
                                    {entry.knowledgePoint}
                                  </p>
                                </div>
                              )}

                              {/* 错误时显示其他选项对比 */}
                              {tag?.wrong && event && (
                                <div className="space-y-1">
                                  <div className="text-[9px] text-gray-500 tracking-widest mt-2">本可以这样选：</div>
                                  {event.choices
                                    .filter(c => c.tags?.correct || c.tags?.good)
                                    .map((c, ci) => (
                                      <div
                                        key={ci}
                                        className="rounded p-2 text-[11px] leading-relaxed"
                                        style={{
                                          background: c.tags?.correct ? 'rgba(20,184,166,0.06)' : 'rgba(56,189,248,0.05)',
                                          border: `1px solid ${c.tags?.correct ? 'rgba(20,184,166,0.2)' : 'rgba(56,189,248,0.15)'}`,
                                        }}
                                      >
                                        <div className="flex items-start gap-1.5">
                                          <span className={`shrink-0 mt-0.5 ${c.tags?.correct ? 'text-teal-400' : 'text-cyan-400'}`}>
                                            {c.tags?.correct ? '✓' : '⚐'}
                                          </span>
                                          <div className="flex-1">
                                            <div className="text-gray-200 mb-0.5">{c.text}</div>
                                            {c.knowledgePoint && (
                                              <div className="text-gray-400 text-[10px] mt-0.5">
                                                {c.knowledgePoint}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </div>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 一句话学到 */}
              <div className="rounded-lg p-3 mt-5" style={{
                background: 'rgba(56,189,248,0.06)',
                border: '1px solid rgba(56,189,248,0.15)',
              }}>
                <div className="text-[10px] text-cyan-400 tracking-widest mb-1.5 font-bold">💡 一 句 话 学 到</div>
                <p className="text-[12px] text-gray-300 leading-relaxed">
                  {wrongCount > 0
                    ? '火灾决策的核心：先报警 + 关门 + 堵缝 + 找窗呼救——避难比强行通过浓烟区更安全。'
                    : '你已掌握了原地避难的标准流程：关门、堵缝、报警、呼救。下次试试帮助更多的人。'
                  }
                </p>
              </div>
            </>
          )}
        </div>

        {/* 底部 */}
        <div className="px-5 py-3 border-t border-white/[0.06]" style={{ background: 'rgba(13, 18, 32, 0.7)', backdropFilter: 'blur(20px)' }}>
          <div className="flex gap-2">
            <button
              onClick={resetGame}
              className="flex-1 py-2.5 rounded-lg text-sm font-bold text-white transition-all hover:brightness-110"
              style={{
                background: 'linear-gradient(135deg, #f97316, #ea580c)',
                boxShadow: '0 6px 18px -8px rgba(249,115,22,0.5)',
              }}
            >
              再 玩 一 次
            </button>
            <button
              onClick={() => window.open('https://www.119.gov.cn', '_blank')}
              className="flex-1 py-2.5 rounded-lg text-sm font-bold text-gray-400 border border-white/15 hover:bg-white/5 transition-colors"
            >
              了 解 更 多
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-600 mt-3">
            基于 NFPA 与应急管理部消防救援局公开数据 · 教育目的
          </p>
        </div>
      </div>
    </div>
  );
}
