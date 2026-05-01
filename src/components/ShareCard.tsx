import { useState, useEffect } from 'react';
import { generateShareImage, ShareCardData } from '../utils/shareImage';

interface ShareCardProps {
  open: boolean;
  data: ShareCardData | null;
  onClose: () => void;
}

export default function ShareCard({ open, data, onClose }: ShareCardProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open && data) {
      const url = generateShareImage(data);
      setImageUrl(url);
      setSaved(false);
    }
  }, [open, data]);

  const handleSave = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.download = '逃掉了-成绩分享.png';
    link.href = imageUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('链接已复制，可以粘贴到微信发送给好友');
    } catch {
      // fallback
    }
  };

  if (!open || !data) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="rounded-2xl p-6 max-w-sm w-full mx-4 flex flex-col items-center" style={{
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
      }}>
        {/* 标题 */}
        <h3 className="text-white text-lg font-bold mb-1">分享战绩</h3>
        <p className="text-gray-400 text-xs mb-4">保存图片后发朋友圈</p>

        {/* 分享图预览 */}
        {imageUrl && (
          <div className="w-full rounded-xl overflow-hidden mb-5 border border-white/10 shadow-lg">
            <img
              src={imageUrl}
              alt="成绩分享图"
              className="w-full h-auto"
            />
          </div>
        )}

        {/* 提示文字 */}
        <div className="w-full mb-4 p-3 rounded-lg bg-white/5 border border-white/10">
          <p className="text-gray-300 text-xs text-center leading-relaxed">
            📱 <span className="text-white font-medium">朋友圈分享步骤</span>
          </p>
          <p className="text-gray-400 text-xs text-center mt-1">
            1. 点击下方"保存图片" → 2. 打开微信朋友圈 → 3. 选择保存的图片发布
          </p>
        </div>

        {/* 按钮 */}
        <div className="flex flex-col gap-2 w-full">
          <button
            onClick={handleSave}
            className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110"
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              boxShadow: '0 8px 24px -8px rgba(249,115,22,0.5)',
            }}
          >
            {saved ? '✓ 图片已保存' : '保存图片到相册'}
          </button>
          
          <button
            onClick={handleCopyLink}
            className="w-full py-3 rounded-xl text-sm font-medium text-gray-300 transition-colors hover:bg-white/5 border border-white/15"
          >
            复制链接发给好友
          </button>
        </div>

        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="mt-4 text-gray-500 text-xs hover:text-gray-300 transition-colors"
        >
          关闭
        </button>
      </div>
    </div>
  );
}
