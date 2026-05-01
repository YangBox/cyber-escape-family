import { EventNode } from '../../types';

/**
 * S01 午夜住宅 - 事件树
 * 参考策划文档 5.1 和第六章事件库
 */
export const S01_EVENTS: EventNode[] = [
  // ============================================================
  // 序幕 / 开始事件
  // ============================================================
  {
    id: 's01_start',
    text: '11 月的夜晚，寒意渐浓。你住在城市公寓 7 楼，和妻子、5 岁的孩子、还有一只橘猫住在一起。\n\n睡前你们一切如常：给孩子讲了睡前故事，检查了门窗，给手机插上充电器。\n\n窗外风声渐起。你沉沉睡去……',
    choices: [
      {
        id: 's01_start_cont',
        text: '继续……',
        effects: [{ time: 0 }],
        nextEventId: 's01_alarm',
      },
    ],
  },
  {
    id: 's01_alarm',
    text: '凌晨 **02:47**，你被一阵尖锐的蜂鸣声惊醒。\n\n是烟雾报警器！\n\n卧室里弥漫着一股焦糊味。墙上的报警器正在闪烁红光。\n\n床头的电子钟显示：02:47。\n\n你的心脏猛跳了一下——这不是演习。',
    choices: [
      {
        id: 's01_alarm_up',
        text: '立刻翻身起床',
        effects: [{ stats: { stamina: 5 } }],
        nextEventId: 's01_first_reaction',
        tags: { correct: true },
        knowledgePoint: '烟雾报警 95% 是真火警，绝不可关闭或忽视。',
      },
      {
        id: 's01_alarm_sleep',
        text: '再睡 5 分钟……可能是误报',
        effects: [{ stats: { smokeInhalation: 20 }, time: 60 }],
        nextEventId: 's01_first_reaction',
        tags: { wrong: true },
        knowledgePoint: '火灾中每一秒都关键，延迟反应会错失最佳逃生时机。',
      },
      {
        id: 's01_alarm_off',
        text: '关掉报警器，继续睡',
        effects: [{ stats: { smokeInhalation: 40, awareness: -20 }, time: 120, karma: -20 }],
        nextEventId: 's01_first_reaction',
        tags: { wrong: true },
        knowledgePoint: '绝不可关闭烟雾报警器！关闭报警器等于关闭你的"生命闹钟"。',
      },
    ],
  },
  {
    id: 's01_first_reaction',
    text: '你睡意朦胧的从床上起来，脚踩在冰冷的地板上。空气中焦糊味更浓了——是塑料燃烧的味道。\n\n你听到外面隐约有噼啪声。\n\n你的妻子也醒了，睡眼惺忪地问："怎么了……？"\n\n角落里传来猫叫声。',
    choices: [
      {
        id: 's01_first_wake_family',
        text: '叫醒家人："快起来！着火了！"',
        effects: [{ time: 10, setFlags: ['family_awake'] }],
        nextEventId: 's01_judge_door',
        tags: { correct: true },
        knowledgePoint: '火灾中"叫醒同伴"优先级最高——第一时间让所有人知道危险。',
      },
      {
        id: 's01_first_phone',
        text: '先拿手机打开手电去查看情况',
        effects: [{ time: 30 }],
        nextEventId: 's01_judge_door',
        tags: { good: true },
        knowledgePoint: '手机有用（报警/照明），但不值得优先于叫醒家人去寻找。',
      },
      {
        id: 's01_first_dress',
        text: '找衣服穿好',
        effects: [{ time: 60 }],
        nextEventId: 's01_judge_door',
        tags: { wrong: true },
        knowledgePoint: '火灾中时间就是生命，披上外套即可，不必穿戴整齐。',
      },
    ],
  },
  {
    id: 's01_judge_door',
    text: '你走到卧室门前，手已经放在了门把手上。\n\n突然你想起在什么地方看到过——开门前要先判断门外的情况。',
    choices: [
      {
        id: 's01_door_backhand',
        text: '用手背试门把手温度',
        effects: [{ time: 5 }],
        nextEventId: 's01_door_hot',
        tags: { correct: true },
        knowledgePoint: '用手背而非手心试温——手心烫伤会丧失抓握能力，无法后续自救。',
      },
      {
        id: 's01_door_open',
        text: '直接开门',
        effects: [{ time: 3 }],
        nextEventId: 's01_door_hot_direct',
        tags: { wrong: true },
        knowledgePoint: '不开门直接判断是火灾逃生第一原则。若门外已起火，开门会导致轰燃。',
      },
    ],
  },
  {
    id: 's01_door_hot',
    text: '你小心地用手背触碰门把手——\n\n微微发热，但还不烫手。\n\n你稍微松了一口气，但马上绷紧了神经。\n\n你缓缓拉开一条门缝——\n\n一股淡烟飘了进来。走廊里能看到一些烟雾，但还不算太浓。',
    choices: [
      {
        id: 's01_door_go',
        text: '可以撤离——叫上家人一起走',
        effects: [{ time: 10, location: '家-走廊' }],
        nextEventId: 's01_evac_prep',
        tags: { correct: true },
        knowledgePoint: '门不烫、烟不浓，应立刻组织撤离。每多犹豫一分钟，逃生窗口就缩小一分。',
      },
      {
        id: 's01_door_wet_towel',
        text: '先回卫生间弄湿毛巾再走',
        effects: [{ time: 30, inventory: { add: ['wet_towel'] }, setFlags: ['has_wet_towel'] }],
        nextEventId: 's01_evac_prep',
        tags: { good: true },
        knowledgePoint: '湿毛巾对短时间、轻烟环境有过滤作用，但**完全无法阻挡 CO 等有毒气体**。它是辅助工具，不是穿越浓烟区的"通行证"。',
      },
      {
        id: 's01_door_close',
        text: '关门，在家避难等待救援',
        effects: [{ time: 15 }],
        nextEventId: 's01_shelter_room',
        tags: { wrong: true },
        knowledgePoint: '门外轻微烟雾不等于不能撤离。在起火初期，这是最佳的逃生窗口。',
      },
    ],
  },
  {
    id: 's01_door_hot_direct',
    text: '你一把拉开门——\n\n一股浓烟猛地涌了进来！你的眼睛立刻被熏得流泪，喉咙一阵刺痛。\n\n门把手确实不算烫，但你没有任何防护就暴露在烟雾中。',
    choices: [
      {
        id: 's01_door_hot_back',
        text: '赶紧退回屋内，关闭房门',
        effects: [{ stats: { smokeInhalation: 15, panic: 10 }, time: 15, inventory: { add: ['wet_towel'] }, setFlags: ['has_wet_towel'] }],
        nextEventId: 's01_evac_prep',
        tags: { correct: true },
        knowledgePoint: '开门涌入浓烟后应立刻关门，准备好防护再重新尝试。',
      },
      {
        id: 's01_door_hot_towel',
        text: '找湿毛巾，然后准备重新尝试',
        effects: [{ stats: { smokeInhalation: 15, panic: 10 }, time: 15, inventory: { add: ['wet_towel'] }, setFlags: ['has_wet_towel'] }],
        nextEventId: 's01_evac_prep',
        tags: { wrong: true },
        knowledgePoint: '开门涌入浓烟后应立刻关门，湿毛巾作用有限，不应再次尝试。',
      },
      {
        id: 's01_door_hot_push',
        text: '冲出去！',
        effects: [{ stats: { smokeInhalation: 25, panic: 15 }, time: 10, location: '家-走廊' }],
        nextEventId: 's01_hallway_judge',
        tags: { wrong: true },
        knowledgePoint: '毫无防护冲入浓烟区极为危险。几口浓烟就可能让你失去意识，且未做任何撤离准备就出门，回头无路。',
      },
    ],
  },

  // ============================================================
  // 准备撤离
  // ============================================================
  {
    id: 's01_evac_prep',
    text: '妻子已经醒了，孩子还在迷迷糊糊。猫躲在床底下。\n\n"我们要走了！快！"你喊道。\n\n你的手机在床头充电，钱包在玄关的桌上。\n\n你知道，接下来的每一个选择都可能决定生死。',
    choices: [
      // 下一跳：若在开局准备阶段购入防烟面罩（库存含 smoke_hood），先分配面罩；否则直接去「家人与宠物」节点
      {
        id: 's01_evac_shoes',
        text: '穿上鞋，拿上手机',
        effects: [{ time: 15, inventory: { add: ['phone'] } }],
        condition: { missingItems: ['smoke_hood'] },
        nextEventId: 's01_evac_family',
        tags: { correct: true },
        knowledgePoint: '穿鞋避免玻璃/碎片扎伤；手机用于报警和照明。',
      },
      {
        id: 's01_evac_shoes_masked',
        text: '穿上鞋，拿上手机',
        effects: [{ time: 15, inventory: { add: ['phone'] } }],
        condition: { hasItems: ['smoke_hood'] },
        nextEventId: 's01_assign_mask',
        tags: { correct: true },
        knowledgePoint: '穿鞋避免玻璃/碎片扎伤；手机用于报警和照明。',
      },
      {
        id: 's01_evac_noshoes',
        text: '顾不上穿鞋了，先逃命要紧',
        effects: [{ time: 5 }],
        condition: { missingItems: ['smoke_hood'] },
        nextEventId: 's01_evac_family',
        tags: { good: true },
        knowledgePoint: '节省时间优于装备齐整。但赤脚下楼可能被玻璃、金属碎片或楼道堆积物划伤——一旦受伤，移动速度会大幅下降。穿一双拖鞋只需几秒，是更平衡的选择。',
      },
      {
        id: 's01_evac_noshoes_masked',
        text: '顾不上穿鞋了，先逃命要紧',
        effects: [{ time: 5 }],
        condition: { hasItems: ['smoke_hood'] },
        nextEventId: 's01_assign_mask',
        tags: { good: true },
        knowledgePoint: '节省时间优于装备齐整。但赤脚下楼可能被玻璃、金属碎片或楼道堆积物划伤——一旦受伤，移动速度会大幅下降。穿一双拖鞋只需几秒，是更平衡的选择。',
      },
      {
        id: 's01_evac_wallet',
        text: '去玄关拿钱包和贵重物品',
        effects: [{ time: 45 }],
        condition: { missingItems: ['smoke_hood'] },
        nextEventId: 's01_evac_family',
        tags: { wrong: true },
        knowledgePoint: '火灾中财物可以再赚，生命只有一次。不要为任何财物耽误逃生时间。',
      },
      {
        id: 's01_evac_wallet_masked',
        text: '去玄关拿钱包和贵重物品',
        effects: [{ time: 45 }],
        condition: { hasItems: ['smoke_hood'] },
        nextEventId: 's01_assign_mask',
        tags: { wrong: true },
        knowledgePoint: '火灾中财物可以再赚，生命只有一次。不要为任何财物耽误逃生时间。',
      },
    ],
  },
  {
    id: 's01_assign_mask',
    text: '你们抱起孩子准备出门——你突然想起柜子里还有买好的防烟面罩。\n\n"等一下，先戴上面罩！"你从柜子里翻出三个面罩，撕开密封、扣紧头带、帮孩子戴好滤网。\n\n手忙脚乱，但总算在出门前戴齐。这多花了 20 秒，但能给全家人多争取一点不被烟尘呛迷糊的时间。',
    choices: [
      {
        id: 's01_assign_mask_done',
        text: '分配给家人，每人一个',
        effects: [{ time: 20, setFlags: ['smoke_mask_equipped'] }],
        nextEventId: 's01_evac_family',
        tags: { correct: true },
        knowledgePoint: '便携式防烟面罩主要过滤烟尘与部分毒气，不能取代专业空气呼吸器；有则尽快规范佩戴后再撤离。',
      },
      {
        id: 's01_assign_mask_skip',
        text: '不分配，直接走',
        effects: [{ time: 0 }],
        nextEventId: 's01_evac_family',
        tags: { wrong: true },
        knowledgePoint: '有装备不用等于没有。面罩在浓烟环境中能显著降低烟雾吸入量。',
      },
    ],
  },
  {
    id: 's01_evac_family',
    text: '你抱起孩子，妻子跟在身边。猫从床底下探出头，又缩回去了。\n\n"猫怎么办？"妻子问。\n\n你们现在站在门口，准备出发。',
    choices: [
      {
        id: 's01_evac_no_cat',
        text: '"来不及了，先走！"——喊一声猫不来就算了',
        effects: [{ time: 5 }],
        nextEventId: 's01_hallway_judge',
        tags: { correct: true },
        knowledgePoint: '宠物救援以不影响人自保为前提。喊一声不来，必须优先撤离。人平安是第一位的。',
      },
      {
        id: 's01_evac_cat_quick',
        text: '蹲下身快速抓猫——能抓到就带走',
        effects: [{ time: 30, inventory: { add: ['cat'] } }],
        nextEventId: 's01_hallway_judge',
        tags: { correct: true },
        knowledgePoint: '如果猫在附近可以快速带走，但不要花超过 30 秒搜索。',
      },
      {
        id: 's01_evac_cat',
        text: '钻到床底下翻找，一定要把猫带走',
        effects: [{ stats: { smokeInhalation: 10 }, time: 90, inventory: { add: ['cat'] }, karma: 10 }],
        nextEventId: 's01_hallway_judge',
        tags: { wrong: true },
        knowledgePoint: '钻床底费时且吸入更多烟雾。如果猫躲得深，必须放弃——人的生命高于一切。',
      },
    ],
  },

  // ============================================================
  // 走廊判断
  // ============================================================
  {
    id: 's01_hallway_judge',
    text: '你们来到走廊。这里的烟雾比刚才更浓了一些。\n\n走廊尽头的窗外有微弱的火光——是邻居家。\n\n你听到隔壁传来咳嗽声——是王奶奶的房间。她 80 岁了，一个人住。',
    choices: [
      {
        id: 's01_hallway_neighbor',
        text: '敲一下王奶奶的门喊一声，然后继续逃生',
        effects: [{ time: 15, karma: 30 }],
        nextEventId: 's01_stairs_vs_elevator',
        tags: { correct: true },
        knowledgePoint: '唤醒邻居不用进屋，喊话即可。敲门提醒后继续逃生，这是效率最高的助人方式。',
      },
      {
        id: 's01_hallway_help',
        text: '试图去救王奶奶',
        effects: [{ time: 30, karma: 50 }],
        nextEventId: 's01_help_grandma',
        tags: { good: true },
        knowledgePoint: '救助老人是高尚行为，但必须评估自身能力和风险。',
      },
      {
        id: 's01_hallway_ignore',
        text: '不管别人，自己先跑',
        effects: [{ time: 5, karma: -20, setFlags: ['selfish_run'] }],
        nextEventId: 's01_stairs_down',
        tags: { wrong: true },
        knowledgePoint: '火灾中互相提醒和帮助是社群安全的关键。只顾自己逃跑，可能让他人失去获救机会。',
      },
    ],
  },
  {
    id: 's01_help_grandma',
    text: '你敲开王奶奶的门，发现她行动不便，腿脚不好。\n\n"小伙子，我走不动……"王奶奶喘着气说。\n\n你必须立刻做出决定。',
    choices: [
      {
        id: 's01_help_grandma_downstairs',
        text: '陪王奶奶一起下楼',
        effects: [{ time: 60, karma: -30 }],
        nextEventId: 's01_death_grandma',
        tags: { wrong: true },
        knowledgePoint: '王奶奶腿脚不便会严重影响撤离速度，在浓烟环境中延误等于自杀。',
      },
      {
        id: 's01_help_grandma_shelter',
        text: '在家中陪王奶奶等待救援',
        effects: [{ time: 0, karma: 80, setFlags: ['helped_grandma_shelter'] }],
        nextEventId: 's01_shelter_room',
        tags: { correct: true },
        knowledgePoint: '当无法安全撤离时，原地避难是正确选择。陪伴老人等待消防员救援。',
      },
      {
        id: 's01_help_grandma_escape',
        text: '让王奶奶在家躲避，我们下楼求救',
        effects: [{ time: 15 }],
        nextEventId: 's01_stairs_vs_elevator',
        tags: { good: true },
        knowledgePoint: '让老人在安全房间避难，自己去求救并通知消防员，是务实的选择。',
      },
    ],
  },
  {
    id: 's01_death_grandma',
    text: '你搀扶着王奶奶慢慢下楼。每走一步，烟雾就更浓一分。\n\n王奶奶走得很慢，每走几级台阶就要停下来喘气。你感到喉咙越来越痛，视线也越来越模糊。\n\n"小伙子……你先走吧……"王奶奶说。\n\n但你知道，你已经走不了了。浓烟已经包围了你们……',
    choices: [
      {
        id: 's01_death_grandma_end',
        text: '……',
        effects: [{ stats: { smokeInhalation: 60, awareness: -40 } }],
        nextEventId: 's01_death_smoke',
        tags: { wrong: true },
      },
    ],
  },
  {
    id: 's01_stairs_vs_elevator',
    text: '你们来到楼道口。\n\n左边是楼梯间，防火门关着。\n\n右边是电梯，门还开着，里面空无一人。\n\n楼梯间有灯光，但能看到淡淡烟雾从门缝中渗出。',
    choices: [
      {
        id: 's01_stairs_check',
        text: '通过走廊，进入楼梯间',
        effects: [{ time: 10, location: '楼梯间' }],
        nextEventId: 's01_stairs_down',
        tags: { correct: true },
        knowledgePoint: '楼梯是唯一安全的垂直疏散通道。防火门能阻隔烟雾 30 分钟以上。',
      },
      {
        id: 's01_elevator_take',
        text: '搭乘电梯',
        effects: [{ time: 15 }],
        nextEventId: 's01_elevator_death',
        tags: { wrong: true },
        knowledgePoint: '火灾严禁乘坐电梯！电梯井贯通各层；电力可能中断；电梯可能自动停在着火层开门。',
      },
    ],
  },

  // ============================================================
  // 楼梯间
  // ============================================================
  {
    id: 's01_stairs_down',
    text: '你推开防火门，走进楼梯间。\n\n楼梯间里灯光亮着，烟雾比走廊里淡一些。防火门在你身后自动关闭——你听到"嗒"的一声。\n\n你们住在 7 楼，地面层在 1 楼。\n\n你把孩子抱得更紧了些。妻子跟在身后。\n\n楼道里有其他住户也在往下跑。',
    choices: [
      {
        id: 's01_stairs_down_rail',
        text: '抓紧扶手快速下行',
        effects: [{ time: 20, location: '5楼楼梯间' }],
        nextEventId: 's01_stairs_5f',
        tags: { correct: true },
        knowledgePoint: '抓紧扶手可以防止在混乱中摔倒，同时保持较快的下行速度。',
      },
      {
        id: 's01_stairs_down_fast',
        text: '加快速度，推搡前面的人超过去',
        effects: [{ time: 10, karma: -30 }],
        nextEventId: 's01_stairs_crowd',
        tags: { wrong: true },
        knowledgePoint: '踩踏死人多于火本身的悲剧在历史上屡见不鲜。保持有序，不推搡。',
      },
    ],
  },
  {
    id: 's01_stairs_5f',
    text: '下到 5 楼，你注意到楼梯间的烟雾明显变浓了。\n\n下方传来的光线不是绿色的安全出口指示灯，而是一种跳动的橘红色光芒。\n\n你能听到噼啪燃烧的声音。4 楼以下可能已经严重过火。\n\n妻子咳嗽起来。孩子也开始哭。',
    choices: [
      {
        id: 's01_stairs_5f_back',
        text: '折返回 7 楼避难！下面不能走了',
        effects: [{ stats: { panic: 10 }, time: 30, location: '7楼-家中' }],
        nextEventId: 's01_shelter_room',
        tags: { correct: true },
        knowledgePoint: '"下行不可"时立刻折返避难。强行冲入浓烟区等于自杀。',
      },
      {
        id: 's01_stairs_5f_charge',
        text: '硬冲下去，快到了！',
        effects: [{ stats: { smokeInhalation: 30, panic: 15 }, time: 30 }],
        nextEventId: 's01_stairs_3f_smoke',
        tags: { wrong: true },
        knowledgePoint: '浓烟中强行下冲非常危险。烟雾中的 CO 可在 1-2 分钟内让人昏迷。',
      },
      {
        id: 's01_stairs_5f_knock',
        text: '敲 5 楼住户的门求助',
        effects: [{ time: 45 }],
        nextEventId: 's01_shelter_other',
        tags: { good: true },
        knowledgePoint: '在楼道受阻时，就近敲开其他住户的门寻求临时避难是可行的选择。',
      },
      {
        id: 's01_stairs_5f_wet_towel',
        text: '用湿毛巾捂住口鼻，硬着头皮往下冲',
        condition: { flags: ['has_wet_towel'] },
        effects: [{ stats: { smokeInhalation: 35, panic: 15 }, time: 30, inventory: { remove: ['wet_towel'] } }],
        nextEventId: 's01_smoke_collapse',
        tags: { wrong: true },
        knowledgePoint: '**湿毛巾不能穿越浓烟区**——它对烟尘有过滤，但完全挡不住 CO 等致命气体。"湿毛巾捂口鼻就能逃生"是流传最广的火灾误区之一。',
      },
    ],
  },
  {
    id: 's01_stairs_3f_smoke',
    text: '你决定硬冲下去。\n\n越往下烟越浓。到 3 楼时，浓烟已经弥漫了整个楼梯间。\n\n你什么都看不到了。孩子呛得剧烈咳嗽。你的眼睛刺痛流泪。\n\n呼吸越来越困难……',
    choices: [
      {
        id: 's01_stairs_3f_back',
        text: '不行，立刻折返！',
        effects: [{ stats: { smokeInhalation: 20, panic: 20 }, time: 20 }],
        nextEventId: 's01_shelter_room',
        tags: { correct: true },
        knowledgePoint: '在浓烟中"止损"比"求成"更重要——多吸一口浓烟都可能致命。已经吸入烟雾的状态下，每一秒都在向昏迷靠近，立即折返避难是唯一活路。',
      },
      {
        id: 's01_stairs_3f_continue',
        text: '屏住呼吸冲到底！',
        effects: [{ stats: { smokeInhalation: 40, awareness: -20, stamina: -20 }, time: 15 }],
        nextEventId: 's01_smoke_collapse',
        tags: { wrong: true },
        knowledgePoint: '成人极限屏气不足 30 秒。屏气时心率升高，耗氧更快，反而加速缺氧。',
      },
    ],
  },
  {
    id: 's01_smoke_collapse',
    text: '浓烟像一堵墙一样压过来。你的肺部在燃烧。\n\n你最后的感觉是膝盖撞到了台阶边缘……\n\n然后一切都黑了下去。',
    choices: [
      {
        id: 's01_smoke_collapse_end',
        text: '……',
        effects: [{ stats: { awareness: -50, smokeInhalation: 50 } }],
        nextEventId: 's01_death_smoke',
      },
    ],
  },
  {
    id: 's01_stairs_crowd',
    text: '你推搡着试图超过去。前面的人被推了一个趔趄。\n\n"你干嘛！"有人喊道。\n\n人群中开始出现混乱。有人被绊倒。尖叫声此起彼伏。\n\n你意识到情况不妙——',
    choices: [
      {
        id: 's01_stairs_crowd_stop',
        text: '停下，道歉，维持秩序',
        effects: [{ time: 10, karma: 10 }],
        nextEventId: 's01_stairs_down',
        tags: { correct: true },
        knowledgePoint: '拥堵的楼梯间靠秩序维持。停下、道歉、让势头恢复，所有人都能更快撤离——一个人挤可能拖慢整列、引发踩踏。',
      },
      {
        id: 's01_stairs_crowd_continue',
        text: '不管了，继续挤',
        effects: [{ time: 5, karma: -30, stats: { injury: 10 } }],
        nextEventId: 's01_stairs_crowd_fall',
        tags: { wrong: true },
        knowledgePoint: '踩踏是群体灾难中的二次致命风险。保持冷静和秩序能让所有人更快逃生。',
      },
    ],
  },
  {
    id: 's01_stairs_crowd_fall',
    text: '混乱中，有人被推倒了。后面的人被绊倒，一个压一个。\n\n你也失去了平衡——\n\n倒下的时候，你的腿被台阶边缘重重磕了一下。剧痛传来。\n\n人群倒在你身上……',
    choices: [
      {
        id: 's01_stairs_fall_end',
        text: '……',
        effects: [{ stats: { injury: 60, stamina: -40 } }],
        nextEventId: 's01_death_injury',
      },
    ],
  },

  // ============================================================
  // 避难
  // ============================================================
  {
    id: 's01_shelter_room',
    text: '你们把房门关紧，努力把走廊里的浓雾隔在外面。\n\n屋里暂时安静下来，仍能断断续续闻到焦糊味。\n\n无论是回到自己家还是借宿在邻居家，这一刻你都要想清楚：**全家人接下来先集中在哪一个房间里等待救援。**\n\n客厅空间大，但窗子常朝天井或小区内侧；临街卧室一旦有窗朝向马路，更容易被车外发现；不要把希望寄托在无窗或小窗难呼救的卫生间。',
    choices: [
      {
        id: 's01_shelter_bedroom',
        text: '躲进卧室——有窗户朝马路，可以呼救',
        effects: [{ time: 10, location: '卧室' }],
        nextEventId: 's01_shelter_seal',
        tags: { correct: true },
        knowledgePoint: '避难房间必须能有对外联系——窗户朝向马路便于消防员发现和救援。',
      },
      {
        id: 's01_shelter_living',
        text: '躲在客厅——空间大',
        effects: [{ time: 10, location: '客厅' }],
        nextEventId: 's01_shelter_seal',
        tags: { good: true },
        knowledgePoint: '客厅虽有窗但通常朝小区内侧，不如临街卧室容易被消防员发现。',
      },
      {
        id: 's01_shelter_bathroom',
        text: '躲在卫生间——有水',
        effects: [{ time: 10, location: '卫生间' }],
        nextEventId: 's01_shelter_bathroom_death',
        tags: { wrong: true },
        knowledgePoint: '躲卫生间是火灾中最大的谣言之一！卫生间通常无窗或有小窗无法逃生，且门多为木质，防火性能差。',
      },
    ],
  },
  {
    id: 's01_shelter_seal',
    text: '你环顾四周，握紧家人的手。\n\n妻子抱着孩子；你能听到楼道里闷闷的骚动，焦糊味从门缝里一丝丝渗进来。\n\n时间紧迫，你必须马上决定下一步固守措施。',
    choices: [
      {
        id: 's01_shelter_seal_door',
        text: '关门，用湿毛巾堵门缝，报警',
        effects: [{ time: 30 }],
        nextEventId: 's01_shelter_call',
        tags: { correct: true },
        knowledgePoint: '关门 + 堵门缝 + 报警是"原地避难"的标准操作。门缝是浓烟入侵主要路径。',
      },
      {
        id: 's01_shelter_seal_noalarm',
        text: '关门堵缝，但觉得没必要报警',
        effects: [{ time: 20 }],
        nextEventId: 's01_shelter_wait',
        tags: { wrong: true },
        knowledgePoint: '"发现即报警"——一发现火灾就应拨打 119，早 1 分钟报警，消防员就早 1 分钟到达。',
      },
      {
        id: 's01_shelter_seal_nothing',
        text: '关门躺下休息',
        effects: [{ time: 5 }],
        nextEventId: 's01_shelter_smoke_in',
        tags: { wrong: true },
        knowledgePoint: '关门不堵塞门缝，15 分钟内浓烟就会渗满整个房间。被动等待等于等死。',
      },
    ],
  },
  {
    id: 's01_shelter_call',
    text: '你锁好门，用浴室里的毛巾浸湿后堵住门缝。\n\n孩子还在哭，但你强迫自己拿起手机。\n\n屏幕上显示信号满格。',
    choices: [
      {
        id: 's01_shelter_call_119',
        text: '拨打 119——清晰告知地址、起火位置、被困人数',
        effects: [{ time: 20, setFlags: ['called_119'] }],
        nextEventId: 's01_shelter_wait',
        tags: { good: true },
        knowledgePoint: '119 报警标准五要素：①详细地址 ②起火楼层/房间 ③起火物 ④被困人数 ⑤联系方式。',
      },
      {
        id: 's01_shelter_call_calm',
        text: '拨打 119——认真听清楚接警员是如何询问的并冷静作答',
        effects: [{ time: 15 }],
        nextEventId: 's01_shelter_wait',
        tags: { correct: true },
        knowledgePoint: '接警员会逐一询问你所需知道的信息，你只要冷静回答。',
      },
      {
        id: 's01_shelter_call_vague',
        text: '拨打 119——"喂！救命！着火了！"',
        effects: [{ time: 30 }],
        nextEventId: 's01_shelter_wait',
        tags: { wrong: true },
        knowledgePoint: '报警时"地址+楼层+起火物+被困人数"缺一不可。接线员需要这些信息调度最近的消防站。',
      },
    ],
  },
  {
    id: 's01_shelter_wait',
    text: '你做好了所有能做的准备。\n\n门缝被堵住，烟雾暂时没有渗入。\n\n你走到窗边，推开窗户——\n\n冷空气涌入。远处传来消防车的鸣笛声——也许是邻居已经报了警。\n\n你打开手机闪光灯，对着窗外挥舞。\n\n孩子紧紧抱着你的腿。',
    choices: [
      {
        id: 's01_shelter_wait_signal',
        text: '用鲜艳衣物在窗口挥舞呼救',
        effects: [{ time: 10 }],
        nextEventId: 's01_shelter_rescue',
        tags: { correct: true },
        knowledgePoint: '消防员搜救按楼层逐户排查。主动呼救可大幅缩短被发现的时间。',
      },
      {
        id: 's01_shelter_wait_shout',
        text: '大声呼救',
        effects: [{ time: 5 }],
        nextEventId: 's01_shelter_rescue',
        tags: { good: true },
        knowledgePoint: '喊话能引起注意，但传播距离不如视觉信号——消防车鸣笛和现场嘈杂会盖过人声。挥舞鲜艳衣物或手机闪光灯更醒目；喊话最好作为辅助手段，并注意控制频率以保留体力。',
      },
      {
        id: 's01_shelter_wait_jump',
        text: '太恐怖了，跳下去算了',
        effects: [{ time: 10 }],
        nextEventId: 's01_jump_death',
        tags: { wrong: true },
        knowledgePoint: '7 楼跳楼死亡率 > 95%。只要还能呼吸，就还有希望——等待消防员救援。',
      },
    ],
  },
  {
    id: 's01_shelter_other',
    text: '你敲开了 5 楼住户的门。\n\n一位老人开了门，看到你们一家三口，立刻让你们进屋。\n\n"快进来！我已经报警了！"老人说。\n\n他的家里还没有进烟。你们暂时安全了。',
    choices: [
      {
        id: 's01_shelter_other_close',
        text: '与户主一起关好门窗，再选定全家暂避的房间',
        effects: [{ time: 10 }],
        nextEventId: 's01_shelter_room',
        tags: { correct: true },
        knowledgePoint:
          '在邻居家避难也要先封堵外门、减少进烟；之后仍要选具备对外呼救条件的房间——与在家中「选避难房间」同一条决策链，不要一进门就蹲在走廊或过厅。',
      },
      {
        id: 's01_shelter_other_leave',
        text: '歇口气，还是想自己再冲一次',
        effects: [{ stats: { stamina: -20, smokeInhalation: 30, panic: 15 }, time: 30 }],
        nextEventId: 's01_smoke_collapse',
        tags: { wrong: true },
        knowledgePoint: '一旦找到安全避难所，绝对不要再进入火场。火势 / 浓烟 / 路况都在变，重返火场=送死。等待专业救援是唯一选择。',
      },
    ],
  },
  {
    id: 's01_shelter_bathroom_death',
    text: '你带着家人躲进卫生间，关上了门。\n\n卫生间里没有窗户。\n\n你坐在马桶盖上，听着外面噼啪作响。\n\n烟雾开始从门缝渗入……\n\n15 分钟过去了。\n\n你听到消防车的鸣笛，但它们似乎开走了。\n\n浓烟越来越重……你感到窒息……\n\n没有人知道你们在这里。',
    choices: [
      {
        id: 's01_bathroom_end',
        text: '……',
        effects: [{ stats: { smokeInhalation: 60, awareness: -40 } }],
        nextEventId: 's01_death_smoke',
      },
    ],
  },
  {
    id: 's01_shelter_smoke_in',
    text: '你躺了下来，想休息一下。\n\n烟雾渐渐透过门缝渗入。\n\n等你觉得呼吸困难时，房间里的烟雾已经很浓了。\n\n你挣扎着想起身，但腿已经发软……\n\n孩子在哭。妻子在咳嗽。\n\n你想动，但身体不听使唤了……',
    choices: [
      {
        id: 's01_smoke_in_end',
        text: '……',
        effects: [{ stats: { smokeInhalation: 50, awareness: -30 } }],
        nextEventId: 's01_death_smoke',
      },
    ],
  },
  {
    id: 's01_shelter_rescue',
    text: '窗外传来消防车的警笛声——越来越近！\n\n"在这里！我们在这里！"你挥舞着衣服大喊。\n\n你听到楼道里有沉重的脚步声和电台呼叫声。\n\n有人在大声问："有人吗？消防队搜救！"',
    choices: [
      {
        id: 's01_shelter_rescue_here',
        text: '"在这里！7 楼，三个人！"——大声回应',
        effects: [{ time: 5 }],
        condition: { noFlags: ['helped_grandma_shelter'] },
        nextEventId: 's01_ending_rescued',
        tags: { correct: true },
        knowledgePoint: '消防员到场后积极配合，听从指挥。不要自行行动以免干扰搜救。',
      },
      {
        id: 's01_shelter_rescue_here_grandma',
        text: '"在这里！7 楼，还有王奶奶！"——大声回应',
        effects: [{ time: 5 }],
        condition: { flags: ['helped_grandma_shelter'] },
        nextEventId: 's01_ending_rescued_with_grandma',
        tags: { correct: true },
        knowledgePoint: '消防员到场后积极配合，听从指挥。告知所有被困人员信息，帮助消防员快速救援。',
      },
      {
        id: 's01_shelter_rescue_go',
        text: '听到消防员来了，自己开门冲出去',
        effects: [{ time: 10 }],
        nextEventId: 's01_ending_rescued_conflict',
        tags: { wrong: true },
        knowledgePoint: '消防员已在搜救时，应原地等待。自行冲出可能和消防员撞上，或在楼道中吸入浓烟。',
      },
    ],
  },

  // ============================================================
  // 结局节点
  // ============================================================
  {
    id: 's01_ending_rescued',
    text: '消防员很快找到了你们。\n\n"戴上这个！"消防员给你和孩子戴上了空气呼吸面罩。\n\n你们被搀扶着走出楼梯间。楼道里的火势已经被控制住了。\n\n走出楼门的那一刻，冷空气扑面而来。\n\n你回头看着楼里还在冒烟的窗户，腿一软，坐倒在地。',
    choices: [
      {
        id: 's01_ending_rescued_tell',
        text: '"7 楼王奶奶还在家里！"——你向消防员喊道',
        effects: [{ time: 0, karma: 50 }],
        condition: { noFlags: ['selfish_run'] },
        nextEventId: 's01_ending_safe_good',
        tags: { correct: true },
        knowledgePoint: '获救后应立即告知消防员其他被困人员信息，这是帮助他人的最后机会。',
      },
      {
        id: 's01_ending_rescued_silent',
        text: '你隐约觉得你似乎忘记了什么',
        effects: [{ time: 0, karma: 10 }],
        condition: { noFlags: ['selfish_run'] },
        nextEventId: 's01_ending_safe_bad',
        tags: { wrong: true },
        knowledgePoint: '逃生后应主动报告所有可能的被困人员，遗漏信息可能导致他人失去获救机会。',
      },
      {
        id: 's01_ending_rescued_selfish',
        text: '你在紧张之余似乎想起了什么',
        effects: [{ time: 0, karma: -30 }],
        condition: { flags: ['selfish_run'] },
        nextEventId: 's01_ending_safe_bad',
        tags: { wrong: true },
        knowledgePoint: '你只顾着自己逃跑，根本不知道王奶奶的情况。王奶奶最终被消防员发现，但因为延误了最佳救援时间，伤势严重……',
      },
    ],
    isEnding: false,
  },
  {
    id: 's01_ending_rescued_with_grandma',
    text: '消防员很快找到了你们和王奶奶。\n\n"戴上这个！"消防员给你和孩子戴上了空气呼吸面罩。\n\n另一位消防员搀扶着王奶奶走了出来。王奶奶虽然气喘吁吁，但还能走动。\n\n"谢谢你们……"王奶奶握着你的手，眼眶湿润。\n\n你们一起被搀扶着走出楼梯间。楼道里的火势已经被控制住了。\n\n走出楼门的那一刻，冷空气扑面而来。\n\n你回头看着 7 楼还在冒烟的窗户，腿一软，坐倒在地。\n\n——因为你选择留下陪伴，王奶奶得救了。',
    choices: [
      {
        id: 's01_ending_rescued_with_grandma_cont',
        text: '继续',
        effects: [{ time: 0, karma: 100 }],
        nextEventId: 's01_ending_safe_good',
        tags: { correct: true },
      },
    ],
    isEnding: false,
  },
  {
    id: 's01_ending_rescued_conflict',
    text: '你冲出房间，正好在楼道里撞上了消防员。\n\n"你怎么跑出来了！快回去！"消防员吼道。\n\n浓烟呛得你睁不开眼。消防员只好把呼吸器让给你，自己暴露在烟雾中。\n\n你在浓烟中吸入了大量有毒气体，意识开始模糊……最终昏了过去。\n\n当你醒来时，已经在楼下的救护车上。你没能告诉任何人王奶奶还在 7 楼……\n\n——因为你的冲动，消防员多冒了风险；因为你昏迷，王奶奶失去了最佳救援时机。',
    choices: [
      {
        id: 's01_ending_conflict_cont',
        text: '继续',
        effects: [{ time: 0, karma: -50 }],
        nextEventId: 's01_ending_safe_bad',
      },
    ],
  },
  {
    id: 's01_ending_safe_good',
    text: '你安全了。\n\n**——生存是你的胜利。但这不是结束。**\n\n回顾今晚的一切——有哪些选择你做得对？有哪些你可以做得更好？',
    choices: [
      {
        id: 's01_ending_replay',
        text: '查看复盘',
        effects: [{ time: 0 }],
        nextEventId: '##REPLAY##',
        tags: { correct: true },
      },
    ],
  },
  {
    id: 's01_ending_safe_bad',
    text: '你安全了。\n\n但你的几个错误决策让逃生过程更加危险。\n\n**火灾安全知识，可能决定你和你家人的生死。**',
    choices: [
      {
        id: 's01_ending_replay_bad',
        text: '查看复盘',
        effects: [{ time: 0 }],
        nextEventId: '##REPLAY##',
      },
    ],
  },

  // ============================================================
  // 死亡结局
  // ============================================================
  {
    id: 's01_death_smoke',
    text: '**浓烟夺走了你的意识。**\n\n你倒下了。\n\n大火被扑灭后，消防员在建筑内找到了你。\n\n一切都太晚了。\n\n——如果当初做了不同的选择……',
    choices: [
      {
        id: 's01_death_replay',
        text: '查看复盘，了解你的致命错误',
        effects: [{ time: 0 }],
        nextEventId: '##REPLAY##',
      },
    ],
  },
  {
    id: 's01_death_injury',
    text: '**重伤导致你没能站起来。**\n\n人群散去后，你躺在楼梯间的地上。\n\n你能感觉到消防员找到了你，被抬上担架……\n\n但一切都太模糊了。\n\n——楼梯间不是竞技场，有序才能让所有人安全。',
    choices: [
      {
        id: 's01_injury_replay',
        text: '查看复盘',
        effects: [{ time: 0 }],
        nextEventId: '##REPLAY##',
      },
    ],
  },
  {
    id: 's01_jump_death',
    text: '你爬上了窗台。\n\n冷风猛烈地吹着你的脸。\n\n楼下传来消防员的喊声："不要跳！不要跳！我们马上到了！"\n\n但恐惧已经吞噬了你。\n\n你跳了下去。\n\n——4 楼以上跳楼死亡率 > 90%。消防员就在楼下，你却选择了放弃。',
    choices: [
      {
        id: 's01_jump_replay',
        text: '查看复盘',
        effects: [{ time: 0 }],
        nextEventId: '##REPLAY##',
      },
    ],
  },
  {
    id: 's01_elevator_death',
    text: '电梯门在你身后缓缓关闭。\n\n你按下了"1"键。电梯开始下行。\n\n到 4 楼时，电梯突然一震——停了。\n\n灯灭了。\n\n浓烟从电梯门的缝隙中涌入。\n\n你疯狂地按开门键——没有反应。\n\n火警联动切断了电梯电源。你被困在电梯里。\n\n浓烟越来越重……\n\n——火灾中永远、永远不要坐电梯。电梯井就是一根巨型烟囱。',
    choices: [
      {
        id: 's01_elevator_end',
        text: '……',
        effects: [{ time: 0 }],
        nextEventId: 's01_death_smoke',
      },
    ],
    isEnding: false,
  },
];

/**
 * 获取 S01 的初始事件 ID
 */
export function getS01StartEventId(): string {
  return 's01_start';
}

/**
 * 根据 ID 获取事件
 */
export function getEventById(eventId: string): EventNode | undefined {
  return S01_EVENTS.find(e => e.id === eventId);
}
