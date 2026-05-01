import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { EQUIPMENT_LIST, WRONG_CHOICES } from '../data/equipment';
import { Equipment } from '../types';
import { S01_EVENTS, getS01StartEventId } from '../data/scenes/s01-midnight';

interface CartItem {
  equipment: Equipment;
  quantity: number;
}

export default function ShopScreen() {
  const budget = useGameStore(s => s.budget);
  const setPhase = useGameStore(s => s.setPhase);
  const advanceNode = useGameStore(s => s.advanceNode);
  const setAvailableEvents = useGameStore(s => s.setAvailableEvents);
  const applyEffects = useGameStore(s => s.applyEffects);
  const addToInventory = useGameStore(s => s.addToInventory);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedWrongChoices, setSelectedWrongChoices] = useState<string[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);

  // 计算已花费金额
  const spentAmount = cart.reduce((sum, item) => sum + item.equipment.price * item.quantity, 0);
  const remainingBudget = budget - spentAmount;

  // 获取装备在购物车中的数量
  const getCartQuantity = (equipmentId: string): number => {
    const item = cart.find(i => i.equipment.id === equipmentId);
    return item?.quantity ?? 0;
  };

  // 添加装备到购物车
  const addToCart = (equipment: Equipment) => {
    if (remainingBudget < equipment.price) return;

    const existingItem = cart.find(i => i.equipment.id === equipment.id);
    if (existingItem) {
      if (equipment.quantitySelectable && equipment.maxQuantity && existingItem.quantity < equipment.maxQuantity) {
        setCart(cart.map(i =>
          i.equipment.id === equipment.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ));
      }
    } else {
      setCart([...cart, { equipment, quantity: 1 }]);
    }
  };

  // 从购物车移除装备
  const removeFromCart = (equipmentId: string) => {
    const existingItem = cart.find(i => i.equipment.id === equipmentId);
    if (existingItem) {
      if (existingItem.quantity > 1) {
        setCart(cart.map(i =>
          i.equipment.id === equipmentId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        ));
      } else {
        setCart(cart.filter(i => i.equipment.id !== equipmentId));
      }
    }
  };

  // 切换错误选择
  const toggleWrongChoice = (choiceId: string) => {
    setSelectedWrongChoices(prev =>
      prev.includes(choiceId)
        ? prev.filter(id => id !== choiceId)
        : [...prev, choiceId]
    );
  };

  // 完成购物，进入游戏
  const handleFinishShopping = () => {
    // 应用所有购买的装备效果
    cart.forEach(item => {
      for (let i = 0; i < item.quantity; i++) {
        if (item.equipment.onPurchase) {
          applyEffects([item.equipment.onPurchase]);
        }
      }
    });

    // 应用错误选择的 flags
    selectedWrongChoices.forEach(choiceId => {
      const choice = WRONG_CHOICES.find(c => c.id === choiceId);
      if (choice?.flags) {
        choice.flags.forEach(flag => {
          useGameStore.getState().flags.push(flag);
        });
      }
    });

    // 进入游戏
    setAvailableEvents(S01_EVENTS);
    advanceNode(getS01StartEventId());
    setPhase('playing');
  };

  // 按类别分组装备
  const equipmentByCategory = EQUIPMENT_LIST.reduce((acc, equip) => {
    if (!acc[equip.category]) {
      acc[equip.category] = [];
    }
    acc[equip.category].push(equip);
    return acc;
  }, {} as Record<string, Equipment[]>);

  // 类别顺序
  const categoryOrder: Array<Equipment['category']> = ['预警', '灭火', '逃生', '储备', '认知'];

  // 类别图标
  const categoryIcons: Record<string, string> = {
    '预警': '🔔',
    '灭火': '🧯',
    '逃生': '🏃',
    '储备': '📦',
    '认知': '🧠',
  };

  return (
    <div
      className="w-full h-full flex flex-col relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #1a0a05 0%, #06080f 60%, #0a0e18 100%)' }}
    >
      {/* 顶部标题和预算 */}
      <div className="px-6 pt-6 pb-4">
        <div className="text-xs tracking-[0.3em] text-orange-400/70 mb-2">
          PHASE 1 · 平时配置
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">防火装备店</h1>
        <p className="text-sm text-fire-text/60 mb-4">
          火灾发生前的准备，决定生死的关键。预算有限，谨慎选择。
        </p>

        {/* 预算显示 */}
        <div className="bg-black/30 rounded-xl p-4 border border-orange-500/20">
          <div className="flex justify-between items-center">
            <span className="text-sm text-fire-text/80">剩余预算</span>
            <span className="text-2xl font-black text-orange-400">
              ¥{remainingBudget}
            </span>
          </div>
          <div className="mt-2 h-2 bg-black/40 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${(remainingBudget / budget) * 100}%`,
                background: remainingBudget > 100
                  ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                  : remainingBudget > 50
                    ? 'linear-gradient(90deg, #eab308, #ca8a04)'
                    : 'linear-gradient(90deg, #ef4444, #dc2626)',
              }}
            />
          </div>
        </div>
      </div>

      {/* 装备列表 */}
      <div className="flex-1 overflow-y-auto px-6 pb-4">
        {categoryOrder.map(category => {
          const items = equipmentByCategory[category];
          if (!items) return null;

          return (
            <div key={category} className="mb-6">
              <h2 className="text-sm font-bold text-fire-text/80 mb-3 flex items-center gap-2">
                <span>{categoryIcons[category]}</span>
                <span>{category}</span>
              </h2>

              <div className="space-y-2">
                {items.map(equipment => {
                  const cartQty = getCartQuantity(equipment.id);
                  const isSelected = selectedEquipment === equipment.id;
                  const canAfford = remainingBudget >= equipment.price;
                  const maxReached = equipment.maxQuantity ? cartQty >= equipment.maxQuantity : cartQty >= 1;

                  return (
                    <div
                      key={equipment.id}
                      className={`
                        bg-black/20 rounded-lg border transition-all cursor-pointer
                        ${isSelected ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/5 hover:border-white/10'}
                        ${!canAfford && !maxReached ? 'opacity-50' : ''}
                      `}
                      onClick={() => setSelectedEquipment(isSelected ? null : equipment.id)}
                    >
                      <div className="p-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-white">
                                {equipment.name}
                              </span>
                              <span className="text-xs text-orange-400">
                                ¥{equipment.price}
                                {equipment.quantitySelectable ? '/个' : ''}
                              </span>
                            </div>
                            <p className="text-xs text-fire-text/50 mt-1">
                              {equipment.effect}
                            </p>
                          </div>

                          {/* 购买控制 */}
                          <div className="flex items-center gap-2 ml-3">
                            {cartQty > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeFromCart(equipment.id);
                                }}
                                className="w-7 h-7 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-sm font-bold hover:bg-red-500/30"
                              >
                                −
                              </button>
                            )}

                            {cartQty > 0 && (
                              <span className="text-sm font-bold text-white w-6 text-center">
                                {cartQty}
                              </span>
                            )}

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (canAfford && !maxReached) {
                                  addToCart(equipment);
                                }
                              }}
                              disabled={!canAfford || maxReached}
                              className={`
                                w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold
                                ${canAfford && !maxReached
                                  ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                  : 'bg-white/5 text-white/20 cursor-not-allowed'
                                }
                              `}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* 评级星星 */}
                        {isSelected && (
                          <div className="mt-2 pt-2 border-t border-white/5">
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-fire-text/40">推荐度</span>
                              {[1, 2, 3, 4, 5].map(star => (
                                <span
                                  key={star}
                                  className={`text-xs ${star <= equipment.rating ? 'text-yellow-400' : 'text-white/10'}`}
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* 错误选择区域 */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-red-400/80 mb-3 flex items-center gap-2">
            <span>⚠️</span>
            <span>"省钱"陷阱</span>
          </h2>
          <p className="text-xs text-fire-text/40 mb-3">
            这些选择看似省钱，却可能在火灾中要了你的命。
          </p>

          <div className="space-y-2">
            {WRONG_CHOICES.map(choice => {
              const isSelected = selectedWrongChoices.includes(choice.id);

              return (
                <div
                  key={choice.id}
                  onClick={() => toggleWrongChoice(choice.id)}
                  className={`
                    bg-black/20 rounded-lg border p-3 cursor-pointer transition-all
                    ${isSelected
                      ? 'border-red-500/50 bg-red-500/10'
                      : 'border-white/5 hover:border-white/10'
                    }
                  `}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-sm text-white">{choice.label}</span>
                      <span className="text-xs text-red-400/60 ml-2">
                        {choice.cost > 0 ? `(省 ¥${choice.cost})` : ''}
                      </span>
                    </div>
                    <div className={`
                      w-5 h-5 rounded border-2 flex items-center justify-center
                      ${isSelected ? 'bg-red-500 border-red-500' : 'border-white/20'}
                    `}>
                      {isSelected && (
                        <span className="text-white text-xs">✓</span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-red-400/40 mt-1">
                    后果：{choice.effect}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 底部购物车和出发按钮 */}
      <div className="px-6 pb-6 pt-4 bg-gradient-to-t from-black/80 to-transparent">
        {/* 已选装备摘要 */}
        {cart.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {cart.map(item => (
              <span
                key={item.equipment.id}
                className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded-full"
              >
                {item.equipment.name} ×{item.quantity}
              </span>
            ))}
          </div>
        )}

        <button
          onClick={handleFinishShopping}
          className="w-full py-4 rounded-xl font-bold tracking-widest text-base relative overflow-hidden transition-all hover:brightness-110"
          style={{
            background: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
            boxShadow: '0 10px 30px -10px rgba(234,88,12,0.6), inset 0 1px 0 rgba(255,255,255,0.2)',
            color: 'white',
          }}
        >
          出 发 逃 生
        </button>
      </div>
    </div>
  );
}
