import { EventEffect, PlayerStats, EnvironmentState, GamePhase, EndingResult, EndingType } from '../types';
import { checkCondition } from './condition';

/**
 * 将数值钳制在 0-100 范围
 */
function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/**
 * 将环境数值钳制在合理范围
 */
function clampEnv(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * 应用 StatEffect
 */
export function applyStatEffect(stats: PlayerStats, effect: StatEffect): PlayerStats {
  return {
    stamina: effect.stamina !== undefined ? clamp(stats.stamina + effect.stamina) : stats.stamina,
    awareness: effect.awareness !== undefined ? clamp(stats.awareness + effect.awareness) : stats.awareness,
    heatTolerance: effect.heatTolerance !== undefined ? clamp(stats.heatTolerance + effect.heatTolerance) : stats.heatTolerance,
    smokeInhalation: effect.smokeInhalation !== undefined ? clamp(stats.smokeInhalation + effect.smokeInhalation) : stats.smokeInhalation,
    panic: effect.panic !== undefined ? clamp(stats.panic + effect.panic) : stats.panic,
    injury: effect.injury !== undefined ? clamp(stats.injury + effect.injury) : stats.injury,
  };
}

import { StatEffect } from '../types';

interface ApplyEffectsParams {
  effects: EventEffect[];
  stats: PlayerStats;
  env: EnvironmentState;
  karma: number;
  inventory: string[];
  flags: string[];
  elapsedTime: number;
  currentLocation?: string;
}

export interface ApplyEffectsResult {
  stats: PlayerStats;
  env: EnvironmentState;
  karma: number;
  inventory: string[];
  flags: string[];
  elapsedTime: number;
  triggerEventId?: string;
  currentLocation?: string;
}

/**
 * 应用一组 EventEffect
 */
export function applyEffects(params: ApplyEffectsParams): ApplyEffectsResult {
  let { stats, env, karma, inventory, flags, elapsedTime, currentLocation } = params;

  for (const effect of params.effects) {
    if (effect.stats) {
      stats = applyStatEffect(stats, effect.stats);
    }

    if (effect.environment) {
      const e = effect.environment;
      env = {
        smokeLevel: e.smokeLevel !== undefined ? clampEnv(env.smokeLevel + e.smokeLevel, 0, 100) : env.smokeLevel,
        temperature: e.temperature !== undefined ? clampEnv(env.temperature + e.temperature, 20, 800) : env.temperature,
        coPpm: e.coPpm !== undefined ? clampEnv(env.coPpm + e.coPpm, 0, 12800) : env.coPpm,
        fireLevel: e.fireLevel !== undefined ? clampEnv(env.fireLevel + e.fireLevel, 1, 5) : env.fireLevel,
      };
    }

    if (effect.time) {
      elapsedTime += effect.time;
    }

    if (effect.karma) {
      karma += effect.karma;
    }

    if (effect.inventory) {
      if (effect.inventory.add) {
        for (const item of effect.inventory.add) {
          if (!inventory.includes(item)) inventory.push(item);
        }
      }
      if (effect.inventory.remove) {
        inventory = inventory.filter(i => !effect.inventory!.remove!.includes(i));
      }
    }

    if (effect.location) {
      currentLocation = effect.location;
    }

    if (effect.setFlags) {
      for (const f of effect.setFlags) {
        if (!flags.includes(f)) flags.push(f);
      }
    }

    if (effect.triggerEventId) {
      return { stats, env, karma, inventory, flags, elapsedTime, currentLocation, triggerEventId: effect.triggerEventId };
    }
  }

  return { stats, env, karma, inventory, flags, elapsedTime, currentLocation };
}

/**
 * 检查是否有数值达到致死/昏迷阈值
 */
export function checkThresholds(stats: PlayerStats, env: EnvironmentState): {
  shouldTriggerEvent: boolean;
  triggerEventId?: string;
} {
  // 烟雾吸入量 ≥ 100 → 窒息死亡
  if (stats.smokeInhalation >= 100) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_death_smoke' };
  }
  // 伤情 ≥ 100 → 失血死亡
  if (stats.injury >= 100) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_death_injury' };
  }
  // 体温耐受 = 0 → 灼伤致死
  if (stats.heatTolerance <= 0) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_death_smoke' };
  }
  // 清醒度 = 0 → 昏迷
  if (stats.awareness <= 0) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_death_smoke' };
  }
  // 体力 = 0 → 无法行动
  if (stats.stamina <= 0) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_death_smoke' };
  }
  // 惊恐值 ≥ 100 → 跳楼
  if (stats.panic >= 100) {
    return { shouldTriggerEvent: true, triggerEventId: 's01_jump_death' };
  }
  return { shouldTriggerEvent: false };
}

