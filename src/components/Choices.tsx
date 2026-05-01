import { Choice } from '../types';
import { useGameStore } from '../store/gameStore';

interface ChoicesProps {
  choices: Choice[];        // 已经在父组件按 condition 过滤过
  onChoose: (choice: Choice) => void;
  disabled: boolean;
}

/**
 * 卡片化选项区（ui-mockup v0.2 风格）
 * - 普通选项：暗色卡 + hover 微动效
 * - 条件选项（choice.condition 存在）：琥珀色高亮 + "条件" chip + 提示语
 * - 不显式区分正确/错误（保持代入感，等死亡/复盘时再揭示）
 */
export default function Choices({ choices, onChoose, disabled }: ChoicesProps) {
  const inventory = useGameStore(s => s.inventory);
  const flags = useGameStore(s => s.flags);

  if (choices.length === 0) {
    return (
      <div className="px-4 py-3">
        <p className="text-gray-500 text-xs text-center">加载中……</p>
      </div>
    );
  }

  // 检查条件选项是否满足（显示背包提示）
  const getConditionHint = (choice: Choice): string | null => {
    if (!choice.condition) return null;
    
    // 检查 hasItems 条件
    if (choice.condition.hasItems) {
      const items = choice.condition.hasItems;
      const hasAll = items.every(item => inventory.includes(item));
      if (hasAll) {
        return `✓ 你的背包：${items.join('、')}`;
      }
    }
    
    // 检查 flags 条件
    if (choice.condition.flags) {
      const requiredFlags = choice.condition.flags;
      const hasAllFlags = requiredFlags.every(f => flags.includes(f));
      if (hasAllFlags) {
        return null; // 条件满足，不需要提示
      }
    }
    
    // 检查 noFlags 条件
    if (choice.condition.noFlags) {
      const excludedFlags = choice.condition.noFlags;
      const hasExcludedFlag = excludedFlags.some(f => flags.includes(f));
      if (!hasExcludedFlag) {
        return null; // 条件满足，不需要提示
      }
    }
    
    return null; // 对于 flags/noFlags 条件，不显示提示
  };

  // 检查选项是否应该显示为条件选项（仅对 hasItems 类型显示）
  const isConditionalChoice = (choice: Choice): boolean => {
    if (!choice.condition) return false;
    // 只有 hasItems 条件才显示为条件选项样式
    return !!choice.condition.hasItems;
  };

  return (
    <div className="px-4 pt-3 pb-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] text-gray-500 tracking-widest">如何选择？</span>
        <span className="text-[9px] text-gray-600">{choices.length} 选 1</span>
      </div>

      <div className="space-y-2">
        {choices.map((choice) => {
          const isConditional = isConditionalChoice(choice);
          const conditionHint = getConditionHint(choice);

          return (
            <button
              key={choice.id}
              onClick={() => !disabled && onChoose(choice)}
              disabled={disabled}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                isConditional
                  ? 'bg-amber-500/[0.08]'
                  : 'bg-white/[0.02] hover:bg-white/[0.05] hover:translate-x-1'
              }`}
              style={{
                borderColor: isConditional ? 'rgba(245, 158, 11, 0.4)' : 'rgba(255,255,255,0.08)',
                boxShadow: isConditional ? 'inset 0 0 20px rgba(245, 158, 11, 0.05)' : undefined,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className={`text-[13px] leading-snug ${
                    isConditional ? 'text-amber-200' : 'text-gray-100'
                  }`}>
                    {choice.text}
                  </div>
                  {isConditional && conditionHint && (
                    <div className={`text-[10px] mt-1 ${
                      conditionHint.startsWith('✓') ? 'text-green-400/70' : 'text-amber-400/70'
                    }`}>
                      {conditionHint}
                    </div>
                  )}
                </div>
                {isConditional && (
                  <span className="shrink-0 ml-2 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-amber-500/[0.12] text-amber-300 border border-amber-500/30">
                    条件
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
