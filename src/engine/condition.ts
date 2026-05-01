import { EventCondition, PlayerStats, EnvironmentState } from '../types';

/**
 * 检查条件是否满足
 */
export function checkCondition(
  condition: EventCondition | undefined,
  stats: PlayerStats,
  env: EnvironmentState,
  inventory: string[],
  flags: string[],
  karma: number,
  elapsedTime: number
): boolean {
  if (!condition) return true;

  // 检查玩家数值条件
  if (condition.stats) {
    for (const [key, range] of Object.entries(condition.stats)) {
      const value = stats[key as keyof PlayerStats];
      if (range === undefined) continue;
      if (range.min !== undefined && value < range.min) return false;
      if (range.max !== undefined && value > range.max) return false;
    }
  }

  // 检查环境条件
  if (condition.environment) {
    for (const [key, range] of Object.entries(condition.environment)) {
      const value = env[key as keyof EnvironmentState];
      if (range === undefined) continue;
      if (range.min !== undefined && value < range.min) return false;
      if (range.max !== undefined && value > range.max) return false;
    }
  }

  // 检查物品
  if (condition.hasItems && condition.hasItems.length > 0) {
    for (const item of condition.hasItems) {
      if (!inventory.includes(item)) return false;
    }
  }
  if (condition.missingItems && condition.missingItems.length > 0) {
    for (const item of condition.missingItems) {
      if (inventory.includes(item)) return false;
    }
  }

  // 检查 flags
  if (condition.flags && condition.flags.length > 0) {
    for (const f of condition.flags) {
      if (!flags.includes(f)) return false;
    }
  }
  if (condition.noFlags && condition.noFlags.length > 0) {
    for (const f of condition.noFlags) {
      if (flags.includes(f)) return false;
    }
  }

  // 检查功德分
  if (condition.karma) {
    if (condition.karma.min !== undefined && karma < condition.karma.min) return false;
    if (condition.karma.max !== undefined && karma > condition.karma.max) return false;
  }

  // 检查时间
  if (condition.time) {
    if (condition.time.min !== undefined && elapsedTime < condition.time.min) return false;
    if (condition.time.max !== undefined && elapsedTime > condition.time.max) return false;
  }

  return true;
}
