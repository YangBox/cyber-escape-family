# 《赛博火场·90秒》· S01 午夜住宅 · 脚本梳理与重构清单

> 本文档汇总了 `scene_question_bank.md`、`scene_image_prompts.md`、`src/data/scenes/s01-midnight.ts` 三处的对照分析、问题清单、以及修改建议。
>
> 使用方式：按"四、推荐的修改顺序"中的 Phase 顺序逐项过 checkbox。

---

## 📋 总览：脚本三件套关系

```
┌─────────────────────────────────────┐
│ scene_question_bank.md  (剧本/题库)  │  ← 你编辑这里
└─────────────────────────────────────┘
                  ↓ 同步
┌─────────────────────────────────────┐
│ src/data/scenes/s01-midnight.ts     │  ← 真正运行的代码
└─────────────────────────────────────┘
                  ↑ 引用
┌─────────────────────────────────────┐
│ scene_image_prompts.md   (配图脚本)  │  ← 给绘图用
└─────────────────────────────────────┘
```

---

## 🗺️ 一、完整剧情流程图（含问题标注）

```
[ A 序幕 ]
s01_start (序幕)
    │
    ▼
s01_alarm (凌晨警报)
    │ ✅ 起床 / ⭐ 叫醒妻子 / ❌ 再睡 / ❌ 关报警器
    ▼
s01_first_reaction (第一反应)        ⚠️ #1 妻子重复叫醒
    │ ✅ 叫醒家人 / ⭐ 拿手机 / ❌ 找衣服
    ▼
[ B 开门 ]
s01_judge_door (判断门温)
    │ ✅ 手背试温 / ⭐ 门缝看 / ❌ 直接开门
    ├─────────────────────┐
    ▼                     ▼
s01_door_hot           s01_door_hot_direct  (错误后果)
(门温正常)              ⚠️ #2 文案剧透动作         │
    │                                         │
    │ ✅ 撤离 / ⭐ 找湿毛巾 / ❌ 关门避难       │ ✅ 关门 / ❌ 冲出去
    │ ⚠️ #7 湿毛巾道具                         │ ⚠️ #3 冲出去却跳回卧室
    │                                         │
    └────────────────┬────────────────────────┘
                     ▼
[ C 撤离准备 ]
s01_evac_prep (穿鞋拿手机)              ⚠️ #1 妻子又"已经醒了"
    │ ✅ 穿鞋拿手机 / ⭐ 不穿鞋 / ❌ 拿钱包
    ▼
s01_evac_family (猫怎么办)
    │ ✅ 不要猫 / ⭐ 快抓 / ❌ 钻床底
    │ ⚠️ #6 猫从此消失   ⚠️ #11 错误却 +karma
    ▼
[ D 走廊抉择 ]
s01_hallway_judge (走廊判断)            ⚠️ #4 与下一节信息重复
    │ ✅ 敲门提醒 / ⭐ 搀老人 / ❌ 不管 / ❌ 直接进电梯
    │ ⚠️ #6 老人从此消失     ⚠️ #11 ⭐karma 比 ✅ 还高
    ▼
s01_stairs_vs_elevator (楼梯 vs 电梯)   ⚠️ #4 重复出题
    │ ✅ 走楼梯 / ⭐ 推门观察 / ❌ 坐电梯
    ▼
[ E 楼梯下行 ]
s01_stairs_down (下行)                  ⚠️ #17 靠墙/扶手伪选项
    │ ✅ 靠墙 / ⭐ 抓扶手 / ❌ 推搡
    │
    ├─→ s01_stairs_5f (5楼浓烟)
    │       │ ✅ 折返 / ⭐ 敲邻居 / ❌ 硬冲
    │       │
    │       ├─→ s01_shelter_room ──┐ (折返)
    │       │   ⚠️ #5 跳得太硬     │
    │       │                      │
    │       ├─→ s01_shelter_other  │ (敲邻居)
    │       │       │              │
    │       │       └─→ s01_shelter_rescue
    │       │                      │
    │       └─→ s01_stairs_3f_smoke (硬冲)
    │              │ ✅ 折返 / ❌ 屏气
    │              ├─→ s01_shelter_room
    │              └─→ s01_smoke_collapse → 💀 s01_death_smoke
    │
    └─→ s01_stairs_crowd (推搡)
            │ ✅ 道歉 / ❌ 继续挤
            ├─→ s01_stairs_down (回到原节点)
            └─→ s01_stairs_crowd_fall → 💀 s01_death_injury

           ⚠️ #19 没有"楼梯顺利下到一楼"的胜利路径！
           s01_ground_floor 是死链（代码里标注 not used）

[ F 避难 ]
s01_shelter_room (选房间)
    │ ✅ 卧室 / ⭐ 客厅 / ❌ 卫生间
    ├─→ s01_shelter_seal (封堵)
    │      │
    │      ├─ ✅ 堵缝+报警 ─────→ s01_shelter_call → s01_shelter_wait
    │      │                                              │
    │      ├─ ⭐ 先堵后报 ─────→ s01_shelter_call         │
    │      │                                              │
    │      ├─ ❌ 不报警 ───────→ s01_shelter_wait        │
    │      │                    ⚠️ #16 文案矛盾          │
    │      │                                              │
    │      └─ ❌ 躺下 ─────────→ s01_shelter_smoke_in    │
    │                                  └→ 💀 s01_death_smoke
    │
    └─→ s01_shelter_bathroom_death → 💀 s01_death_smoke
        ⚠️ #18 一进就死，无补救机会

s01_shelter_wait (等救援)
    │ ✅ 挥舞衣物 / ⭐ 大声呼救 / ❌ 跳楼
    └─→ s01_shelter_rescue (消防员到)
            │ ✅ 配合喊话 / ❌ 自己冲出去
            ├─→ s01_ending_rescued ────→ 🏆 s01_ending_safe_good
            └─→ s01_ending_rescued_conflict → 🥈 s01_ending_safe_bad

[ 死亡结局池 ]
💀 s01_death_smoke   (浓烟)
💀 s01_death_injury  (踩踏)
💀 s01_jump_death    (跳楼)
💀 s01_death_heat    (高温)   ⚠️ 定义了但无任何节点指向它
💀 s01_elevator_death → 转 s01_death_smoke

[ 未使用 ]
🚫 s01_ground_floor  (一楼到达 — 死链！)
```

