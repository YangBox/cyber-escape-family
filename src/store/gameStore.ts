import { create } from 'zustand';
import {
  GamePhase,
  PlayerStats,
  EnvironmentState,
  EventEffect,
  EventNode,
  EndingResult,
  createDefaultStats,
  createDefaultEnvironment,
  StoryLogEntry,
} from '../types';
import { applyEffects, checkThresholds, determineEnding, ApplyEffectsResult } from '../engine/GameEngine';
import { applyFireProgression, getFireLevelByTime, FIRE_TIMELINE } from '../utils/fireProgression';

// 游戏模式
export type GameMode = 'expert' | 'teaching';

// 逃生时限（秒）
const ESCAPE_TIME_LIMIT = 300; // 5分钟

// 各场景的烟雾水平定义
const SCENE_SMOKE_LEVELS: Record<string, { smoke: number; co: number; temp: number; fire: number }> = {
  // 卧室阶段
  's01_start': { smoke: 0, co: 0, temp: 25, fire: 1 },
  's01_alarm': { smoke: 5, co: 50, temp: 28, fire: 1 },
  's01_first_reaction': { smoke: 10, co: 100, temp: 30, fire: 1 },
  
  // 卧室门阶段
  's01_judge_door': { smoke: 15, co: 200, temp: 35, fire: 1 },
  's01_door_hot': { smoke: 20, co: 300, temp: 40, fire: 2 },
  's01_door_hot_direct': { smoke: 40, co: 800, temp: 60, fire: 2 },
  
  // 准备撤离阶段
  's01_evac_prep': { smoke: 25, co: 400, temp: 45, fire: 2 },
  's01_assign_mask': { smoke: 25, co: 400, temp: 45, fire: 2 },
  's01_evac_family': { smoke: 30, co: 500, temp: 50, fire: 2 },
  
  // 走廊阶段
  's01_hallway_judge': { smoke: 50, co: 1200, temp: 80, fire: 3 },
  's01_help_grandma': { smoke: 40, co: 800, temp: 60, fire: 2 },
  's01_death_grandma': { smoke: 70, co: 3000, temp: 150, fire: 4 },
  
  // 楼道选择阶段
  's01_stairs_vs_elevator': { smoke: 55, co: 1500, temp: 90, fire: 3 },
  's01_elevator_death': { smoke: 80, co: 5000, temp: 200, fire: 5 },
  
  // 楼梯间阶段
  's01_stairs_down': { smoke: 45, co: 1000, temp: 70, fire: 3 },
  's01_stairs_5f': { smoke: 65, co: 2500, temp: 120, fire: 4 },
  's01_stairs_3f_smoke': { smoke: 85, co: 6000, temp: 250, fire: 5 },
  's01_stairs_crowd': { smoke: 50, co: 1200, temp: 80, fire: 3 },
  's01_stairs_crowd_fall': { smoke: 60, co: 2000, temp: 100, fire: 4 },
  's01_smoke_collapse': { smoke: 90, co: 8000, temp: 300, fire: 5 },
  
  // 避难阶段
  's01_shelter_room': { smoke: 30, co: 600, temp: 50, fire: 2 },
  's01_shelter_seal': { smoke: 20, co: 300, temp: 40, fire: 2 },
  's01_shelter_call': { smoke: 25, co: 400, temp: 45, fire: 2 },
  's01_shelter_wait': { smoke: 35, co: 800, temp: 55, fire: 3 },
  's01_shelter_other': { smoke: 25, co: 400, temp: 40, fire: 2 },
  's01_shelter_rescue': { smoke: 20, co: 300, temp: 35, fire: 2 },
  's01_shelter_bathroom_death': { smoke: 80, co: 6000, temp: 200, fire: 5 },
  's01_shelter_smoke_in': { smoke: 75, co: 5000, temp: 180, fire: 4 },
  
  // 结局阶段
  's01_ending_rescued': { smoke: 15, co: 200, temp: 30, fire: 1 },
  's01_ending_rescued_conflict': { smoke: 20, co: 300, temp: 35, fire: 1 },
  's01_ending_safe_good': { smoke: 5, co: 50, temp: 25, fire: 1 },
  's01_ending_safe_bad': { smoke: 5, co: 50, temp: 25, fire: 1 },
  
  // 死亡节点
  's01_death_smoke': { smoke: 95, co: 10000, temp: 400, fire: 5 },
  's01_death_injury': { smoke: 60, co: 2000, temp: 100, fire: 4 },
  's01_jump_death': { smoke: 10, co: 100, temp: 25, fire: 1 },
};

interface GameState {
  // === 游戏阶段 ===
  phase: GamePhase;

  // === 游戏模式 ===
  gameMode: GameMode;
  countdown: number; // 倒计时（秒）
  countdownActive: boolean; // 倒计时是否激活

  // === 玩家 ===
  playerStats: PlayerStats;
  inventory: string[];
  karma: number;
  rescuedCount: number;

  // === 环境 ===
  environment: EnvironmentState;
  elapsedTime: number;

