import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';

interface InventoryProps {
  open: boolean;
  onClose: () => void;
}

const ITEM_LABELS: Record<string, { name: string; emoji: string }> = {
  phone: { name: '手机', emoji: '📱' },
  wet_towel: { name: '湿毛巾', emoji: '🧻' },
  cat: { name: '橘猫', emoji: '🐱' },
  smoke_hood: { name: '防烟面罩', emoji: '😷' },
  flashlight: { name: '应急手电', emoji: '🔦' },
  descender: { name: '缓降器', emoji: '🪢' },
  escape_rope: { name: '逃生绳', emoji: '🧵' },
  fire_blanket: { name: '灭火毯', emoji: '🟦' },
  dry_powder_ext: { name: '干粉灭火器', emoji: '🧯' },
  water_based_ext: { name: '水基灭火器', emoji: '🧯' },
  fire_ball: { name: '灭火球', emoji: '⚪' },
  cotton_towels: { name: '棉质毛巾', emoji: '🧻' },
};

export default function Inventory({ open, onClose }: InventoryProps) {
  const inventory = useGameStore(s => s.inventory);
  const [inv, setInv] = useState<string[]>([]);

  useEffect(() => {
    if (open) setInv(inventory);
  }, [open, inventory]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="glass rounded-2xl p-4 w-full max-w-sm max-h-[70vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <h3 className="text-sm font-bold text-fire-text">背包</h3>
            <span className="text-xs text-text-mute font-mono">{inv.length} 件</span>
          </div>
          <button
            onClick={onClose}
            className="text-text-dim hover:text-fire-text transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {inv.length === 0 ? (
          <div className="text-center py-10">
            <div className="text-3xl mb-2 opacity-30">📦</div>
            <p className="text-text-dim text-xs">背包为空</p>
            <p className="text-text-dim text-[10px] mt-1">通过场景选择获得物品</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {inv.map(item => {
              const meta = ITEM_LABELS[item] || { name: item, emoji: '🔹' };
              return (
                <div
                  key={item}
                  className="rounded-lg p-3 flex items-center gap-2.5 transition-colors hover:bg-white/[0.05]"
                  style={{
                    background: 'rgba(245, 158, 11, 0.06)',
                    border: '1px solid rgba(245, 158, 11, 0.15)',
                  }}
                >
                  <span className="text-2xl shrink-0">{meta.emoji}</span>
                  <span className="text-xs text-fire-text truncate">{meta.name}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