---

## 📊 二、所有事件节点清单

### A 线 - 序幕

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_start` | 开端 | 1 | — | 无 |
| `s01_alarm` | 凌晨警报 | 4 | "再睡5分钟"time:60 与文案不符（应 300） | 调整 time 数值或改文案 |
| `s01_first_reaction` | 第一反应 | 3 | 与 A-2「叫醒妻子」剧情冲突 | 文案根据 `family_awake` flag 分支 |

### B 线 - 开门

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_judge_door` | 判断门温 | 3 | — | 无 |
| `s01_door_hot` | 门温正常 | 3 | 文案剧透动作（替玩家"用手背触碰") | 改为只描述门外状态 |
| `s01_door_hot_direct` | 直接开门 | 2 | 缺 ⭐次优；「冲出去」跳回卧室不合逻辑 | 「冲出去」改去 `s01_hallway_judge` |

### C 线 - 撤离准备

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_evac_prep` | 穿鞋拿手机 | 3 | "回到卧室"措辞错（玩家本就在卧室） | 改成"你看了一眼桌上的东西" |
| `s01_evac_family` | 猫怎么办 | 3 | ❌「钻床底」却 +karma 矛盾 | 删除 karma:+10 |

### D 线 - 走廊抉择

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_hallway_judge` | 走廊判断 | 4 | 与下一节信息重复；老人 +50 karma 比正解还高 | 把电梯选项移到 D-2，⭐ 改为 +20 |
| `s01_stairs_vs_elevator` | 楼梯 vs 电梯 | 3 | 与 D-1 重复出"电梯"题 | 二选一保留，或者把 D-1 改成纯道德题 |