  // === 叙事 ===
  currentNodeId: string;
  previousNodeId: string;  // 上一个节点ID，用于"上一步"功能
  availableEvents: EventNode[];
  storyLog: StoryLogEntry[];
  visitedNodes: string[];
  enteredNodes: string[];  // 已触发 onEnter 的节点
  flags: string[];
  currentLocation: string;

  // === 配置阶段 ===
  budget: number;
  phase1EventIds: string[];  // 配置阶段已完成的事件ID列表

  // === 结局 ===
  endingResult: EndingResult | null;
  showReplay: boolean;

  // === 报警 ===
  hasCalled119: boolean;
  phoneAvailable: boolean;

  // === 动作 ===
  applyEffects: (effects: EventEffect[]) => void;
  advanceNode: (nodeId: string) => void;
  goBack: () => void;  // 回退到上一个节点（仅一次）
  markEntered: (nodeId: string) => void;
  addToLog: (entry: StoryLogEntry) => void;
  setPhase: (phase: GamePhase) => void;
  setGameMode: (mode: GameMode) => void;
  setInventory: (items: string[]) => void;
  addToInventory: (item: string) => void;
  usePhone: () => void;
  markPhase1Done: (eventId: string) => void;
  resetGame: () => void;
  setEndingResult: (result: EndingResult) => void;
  setShowReplay: (show: boolean) => void;
  setAvailableEvents: (events: EventNode[]) => void;
  tick: () => void;
  startCountdown: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  // 初始状态
  phase: 'start',
  gameMode: 'expert', // 默认专家模式
  countdown: ESCAPE_TIME_LIMIT,
  countdownActive: false,
  playerStats: createDefaultStats(),
  inventory: [],
  karma: 0,
  rescuedCount: 0,
  environment: createDefaultEnvironment(),
  elapsedTime: 0,
  currentNodeId: '',
  previousNodeId: '',
  availableEvents: [],
  storyLog: [],
  visitedNodes: [],
  enteredNodes: [],
  flags: [],
  currentLocation: '家-卧室',
  budget: 350,
  phase1EventIds: [],
  endingResult: null,
  showReplay: false,
  hasCalled119: false,
  phoneAvailable: true,

  // 应用效果
  applyEffects: (effects: EventEffect[]) => {
    const state = get();
    const result = applyEffects({
      effects,
      stats: state.playerStats,
      env: state.environment,
      karma: state.karma,
      inventory: state.inventory,
      flags: state.flags,
      elapsedTime: state.elapsedTime,
      currentLocation: state.currentLocation,
    });

    // 检查火势是否随时间升级
    const newEnv = applyFireProgression(result.env, result.elapsedTime);

    const updates: Partial<GameState> = {
      playerStats: result.stats,
      environment: newEnv,
      karma: result.karma,
      inventory: result.inventory,
      flags: result.flags,
      elapsedTime: result.elapsedTime,
    };

    // 更新位置
    if (result.currentLocation) {
      updates.currentLocation = result.currentLocation;
    }

    set(updates as GameState);

    // 如果触发了跳转事件 ID，交给调用者处理
    if (result.triggerEventId) {
      const stateNow = get();
      const threshold = checkThresholds(stateNow.playerStats, stateNow.environment);
      if (threshold.shouldTriggerEvent && threshold.triggerEventId) {
        get().advanceNode(threshold.triggerEventId);
        return;
      }
      get().advanceNode(result.triggerEventId);
      return;
    }

    // 检查死亡阈值
    const threshold = checkThresholds(result.stats, newEnv);
    if (threshold.shouldTriggerEvent && threshold.triggerEventId) {
      get().advanceNode(threshold.triggerEventId);
    }
  },

  // 推进到下一节点
  advanceNode: (nodeId: string) => {
    const current = get().currentNodeId;
    set({
      currentNodeId: nodeId,
      previousNodeId: current,
      visitedNodes: [...get().visitedNodes, nodeId],
    });
  },

  markEntered: (nodeId: string) => {
    const entered = get().enteredNodes;
    if (!entered.includes(nodeId)) {
      set({ enteredNodes: [...entered, nodeId] });
    }
  },

  // 回退到上一个节点（仅一次，计时不停止）
  goBack: () => {
    const { previousNodeId } = get();
    if (!previousNodeId) return; // 没有上一个节点，不执行
    
    set({
      currentNodeId: previousNodeId,
      previousNodeId: '', // 清空，只允许回退一次
    });
  },

  // 日志
  addToLog: (entry: StoryLogEntry) => {
    set({ storyLog: [...get().storyLog, entry] });
  },

  setPhase: (phase: GamePhase) => set({ phase }),

  setGameMode: (mode: GameMode) => set({ gameMode: mode }),

  setInventory: (items: string[]) => set({ inventory: items }),

  addToInventory: (item: string) => {
    const inv = get().inventory;
    if (!inv.includes(item)) {
      set({ inventory: [...inv, item] });
    }
  },

  usePhone: () => {
    set({
      hasCalled119: true,
      phoneAvailable: false,
    });
  },

  markPhase1Done: (eventId: string) => {
    set({ phase1EventIds: [...get().phase1EventIds, eventId] });
  },

