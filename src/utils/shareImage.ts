export interface ShareCardData {
  score: number;
  endingTitle: string;
  endingType: string;
  correctCount: number;
  wrongCount: number;
  karma?: number;
}

/**
 * 生成适合微信朋友圈分享的图片（1:1 比例）
 * 尺寸 750×750，适合朋友圈展示
 */
export function generateShareImage(data: ShareCardData): string {
  const W = 750;
  const H = 750;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // ---- 背景渐变 ----
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.5, '#1e293b');
  bgGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // ---- 装饰性光晕 ----
  // 左上角橙色光晕
  const glow1 = ctx.createRadialGradient(100, 100, 0, 100, 100, 200);
  glow1.addColorStop(0, 'rgba(249, 115, 22, 0.15)');
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, 400, 400);

  // 右下角红色光晕
  const glow2 = ctx.createRadialGradient(W - 100, H - 100, 0, W - 100, H - 100, 200);
  glow2.addColorStop(0, 'rgba(220, 38, 38, 0.1)');
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(W - 400, H - 400, 400, 400);

  // ---- 顶部装饰线 ----
  const lineGrad = ctx.createLinearGradient(0, 0, W, 0);
  lineGrad.addColorStop(0, 'transparent');
  lineGrad.addColorStop(0.5, '#f97316');
  lineGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(0, 0, W, 3);

  // ---- 游戏名称 ----
  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('逃掉了吗', W / 2, 80);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '24px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText('赛博逃生 · 家庭篇', W / 2, 115);

  // ---- 分隔线 ----
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(150, 140);
  ctx.lineTo(W - 150, 140);
  ctx.stroke();

  // ---- 分数区域 ----
  // 分数背景圆
  const scoreColor = data.score >= 80 ? '#14b8a6' : data.score >= 60 ? '#f59e0b' : '#ef4444';
  const scoreBg = ctx.createRadialGradient(W / 2, 260, 0, W / 2, 260, 100);
  scoreBg.addColorStop(0, `${scoreColor}20`);
  scoreBg.addColorStop(1, 'transparent');
  ctx.fillStyle = scoreBg;
  ctx.beginPath();
  ctx.arc(W / 2, 260, 100, 0, Math.PI * 2);
  ctx.fill();

  // 分数
  ctx.fillStyle = scoreColor;
  ctx.font = 'bold 120px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(data.score), W / 2, 290);

  // 分母
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.font = '28px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText('/ 100', W / 2 + 80, 290);

  // ---- 结局类型标签 ----
  let tagText = '';
  let tagColor = '';
  switch (data.endingType) {
    case 'perfect':
      tagText = '完美撤离';
      tagColor = '#facc15';
      break;
    case 'safe':
      tagText = '安全撤离';
      tagColor = '#4ade80';
      break;
    case 'rough':
      tagText = '狼狈逃生';
      tagColor = '#fb923c';
      break;
    case 'rescued':
      tagText = '获救';
      tagColor = '#38bdf8';
      break;
    case 'death':
      tagText = '逃生失败';
      tagColor = '#ef4444';
      break;
    default:
      tagText = '完成';
      tagColor = '#94a3b8';
  }

  // 标签背景
  const tagWidth = ctx.measureText(tagText).width + 40;
  ctx.fillStyle = `${tagColor}20`;
  ctx.strokeStyle = `${tagColor}60`;
  ctx.lineWidth = 2;
  roundRect(ctx, W / 2 - tagWidth / 2, 320, tagWidth, 36, 18);
  ctx.fill();
  ctx.stroke();

  // 标签文字
  ctx.fillStyle = tagColor;
  ctx.font = 'bold 18px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText(tagText, W / 2, 344);

  // ---- 结局描述 ----
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.font = '20px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText(data.endingTitle, W / 2, 395);

  // ---- 分隔线 ----
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.moveTo(150, 425);
  ctx.lineTo(W - 150, 425);
  ctx.stroke();

  // ---- 统计数据 ----
  const totalDecisions = data.correctCount + data.wrongCount;
  const statY = 480;

  // 三列统计
  const stats = [
    { value: String(totalDecisions), label: '决策次数', color: '#e2e8f0' },
    { value: String(data.correctCount), label: '正确决策', color: '#4ade80' },
    { value: String(data.wrongCount), label: '错误决策', color: '#ef4444' },
  ];

  stats.forEach((stat, i) => {
    const x = W / 2 + (i - 1) * 200;

    ctx.fillStyle = stat.color;
    ctx.font = 'bold 36px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stat.value, x, statY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '16px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
    ctx.fillText(stat.label, x, statY + 28);
  });

  // ---- 功德分 ----
  if (data.karma && data.karma !== 0) {
    const karmaColor = data.karma > 0 ? '#facc15' : '#ef4444';
    ctx.fillStyle = karmaColor;
    ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`功德 ${data.karma > 0 ? '+' : ''}${data.karma}`, W / 2, statY + 80);
  }

  // ---- 分隔线 ----
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.beginPath();
  ctx.moveTo(150, 570);
  ctx.lineTo(W - 150, 570);
  ctx.stroke();

  // ---- 底部引导 ----
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.font = '20px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('扫码来挑战，学习火灾逃生知识', W / 2, 620);

  // ---- 二维码区域 ----
  // 二维码占位框
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - 60, 640, 120, 120);

  // 二维码占位文字
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.font = '14px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText('扫码挑战', W / 2, 710);

  // ---- 底部装饰线 ----
  ctx.fillStyle = lineGrad;
  ctx.fillRect(0, H - 3, W, 3);

  // ---- 底部署名 ----
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.font = '14px "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif';
  ctx.fillText('天下无火 · 倾心打造', W / 2, H - 20);

  return canvas.toDataURL('image/png');
}

/**
 * 绘制圆角矩形
 */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