### E 线 - 楼梯下行

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_stairs_down` | 下行 | 3 | "靠墙走"vs"抓扶手"伪选项 | 把 ⭐ 改成有真取舍的方案 |
| `s01_stairs_5f` | 5楼浓烟 | 3 | — | 无 |
| `s01_stairs_3f_smoke` | 3楼浓烟（错误后果） | 2 | 缺 ⭐ | 可不补，但要修订格式约定 |
| `s01_smoke_collapse` | 浓烟昏迷（过场） | 1 | — | 无 |
| `s01_stairs_crowd` | 推搡（错误后果） | 2 | 缺 ⭐ | 同上 |
| `s01_stairs_crowd_fall` | 踩踏（过场） | 1 | — | 无 |

### F 线 - 避难

| ID | 标题 | 选项数 | 问题 | 建议改动 |
|---|---|---|---|---|
| `s01_shelter_room` | 选房间 | 3 | 5F 折返过来缺过渡 | 文案补"喘着气推开自家门" |
| `s01_shelter_seal` | 封堵 | 4 | ✅ 选项 inventory:+wet_towel 应为消耗 | 改成 -wet_towel 或不动 |
| `s01_shelter_call` | 拨打119 | 3 | — | 无 |
| `s01_shelter_wait` | 等救援 | 3 | F-2 选「不报警」过来时文案"消防车鸣笛"不合理 | 加一句"邻居已报警" |
| `s01_shelter_other` | 邻居家避难 | 2 | 缺 ⭐ | 同上 |
| `s01_shelter_bathroom_death` | 卫生间(过场) | 1 | 直接死，无补救 | 加一次"破窗呼救"补救机会 |
| `s01_shelter_smoke_in` | 躺下死(过场) | 1 | — | 无 |
| `s01_shelter_rescue` | 消防员到 | 2 | 缺 ⭐ | 同上 |

### G 线 - 结局

| ID | 标题 | 类型 | 问题 |
|---|---|---|---|
| `s01_ending_rescued` | 安全获救（过场） | 过渡 | — |
| `s01_ending_rescued_conflict` | 获救但冲突 | 过渡 | — |
| `s01_ending_safe_good` | 完美结局 | 结局 | — |
| `s01_ending_safe_bad` | 瑕疵结局 | 结局 | — |
| `s01_ground_floor` | 一楼到达 | 备选 | **🚫 死链：无任何节点指向它** |

### 死亡节点

| ID | 触发来源 | 状态 |
|---|---|---|
| `s01_death_smoke` | 浓烟昏迷 / 卫生间 / 躺下 / 电梯 | ✅ 正常使用 |
| `s01_death_injury` | 踩踏 | ✅ 正常使用 |
| `s01_jump_death` | 跳楼 | ✅ 正常使用 |
| `s01_death_heat` | — | **🚫 定义了但无人调用** |
| `s01_elevator_death` | 直接进电梯 / 坐电梯 | ✅ 正常使用 |

---

## 🐛 三、需要修复的问题清单（按优先级）

### P0 - 代码 bug，影响游戏行为

| # | 文件 | 问题 | 位置 |
|---|---|---|---|
| 1 | `s01-midnight.ts:135` | `flags:` 字段名应为 `setFlags:` | s01_door_wet_towel |
| 2 | `s01-midnight.ts:478` | `wet_towel` 在 F-2 又被 add，应为消耗 | s01_shelter_seal_door |
| 3 | `s01-midnight.ts:763` | `s01_ground_floor` 死链，没有任何 nextEventId 指向它 | 整个胜利路径缺失 |

### P1 - 剧情连贯性，影响玩家体验

| # | 涉及节点 | 问题 | 建议 |
|---|---|---|---|
| 4 | `s01_first_reaction` | 妻子被反复叫醒 | 文案根据 family_awake 分支 |
| 5 | `s01_door_hot` | 文案替玩家选了动作 | 改为只描述门外状态 |
| 6 | `s01_door_hot_push`（冲出去） | 跳回 s01_evac_prep 不合理 | 跳到 s01_hallway_judge 或加过渡 |
| 7 | `s01_evac_prep` | "回到卧室"措辞 | 改为"你看了一眼桌上的东西" |
| 8 | `s01_shelter_room` | 5F 折返过来缺过渡 | 文案首句加"喘着气冲上 2 层楼" |
| 9 | `s01_shelter_wait` | 不报警却"消防车鸣笛声从远处传来" | 补"邻居已经报了警" |
| 10 | 王奶奶/猫 | 选了带走但后续无叙述 | 在结局加一两句确认 |

### P2 - 数值/标签不合理

| # | 节点 | 问题 | 建议 |
|---|---|---|---|
| 11 | `s01_alarm_sleep` | "再睡5分钟"time:+60 不符（应 +300） | 数值或文案二选一改 |
| 12 | `s01_evac_cat`（钻床底） | ❌ 错误却 +10 karma 矛盾 | 删 karma:+10 |
| 13 | `s01_hallway_help_neighbor`（搀老人） | ⭐ +50 karma 比 ✅ 的 +30 还高 | 改 +20 |
| 14 | `s01_stairs_down` 选项 1/2 | 靠墙走 vs 抓扶手是伪选项 | ⭐ 改成"让妻子抱孩子，自己开路" |
| 15 | `s01_shelter_bathroom_death` | 一进就死 | 加一次破窗补救机会 |
| 16 | `s01_death_heat` | 定义但无人用 | 加触发来源（如阳台被火舌包围）或删除 |

### P3 - 格式/约定一致性

| # | 文件 | 问题 | 建议 |
|---|---|---|---|
| 17 | 题库.md 末尾约定 | 实际 6 个节点未遵守"⭐+✅+❌"规则 | 修订约定为"至少 ✅+❌" |
| 18 | 多处 ⭐ 选项 | 知识点有时给有时不给 | 统一：⭐ 都补上知识点 |
| 19 | `scene_image_prompts.md` 第 67 行起 | 用 `---` 替代 ` ``` ` | 全部统一用 ` ``` ` |
| 20 | 同上 | Prompt 内中英混杂（"not恐怖" 等） | 全部翻成英文 |
| 21 | 三个文件的标题 | 项目名 3 套叫法 | 统一为一个正式名 |

---

## ✏️ 四、推荐的修改顺序（checklist）

### Phase 1: 修代码 bug（30 分钟，立刻让游戏跑得对）

- [x] #1  `flags` → `setFlags`
- [x] #2  F-2 `wet_towel` 改为不增减 inventory
- [x] #3  复活 `s01_ground_floor`：在 `s01_stairs_5f` 加 `has_wet_towel` 条件分支
- [x] #16 删除 `s01_death_heat` 死节点

### Phase 2: 调主线节点（2 小时，让通关路径自洽）

- [x] 决定项目正式名 (#21)：项目=《赛博火场·90秒》，场景=S01 午夜住宅；问题库 / 重构清单标题已加项目前缀
- [x] #6  `s01_door_hot_push` nextEventId 改为 `s01_hallway_judge`（含 location 更新）
- [x] #8  `s01_shelter_room` 文案改成中性多入口可用版本
- [x] #9  `s01_shelter_wait` 文案补"也许是邻居已经报了警"
- [x] #10 `s01_ending_rescued` 加王奶奶获救一句（猫的条件叙述当前引擎不便分支，留 Phase 3 处理）

### Phase 1.5（追加）: 店铺机制 + 浓烟区误区教育

> **⚠️ 此 Phase 已于 2026-04-30 撤销**（用户判断复杂度过高）。所有面罩 / 店铺相关代码与节点已回退。湿毛巾 5F 选项保留为教学型死局。`s01_ground_floor` 节点删除——"楼梯通过到一楼"的胜利路径不存在，避难线（`s01_shelter_room` / `s01_shelter_other` → `s01_ending_safe_good`）是唯一胜利路径。

设计变更（已撤销）：把"通过 5F 浓烟区"从知识题改成装备题，将"湿毛巾穿越浓烟"改造为反面教学（错误后果 = 死亡）。

- [~] 新增 `ShopScreen.tsx`：启动资金 ¥100，可买防烟面罩 ¥60 / 灭火器 ¥80（互斥，140>100）— **已删除**
- [~] App.tsx 路由 `'config'` phase；StartScreen → 'config' → ShopScreen → 'playing' — **已撤回**
- [~] B-2 新增条件选项 `s01_door_mask`「拆开防烟面罩」 — **已删除**
- [~] 5F 新增条件选项 `s01_stairs_5f_mask`「戴防烟面罩通过」 — **已删除**
- [x] 5F `s01_stairs_5f_wet_towel`「湿毛巾硬冲」**保留**为 ❌ 死局（cond: `has_wet_towel`，→ `s01_smoke_collapse`）
- [~] `s01_ground_floor` 文案改写为防烟面罩通过情节 — **节点已删除**
- [x] 知识点更新：B-2 湿毛巾"辅助工具非通行证"；5F 湿毛巾死局"湿毛巾不能穿越浓烟区是流传最广的误区"

### Phase 1.6（追加）: 修复 F-5 邻居家避难循环

- [x] `s01_shelter_other_leave`「歇口气，还是想自己再冲一次」nextEventId: `s01_stairs_down` → `s01_smoke_collapse`（直接判定为浓烟窒息死亡）
- [x] 加强效果：smokeInhalation:+30, panic:+15
- [x] 知识点更新：明确"重返火场=送死"

### Phase 3: 文案与体验（2 小时，提升观感）

- [ ] #4  `s01_first_reaction` 妻子分支
- [ ] #5  `s01_door_hot` 文案改写
- [ ] #7  `s01_evac_prep` "回到卧室"措辞
- [ ] #15 `s01_shelter_bathroom_death` 加补救

### Phase 4: 数值与标签（1 小时）

- [ ] #11 `s01_alarm` 时间数值
- [ ] #12 `s01_evac_cat` 删 karma
- [ ] #13 `s01_hallway_help_neighbor` 调 karma
- [ ] #14 `s01_stairs_down` 改 ⭐ 选项

### Phase 5: 文档约定（30 分钟）

- [ ] #17 修订题库末尾"格式约定"
- [ ] #18 给所有 ⭐ 选项补知识点
- [ ] #19 `prompts.md` 代码块统一
- [ ] #20 `prompts.md` 中文清理

---

## 🎯 五、修改后的目标剧情骨架（建议）

如果想要**主线胜利路径多元化**，可以按下面这张图重构（以 `s01_ground_floor` 复活为核心）：

```
                    s01_stairs_down
                          │
                          ▼
                    s01_stairs_5f  ← 关键分支点
                    ┌───────┼───────┐
                    │       │       │
            折返避难 ✅  敲邻居⭐  硬冲❌
                    │       │       │
                    ▼       │       ▼
            s01_shelter_room │  s01_stairs_3f_smoke
                    │       │       │
                    ▼       ▼       ├─折返→ shelter_room
              避难胜利  邻居家胜利   └─硬冲→ 💀
                    │       │
                    └───┬───┘
                        ▼
                 s01_ending_safe_good

                    （新增 ✨）
            如果 5F 烟不浓 / 玩家有湿毛巾
                    │
                    ▼
            s01_stairs_3f (无烟版本)
                    │
                    ▼
            s01_ground_floor
                    │
                    ▼
            到集合点 / 拍朋友圈
                    │
                    ▼
              s01_ending_safe_good/bad