  resetGame: () => {
    set({
      phase: 'start',
      gameMode: 'expert',
      countdown: ESCAPE_TIME_LIMIT,
      countdownActive: false,
      playerStats: createDefaultStats(),
      inventory: [],
      karma: 0,
      rescuedCount: 0,
      environment: createDefaultEnvironment(),
      elapsedTime: 0,
      currentNodeId: '',
      previousNodeId: '',
      availableEvents: [],
      storyLog: [],
      visitedNodes: [],
      enteredNodes: [],
      flags: [],
      currentLocation: '家-卧室',
      budget: 350,
      phase1EventIds: [],
      endingResult: null,
      showReplay: false,
      hasCalled119: false,
      phoneAvailable: true,
    });
  },

  setEndingResult: (result: EndingResult) => {
    set({ endingResult: result, phase: 'ended' });
  },

  setShowReplay: (show: boolean) => {
    set({ showReplay: show });
  },

  setAvailableEvents: (events: EventNode[]) => {
    set({ availableEvents: events });
  },

  // 启动倒计时
  startCountdown: () => {
    set({ countdownActive: true, countdown: ESCAPE_TIME_LIMIT });
  },

  // 被动时间推进（每秒调用一次）
  tick: () => {
    const state = get();
    if (state.phase !== 'playing') return;

    // 如果当前节点是"死亡叙事过渡节点"，跳过自动阈值检查
    const DEATH_TRANSITION_NODES = [
      's01_elevator_death',
      's01_smoke_collapse',
      's01_stairs_crowd_fall',
      's01_shelter_bathroom_death',
      's01_shelter_smoke_in',
      's01_death_smoke',
      's01_death_injury',
      's01_jump_death',
      's01_death_grandma',
    ];
    if (DEATH_TRANSITION_NODES.includes(state.currentNodeId)) return;

    const newTime = state.elapsedTime + 1;

    // 根据当前节点获取场景烟雾水平
    const sceneSmoke = SCENE_SMOKE_LEVELS[state.currentNodeId] || { smoke: 30, co: 500, temp: 50, fire: 2 };
    
    // 环境值平滑过渡到场景目标值（每秒变化5%）
    const lerpRate = 0.05;
    const currentEnv = state.environment;
    const tickedEnv: EnvironmentState = {
      smokeLevel: currentEnv.smokeLevel + (sceneSmoke.smoke - currentEnv.smokeLevel) * lerpRate,
      coPpm: currentEnv.coPpm + (sceneSmoke.co - currentEnv.coPpm) * lerpRate,
      temperature: currentEnv.temperature + (sceneSmoke.temp - currentEnv.temperature) * lerpRate,
      fireLevel: sceneSmoke.fire, // 火势等级直接设置
    };

    // 环境对玩家数值的被动影响（每秒累加）
    const newStats = { ...state.playerStats };
    newStats.smokeInhalation = Math.min(100, newStats.smokeInhalation + tickedEnv.smokeLevel * 0.015);
    newStats.awareness = Math.max(0, newStats.awareness - (tickedEnv.coPpm / 12800) * 0.3);
    newStats.heatTolerance = Math.max(0, newStats.heatTolerance - Math.max(0, tickedEnv.temperature - 25) * 0.008);
    newStats.stamina = Math.max(0, newStats.stamina - tickedEnv.smokeLevel * 0.008);

    // 更新倒计时
    let newCountdown = state.countdown;
    let countdownActive = state.countdownActive;
    
    if (countdownActive && newCountdown > 0) {
      newCountdown = newCountdown - 1;
    }

    set({
      elapsedTime: newTime,
      environment: tickedEnv,
      playerStats: newStats,
      countdown: newCountdown,
      countdownActive,
    });

    // 检查倒计时是否用尽
    if (countdownActive && newCountdown <= 0) {
      if (state.gameMode === 'expert') {
        // 专家模式：时间用尽且未完成游戏，显示逃生失败
        const correctRatio = state.storyLog.length > 0
          ? state.storyLog.filter(e => e.tags?.correct).length / state.storyLog.length
          : 0;
        const result = determineEnding(newStats, state.karma, state.rescuedCount, 'timeout', correctRatio);
        set({ endingResult: result, phase: 'ended' });
        return;
      }
      // 教学模式：时间用尽但可以继续游戏
      // 不做任何处理，游戏继续
    }

    // 检查是否超过逃生窗口（7 分钟）- 仅专家模式
    if (state.gameMode === 'expert' && newTime >= FIRE_TIMELINE.windowClose) {
      const correctRatio = state.storyLog.length > 0
        ? state.storyLog.filter(e => e.tags?.correct).length / state.storyLog.length
        : 0;
      const result = determineEnding(newStats, state.karma, state.rescuedCount, 'timeout', correctRatio);
      set({ endingResult: result, phase: 'ended' });
      return;
    }

    // 检查阈值
    const threshold = checkThresholds(newStats, tickedEnv);
    if (threshold.shouldTriggerEvent && threshold.triggerEventId) {
      get().advanceNode(threshold.triggerEventId);
    }
  },
}));