/**
 * 根据环境值生成环境自动恶化效果（每"tick"调用）
 */
export function tickEnvironment(env: EnvironmentState, elapsedTime: number): EnvironmentState {
  const fireSpeed = env.fireLevel * 0.5;
  const newEnv = { ...env };

  // 烟雾浓度随时间自然增长
  newEnv.smokeLevel = clampEnv(newEnv.smokeLevel + fireSpeed * 0.3, 0, 100);
  // CO 浓度增长
  newEnv.coPpm = clampEnv(newEnv.coPpm + fireSpeed * 2, 0, 12800);
  // 温度上升
  newEnv.temperature = clampEnv(newEnv.temperature + fireSpeed * 0.5, 20, 800);

  return newEnv;
}

/**
 * 计算百分制评分
 */
function calculateScore(
  survived: boolean,
  karma: number,
  stats: PlayerStats,
  rescuedCount: number,
  correctRatio: number
): number {
  // 生存基础分 (40分)
  const survival = survived ? 40 : 0;

  // 功德分 (30分) — karma 上限 200
  const karmaScore = Math.min(30, (karma / 200) * 30);

  // 身体状况 (20分) — 存活者才计算
  let healthScore = 0;
  if (survived) {
    const avgGood = (stats.stamina + stats.awareness + stats.heatTolerance) / 3;
    const avgBad = 100 - (stats.smokeInhalation + stats.panic + stats.injury) / 3;
    healthScore = ((avgGood + avgBad) / 2 / 100) * 20;
  }

  // 救人加分 (10分)
  const rescueScore = Math.min(10, rescuedCount * 5);

  // 正确决策率加分 (封顶10分)
  const decisionScore = correctRatio * 10;

  return Math.min(100, Math.round(survival + karmaScore + healthScore + rescueScore + decisionScore));
}

/**
 * 结局判定
 */