```

新增"5F 通过"的判断需要一个 flag（比如 `has_wet_towel || smokeInhalation < 30`），这样：

- **带湿毛巾的玩家可以一路下楼成功**，让 B-2 ⭐「弄湿毛巾」真正有用；
- **`s01_ground_floor` 节点活起来**，多一种胜利路径；
- **玩家选择更有差异感**：避难派 / 闯关派两种风格都能赢。

---

## 📎 附录：修复参考代码片段

### Phase 1 · #1 flags → setFlags

当前：

```135:135:src/data/scenes/s01-midnight.ts
        effects: [{ time: 30, inventory: { add: ['wet_towel'] }, flags: ['has_wet_towel'] }],
```

建议：

```typescript
effects: [{ time: 30, inventory: { add: ['wet_towel'] }, setFlags: ['has_wet_towel'] }],
```

### Phase 1 · #2 F-2 湿毛巾改为消耗

当前：

```478:478:src/data/scenes/s01-midnight.ts
        effects: [{ time: 30, inventory: { add: ['wet_towel'] } }],
```

建议（两种方案二选一）：

```typescript
// 方案A：消耗已有的湿毛巾
effects: [{ time: 30, inventory: { remove: ['wet_towel'] } }],

// 方案B：纯叙事，不动 inventory
effects: [{ time: 30 }],
```

### Phase 4 · #12 钻床底删 karma

当前：

```228:228:src/data/scenes/s01-midnight.ts
        effects: [{ stats: { smokeInhalation: 10 }, time: 90, inventory: { add: ['cat'] }, karma: 10 }],
```

建议：

```typescript
effects: [{ stats: { smokeInhalation: 10 }, time: 90, inventory: { add: ['cat'] } }],
```

---

> **使用说明**：
>
> 1. 把本文档当作"主修改清单"，按 Phase 1 → 5 顺序推进
> 2. 每完成一项就在 checkbox 打勾
> 3. 改完一个 Phase 就跑一次完整流程测试，确保没引入新的衔接断裂
> 4. 题库 `.md` 改完后通知 AI 同步到 `s01-midnight.ts`，反之亦然
