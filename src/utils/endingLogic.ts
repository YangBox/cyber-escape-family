import { PlayerStats, EndingResult } from '../types';

/** 简化版百分制评分 */
function calcScore(survived: boolean, karma: number, stats: PlayerStats, rescued: number): number {
  if (!survived) return 0;
  const k = Math.min(30, (karma / 200) * 30);
  const h = ((stats.stamina + stats.awareness + stats.heatTolerance) / 3 / 100) * 20 +
            ((100 - (stats.smokeInhalation + stats.panic + stats.injury) / 3) / 100) * 10;
  const r = Math.min(10, rescued * 5);
  return Math.min(100, Math.round(40 + k + h + r));
}

/**
 * 根据最终状态判定结局
 */
export function evaluateEnding(
  stats: PlayerStats,
  karma: number,
  rescuedCount: number,
  survived: boolean,
  deathCause?: string
): EndingResult {
  // 死亡结局
  if (!survived) {
    if (deathCause === 'smoke' || stats.smokeInhalation >= 100) {
      return {
        type: 'death',
        title: '浓烟窒息',
        description: '你吸入了过量浓烟，倒在了火场之中。记住：浓烟是火场的第一杀手，低姿撤离、湿毛巾捂口鼻可以大幅提高生存率。',
        rating: 0,
        score: 0,
        deathCause: 'smoke',
      };
    }
    if (deathCause === 'fall' || deathCause === 'jump') {
      return {
        type: 'death',
        title: '坠楼',
        description: '从高处坠落……高层逃生永远优先选择楼梯、缓降器，而不是跳楼。',
        rating: 0,
        score: 0,
        deathCause: 'fall',
      };
    }
    if (deathCause === 'burn') {
      return {
        type: 'death',
        title: '烧伤致死',
        description: '你被大火吞没……火焰温度可达 600℃以上，轰燃一旦发生，生还希望渺茫。',
        rating: 0,
        score: 0,
        deathCause: 'burn',
      };
    }
    return {
      type: 'death',
      title: '未能生还',
      description: '你没能从这场火灾中逃出来……',
      rating: 0,
      score: 0,
      deathCause: deathCause || 'unknown',
    };
  }

  // 重伤结局
  if (stats.injury >= 50 || stats.smokeInhalation >= 80) {
    return {
      type: 'injured',
      title: '重伤获救',
      description: '你成功活了下来，但身心受到了严重创伤。学习正确的火灾逃生知识，下次你能做得更好。',
      rating: 1,
      score: calcScore(true, karma, stats, rescuedCount),
    };
  }

  // 狼狈逃生
  if (karma < 30) {
    return {
      type: 'rough',
      title: '狼狈逃生',
      description: '你侥幸逃了出来，但过程的代价不小。回头看看你的决策，很多都可以做得更好。',
      rating: 2,
      score: calcScore(true, karma, stats, rescuedCount),
    };
  }

  // 安全撤离
  if (rescuedCount === 0 && karma >= 30) {
    return {
      type: 'safe',
      title: '安全撤离',
      description: '你成功撤离到了安全地带。做得不错！下次试试帮助更多的人。',
      rating: 3,
      score: calcScore(true, karma, stats, rescuedCount),
    };
  }

  // 完美结局
  if (karma >= 80) {
    return {
      type: 'perfect',
      title: '完美撤离',
      description: '你不仅自己安全撤离，还成功帮助了他人。你的冷静和正确决策挽救了生命！',
      rating: 5,
      score: calcScore(true, karma, stats, rescuedCount),
    };
  }

  // 安全撤离合（救了人但功德不够高）
  return {
    type: 'safe',
    title: '安全撤离',
    description: '你成功撤离，同时也伸出了援手。',
    rating: 4,
    score: calcScore(true, karma, stats, rescuedCount),
  };
}
