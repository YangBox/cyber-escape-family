import { useGameStore } from '../store/gameStore';

interface PhoneDialerProps {
  open: boolean;
  onClose: () => void;
}

export default function PhoneDialer({ open, onClose }: PhoneDialerProps) {
  const usePhone = useGameStore(s => s.usePhone);
  const hasCalled119 = useGameStore(s => s.hasCalled119);
  const phoneAvailable = useGameStore(s => s.phoneAvailable);

  if (!open) return null;

  const handleCall = () => {
    usePhone();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6" onClick={onClose}>
      <div
        className="glass rounded-2xl p-5 w-full max-w-xs"
        onClick={e => e.stopPropagation()}
        style={{ borderColor: 'rgba(239,68,68,0.25)' }}
      >
        <div className="text-center mb-4">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse-warn"
            style={{
              background: 'rgba(239,68,68,0.15)',
              border: '1px solid rgba(239,68,68,0.3)',
            }}
          >
            <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-white">拨打 119</h3>
          {hasCalled119 && (
            <p className="text-xs text-amber-300 mt-1.5">✓ 已报警</p>
          )}
          {!phoneAvailable && !hasCalled119 && (
            <p className="text-xs text-red-400 mt-1.5">手机不可用</p>
          )}
        </div>

        <div
          className="rounded-lg p-3 mb-4"
          style={{ background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.15)' }}
        >
          <div className="text-[10px] tracking-widest font-bold text-cyan-400 mb-2">标 准 报 警 5 要 素</div>
          <ol className="text-[11px] text-fire-text/80 space-y-1.5">
            <li><span className="text-cyan-400 mono">①</span> 详细地址</li>
            <li><span className="text-cyan-400 mono">②</span> 起火楼层 / 房间</li>
            <li><span className="text-cyan-400 mono">③</span> 起火物</li>
            <li><span className="text-cyan-400 mono">④</span> 被困人数</li>
            <li><span className="text-cyan-400 mono">⑤</span> 联系方式</li>
          </ol>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-xs rounded-lg bg-white/5 text-text-mute hover:bg-white/10 transition-colors border border-white/10"
          >
            取 消
          </button>
          <button
            onClick={handleCall}
            disabled={hasCalled119 || !phoneAvailable}
            className="flex-1 py-2.5 text-xs font-bold rounded-lg text-white transition-all hover:brightness-110
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:brightness-100"
            style={{
              background: 'linear-gradient(135deg, #dc2626, #991b1b)',
              boxShadow: '0 6px 18px -8px rgba(220,38,38,0.5)',
            }}
          >
            {hasCalled119 ? '已 报 警' : '拨 打 1 1 9'}
          </button>
        </div>
      </div>
    </div>
  );
}
