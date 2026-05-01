// ============ 玩家状态 ============
export interface PlayerStats {
  stamina: number;        // 体力 0-100
  awareness: number;      // 清醒度 0-100
  heatTolerance: number;  // 体温耐受 0-100
  smokeInhalation: number;// 烟雾吸入量 0-100
  panic: number;          // 惊恐值 0-100
  injury: number;         // 伤情 0-100
}

export function createDefaultStats(): PlayerStats {
  return {
    stamina: 100,
    awareness: 100,
    heatTolerance: 100,
    smokeInhalation: 0,
    panic: 0,
    injury: 0,
  };
}

export const STAT_LABELS: Record<keyof PlayerStats, string> = {
  stamina: '体力',
  awareness: '清醒度',
  heatTolerance: '体温耐受',
  smokeInhalation: '烟雾吸入量',
  panic: '惊恐值',
  injury: '伤情',
};

// ============ 环境状态 ============
export interface EnvironmentState {
  smokeLevel: number;     // 烟雾浓度 0-100
  temperature: number;    // 室温 20-800℃
  coPpm: number;          // CO 浓度 ppm
  fireLevel: number;      // 火势等级 1-5
}

export function createDefaultEnvironment(): EnvironmentState {
  return {
    smokeLevel: 0,
    temperature: 25,
    coPpm: 0,
    fireLevel: 1,
  };
}

// ============ 数值效果（选择/事件的副作用） ============
export interface StatEffect {
  stamina?: number;
  awareness?: number;
  heatTolerance?: number;
  smokeInhalation?: number;
  panic?: number;
  injury?: number;
}

export interface EnvironmentEffect {
  smokeLevel?: number;
  temperature?: number;
  coPpm?: number;
  fireLevel?: number;
}

export interface EventEffect {
  stats?: StatEffect;
  environment?: EnvironmentEffect;
  time?: number;          // 消耗秒数
  karma?: number;         // 功德分变化
  inventory?: { add?: string[]; remove?: string[] };
  location?: string;      // 位置更新
  setFlags?: string[];    // 设置剧情flag
  triggerEventId?: string; // 强制跳转到特定事件
}

// ============ 条件系统 ============
export interface StatCondition {
  stamina?: { min?: number; max?: number };
  awareness?: { min?: number; max?: number };
  heatTolerance?: { min?: number; max?: number };
  smokeInhalation?: { min?: number; max?: number };
  panic?: { min?: number; max?: number };
  injury?: { min?: number; max?: number };
}

export interface EnvironmentCondition {
  smokeLevel?: { min?: number; max?: number };
  temperature?: { min?: number; max?: number };
  coPpm?: { min?: number; max?: number };
  fireLevel?: { min?: number; max?: number };
}

export interface EventCondition {
  stats?: StatCondition;
  environment?: EnvironmentCondition;
  hasItems?: string[];     // 需要拥有某物品
  missingItems?: string[]; // 需要没有某物品
  flags?: string[];        // 需要有的flag
  noFlags?: string[];      // 需要没有的flag
  karma?: { min?: number; max?: number };
  time?: { min?: number; max?: number };
}

// ============ 选择 ============
export interface ChoiceTag {
  correct?: boolean;  // 正确做法
  good?: boolean;     // 可接受
  wrong?: boolean;    // 错误做法
}

export interface Choice {
  id: string;
  text: string;
  effects: EventEffect[];
  condition?: EventCondition;
  nextEventId: string;
  tags?: ChoiceTag;
  knowledgePoint?: string;
}

// ============ 事件节点 ============
export interface EventNode {
  id: string;
  text: string;
  choices: Choice[];
  onEnter?: EventEffect;
  condition?: EventCondition;
  isEnding?: boolean;       // 是否为结局节点
  isLocation?: boolean;     // 是否更新位置（不显示选择，自动推进）
}

// ============ 游戏阶段 ============
export type GamePhase = 'start' | 'config' | 'playing' | 'ended';

// ============ 结局 ============
export type EndingType = 'perfect' | 'safe' | 'rough' | 'rescued' | 'injured' | 'death';

export interface EndingResult {
  type: EndingType;
  title: string;
  description: string;
  rating: number; // 1-5 stars
  score: number;  // 百分制 0-100
  deathCause?: string;
}

// ============ 剧情日志 ============
export interface StoryLogEntry {
  eventId: string;
  text: string;
  chosenOption: string;
  effects: EventEffect[];
  knowledgePoint?: string;
  tags?: ChoiceTag;
  timestamp: number;
}

// ============ 装备 ============
export interface Equipment {
  id: string;
  name: string;
  category: '预警' | '灭火' | '逃生' | '储备' | '认知';
  price: number;
  effect: string;
  rating: 1 | 2 | 3 | 4 | 5;
  quantitySelectable?: boolean;  // 是否支持数量选择
  maxQuantity?: number;          // 最大可购买数量
  onPurchase?: EventEffect;  // 购买后立即生效
}
