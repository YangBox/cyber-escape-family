import { useState, useCallback, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { S01_EVENTS, getEventById } from '../data/scenes/s01-midnight';
import { checkCondition } from '../engine/condition';
import { determineEnding } from '../engine/GameEngine';
import { Choice, StoryLogEntry } from '../types';
import { getImageForEvent } from '../data/imageMap';
import StatusBar from './StatusBar';
import StoryPanel from './StoryPanel';
import Choices from './Choices';
import Inventory from './Inventory';
import PhoneDialer from './PhoneDialer';

// 死亡结局节点 → 死因映射。当玩家通过叙事路径到达这些节点时（即使 stats 未达阈值），
// 必须显式传 deathCause，否则 determineEnding 会误判为"狼狈逃生"。
const DEATH_NODE_TO_CAUSE: Record<string, string> = {
  's01_death_smoke': 'smoke',
  's01_death_injury': 'injury',
  's01_jump_death': 'jump',
  's01_death_grandma': 'smoke',
};

export default function GameScreen() {
  const playerStats = useGameStore(s => s.playerStats);
  const environment = useGameStore(s => s.environment);
  const inventory = useGameStore(s => s.inventory);
  const flags = useGameStore(s => s.flags);
  const karma = useGameStore(s => s.karma);
  const elapsedTime = useGameStore(s => s.elapsedTime);
  const currentNodeId = useGameStore(s => s.currentNodeId);
  const previousNodeId = useGameStore(s => s.previousNodeId);
  const rescuedCount = useGameStore(s => s.rescuedCount);
  const advanceNode = useGameStore(s => s.advanceNode);
  const goBack = useGameStore(s => s.goBack);
  const applyEffects = useGameStore(s => s.applyEffects);
  const addToLog = useGameStore(s => s.addToLog);
  const setEndingResult = useGameStore(s => s.setEndingResult);
  const startCountdown = useGameStore(s => s.startCountdown);

  const [textComplete, setTextComplete] = useState(false);
  const [showInv, setShowInv] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  // 启动倒计时
  useEffect(() => {
    startCountdown();
  }, [startCountdown]);

  // 获取当前事件
  const currentEvent = getEventById(currentNodeId);

  // 处理 ##REPLAY## 标记
  useEffect(() => {
    if (currentNodeId === '##REPLAY##') {
      const log = useGameStore.getState().storyLog;
      const correctRatio = log.length > 0 ? log.filter(e => e.tags?.correct).length / log.length : 0;
      const result = determineEnding(playerStats, karma, rescuedCount, undefined, correctRatio);
      setEndingResult(result);
    }
  }, [currentNodeId, playerStats, karma, rescuedCount, setEndingResult]);

  // 处理自动推进事件（isLocation 类型）
  useEffect(() => {
    if (currentEvent?.isLocation && textComplete) {
      const timer = setTimeout(() => {
        if (currentEvent.choices.length > 0) {
          const firstChoice = currentEvent.choices[0];
          if (firstChoice) {
            handleChoose(firstChoice);
          }
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [currentEvent, textComplete]);

  const tick = useGameStore(s => s.tick);

  // 每秒被动时间推进 + 环境恶化
  useEffect(() => {
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // 应用 onEnter 效果（仅第一次进入节点时）
  const enteredNodes = useGameStore(s => s.enteredNodes);
  const markEntered = useGameStore(s => s.markEntered);
  useEffect(() => {
    if (currentEvent?.onEnter && !enteredNodes.includes(currentNodeId)) {
      applyEffects([currentEvent.onEnter]);
      markEntered(currentNodeId);
    }
  }, [currentNodeId, currentEvent?.onEnter]);

  const handleChoose = useCallback((choice: Choice) => {
    setTextComplete(false);

    // 使用最新状态
    const state = useGameStore.getState();
    const prevNodeId = state.currentNodeId;

    // 记录日志
    const entry: StoryLogEntry = {
      eventId: state.currentNodeId,
      text: currentEvent?.text || '',
      chosenOption: choice.text,
      effects: choice.effects,
      knowledgePoint: choice.knowledgePoint,
      tags: choice.tags,
      timestamp: state.elapsedTime,
    };
    addToLog(entry);

    // 应用效果
    applyEffects(choice.effects);

    // 检查是否已触发死亡阈值（currentNodeId 被 advanceNode 改变）
    const afterState = useGameStore.getState();
    if (afterState.currentNodeId !== prevNodeId) {
      return; // 死亡/结局已触发，不再推进
    }

    // 推进到下一节点
    if (choice.nextEventId) {
      if (choice.nextEventId === '##REPLAY##') {
        // 特殊标记，使用当前状态来判定结局
        const stateNow = useGameStore.getState();
        const log = stateNow.storyLog;
        const correctRatio = log.length > 0 ? log.filter(e => e.tags?.correct).length / log.length : 0;
        const deathCause = DEATH_NODE_TO_CAUSE[stateNow.currentNodeId];
        const result = determineEnding(stateNow.playerStats, stateNow.karma, stateNow.rescuedCount, deathCause, correctRatio);
        setEndingResult(result);
        return;
      }
      advanceNode(choice.nextEventId);
    }
  }, [currentEvent, addToLog, applyEffects, advanceNode, setEndingResult]);

  if (!currentEvent) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-fire-bg">
        <p className="text-fire-text/40">加载场景中...</p>
      </div>
    );
  }

  // 过滤可见选项
  const visibleChoices = currentEvent.choices.filter(c =>
    checkCondition(c.condition, playerStats, environment, inventory, flags, karma, elapsedTime)
  );

  // 获取当前事件背景图
  const bgImage = getImageForEvent(currentNodeId);

  return (
    <div className="w-full h-full flex flex-col relative" style={{ background: 'var(--bg-deep)' }}>
      {/* 背景图——透明度调高让画面可见，加 Ken Burns 缓慢动效 */}
      {bgImage && (
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            key={bgImage}
            src={bgImage}
            alt=""
            className="w-full h-full object-cover animate-ken-burns"
            draggable={false}
          />
          {/* 三层渐变叠加：顶部稍暗（让 HUD 可读）+ 中部最透 + 底部加深（让选项区可读）*/}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(180deg, rgba(6,8,15,0.85) 0%, rgba(6,8,15,0.35) 30%, rgba(6,8,15,0.45) 60%, rgba(6,8,15,0.92) 100%)'
          }} />
          {/* 暖色光晕（火焰氛围） */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'radial-gradient(ellipse at top, rgba(249,115,22,0.12) 0%, transparent 50%)'
          }} />
        </div>
      )}
      {/* 内容层（在背景之上） */}
      <div className="relative z-10 flex flex-col h-full">
      {/* Top Status Bar */}
      <StatusBar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Story Text */}
        <StoryPanel
          key={currentNodeId}
          text={currentEvent.text}
          onComplete={() => setTextComplete(true)}
        />

        {/* Choices (only show when text is complete) */}
        {textComplete && !currentEvent.isEnding && (
          <Choices
            choices={visibleChoices}
            onChoose={handleChoose}
            disabled={false}
          />
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 glass border-t" style={{ borderColor: 'var(--line)' }}>
        <button
          onClick={() => setShowInv(true)}
          className={`text-[11px] hover:text-fire-text transition-colors flex items-center gap-1.5 ${
            inventory.length > 0 ? 'text-amber-400' : 'text-text-dim'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          背 包
          {inventory.length > 0 && (
            <span className="font-bold font-mono">({inventory.length})</span>
          )}
        </button>

        <button
          onClick={() => setShowPhone(true)}
          className="text-[11px] text-text-dim hover:text-red-400 transition-colors flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
          </svg>
          1 1 9
        </button>

        <button
          onClick={() => previousNodeId && goBack()}
          disabled={!previousNodeId}
          className={`text-[11px] transition-colors flex items-center gap-1 ${
            previousNodeId 
              ? 'text-text-dim hover:text-fire-text cursor-pointer' 
              : 'text-text-dim/30 cursor-not-allowed'
          }`}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
          </svg>
          上一步
        </button>
      </div>

      {/* Overlay Panels */}
      <Inventory open={showInv} onClose={() => setShowInv(false)} />
      <PhoneDialer open={showPhone} onClose={() => setShowPhone(false)} />
    </div>
    </div>
  );
}