export function determineEnding(
  stats: PlayerStats,
  karma: number,
  rescuedCount: number,
  deathCause?: string,
  correctRatio: number = 0
): EndingResult {
  // === 基于 stats 的阈值判定 ===
  // 优先检查 stats——即使 deathCause 未传入也能正确识别死因
  if (stats.injury >= 100) {
    return {
      type: 'death',
      title: '重伤不治',
      description: '你的伤势过重，倒在了撤离的路上。楼梯间的踩踏比火本身更致命——保持秩序是所有人活下来的前提。',
      rating: 0,
      score: 0,
      deathCause: 'injury',
    };
  }
  if (stats.panic >= 100) {
    return {
      type: 'death',
      title: '惊恐跳楼',
      description: '你从窗台跳了下去。4 楼以上跳楼死亡率超过 90%——只要还能呼吸，就还有希望，等待消防员救援是唯一选择。',
      rating: 0,
      score: 0,
      deathCause: 'jump',
    };
  }
  if (stats.awareness <= 0) {
    return {
      type: 'death',
      title: '昏迷遇难',
      description: '一氧化碳中毒让你失去了意识。在浓烟环境中，意识丧失意味着窒息死亡——保持低姿、用湿毛巾过滤烟尘是赢得时间的关键。',
      rating: 0,
      score: 0,
      deathCause: 'coma',
    };
  }
  if (stats.smokeInhalation >= 100) {
    return {
      type: 'death',
      title: '浓烟窒息',
      description: '你吸入了过量浓烟，倒在了火场之中。浓烟中的一氧化碳让你在几分钟内失去了意识——这是火灾死亡的第一杀手。',
      rating: 0,
      score: 0,
      deathCause: 'smoke',
    };
  }
  if (stats.heatTolerance <= 0) {
    return {
      type: 'death',
      title: '灼伤致死',
      description: '高温让你的身体达到了极限——热射病导致多器官衰竭。火灾的热辐射远比想象中可怕，与火源保持距离、降低身体姿势是保命的关键。',
      rating: 0,
      score: 0,
      deathCause: 'heat',
    };
  }
  if (stats.stamina <= 0) {
    return {
      type: 'death',
      title: '力竭倒地',
      description: '你的体力耗尽了。在浓烟和高温中挣扎太久，身体终于撑不住了……火灾中合理的体力分配和尽快找到避难所一样重要。',
      rating: 0,
      score: 0,
      deathCause: 'exhausted',
    };
  }

  // === 基于叙事路径的判定 ===
  // 玩家通过剧情到达了死亡节点，但 stats 未达阈值（如电梯、跳过等）
  if (deathCause === 'elevator') {
    return {
      type: 'death',
      title: '电梯被困',
      description: '你选择了乘坐电梯逃生。电梯在 4 楼因火警联动急停，浓烟通过电梯井涌入——电梯井就是一根巨型烟囱。火灾中永远、永远不要坐电梯。',
      rating: 0,
      score: 0,
      deathCause: 'elevator',
    };
  }
  if (deathCause === 'jump') {
    return {
      type: 'death',
      title: '坠楼身亡',
      description: '你从窗台跳了下去。4 楼以上跳楼死亡率超过 90%——只要还能呼吸，就还有希望，等待消防员救援是唯一选择。',
      rating: 0,
      score: 0,
      deathCause: 'jump',
    };
  }
  if (deathCause === 'smoke') {
    return {
      type: 'death',
      title: '浓烟窒息',
      description: '你吸入了过量浓烟，倒在了火场之中。浓烟中的一氧化碳让你在几分钟内失去了意识——这是火灾死亡的第一杀手。',
      rating: 0,
      score: 0,
      deathCause: 'smoke',
    };
  }
  if (deathCause === 'injury') {
    return {
      type: 'death',
      title: '重伤不治',
      description: '你的伤势过重，倒在了撤离的路上。楼梯间的踩踏比火本身更致命——保持秩序是所有人活下来的前提。',
      rating: 0,
      score: 0,
      deathCause: 'injury',
    };
  }

  let type: EndingType, title: string, description: string, rating: number;

  // 存活情况，按功德分和救人数量评级
  if (karma >= 80 && rescuedCount >= 1) {
    type = 'perfect';
    title = '完美撤离';
    description = '你不仅安全撤离，还帮助了他人。真正的英雄！';
    rating = 5;
  } else if (rescuedCount >= 1 || karma >= 50) {
    type = 'safe';
    title = '安全撤离';
    description = '你成功撤离到了安全地带。';
    rating = 4;
  } else if (deathCause === 'timeout') {
    type = 'rough';
    title = '逃生失败';
    description = '火势蔓延太快，浓烟烈火封锁了所有通道。你错过了最佳逃生时机……火灾面前，时间就是生命。';
    rating = 2;
  } else {
    type = 'rough';
    title = '狼狈逃生';
    description = '你虽然从火场中逃了出来，但过程中多个错误决策让你和家人付出了惨痛代价。每一个选择都生死攸关。';
    rating = 3;
  }

  return {
    type,
    title,
    description,
    rating,
    score: calculateScore(true, karma, stats, rescuedCount, correctRatio),
  };
}
