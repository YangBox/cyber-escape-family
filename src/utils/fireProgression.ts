import { EnvironmentState } from '../types';

/**
 * 火势蔓延时间线（秒）
 * 住宅场景：起火→轰燃 3-5分钟，总逃生窗口 6分钟
 */
export const FIRE_TIMELINE = {
  // 每分钟火势自动升级
  stageTimes: [
    { at: 0, fireLevel: 1, label: '初期起火' },
    { at: 60, fireLevel: 2, label: '火势扩大' },
    { at: 150, fireLevel: 3, label: '火势蔓延' },
    { at: 240, fireLevel: 4, label: '猛烈燃烧' },
    { at: 360, fireLevel: 5, label: '轰燃临界' },
  ],
  // 超过 420 秒（7分钟）视为逃生窗口关闭
  windowClose: 420,
};

/**
 * 根据已消耗时间计算当前火势等级
 */
export function getFireLevelByTime(elapsedSeconds: number): number {
  const { stageTimes } = FIRE_TIMELINE;
  let level = 1;
  for (const stage of stageTimes) {
    if (elapsedSeconds >= stage.at) {
      level = stage.fireLevel;
    }
  }
  return level;
}

/**
 * 获取火势等级对应的标签
 */
export function getFireLevelLabel(level: number): string {
  const labels = ['', '初期起火', '火势扩大', '火势蔓延', '猛烈燃烧', '轰燃临界'];
  return labels[level] ?? '未知';
}

/**
 * 对环境应用火势等级影响
 */
export function applyFireProgression(env: EnvironmentState, elapsedSeconds: number): EnvironmentState {
  const targetLevel = getFireLevelByTime(elapsedSeconds);
  const levelDiff = targetLevel - env.fireLevel;

  if (levelDiff <= 0) return env;

  // 火势升级时，环境参数同步恶化
  const newEnv = { ...env, fireLevel: targetLevel };

  // 每升一级，烟雾 +15，温度 +80℃，CO +200ppm
  newEnv.smokeLevel = Math.min(100, newEnv.smokeLevel + levelDiff * 15);
  newEnv.temperature = Math.min(800, newEnv.temperature + levelDiff * 80);
  newEnv.coPpm = Math.min(12800, newEnv.coPpm + levelDiff * 200);

  return newEnv;
}

/**
 * 获取当前环境的状态描述
 */
export function getEnvironmentDescription(env: EnvironmentState): string {
  const parts: string[] = [];

  if (env.smokeLevel < 20) {
    parts.push('烟雾尚薄');
  } else if (env.smokeLevel < 50) {
    parts.push('烟雾渐浓，能见度下降');
  } else if (env.smokeLevel < 80) {
    parts.push('浓烟弥漫，几乎看不清前方');
  } else {
    parts.push('伸手不见五指，浓烟滚滚');
  }

  if (env.temperature > 200) {
    parts.push('灼热难耐');
  } else if (env.temperature > 100) {
    parts.push('热气逼人');
  }

  if (env.coPpm > 1600) {
    parts.push('CO浓度危险');
  }

  return parts.join('，');
}
