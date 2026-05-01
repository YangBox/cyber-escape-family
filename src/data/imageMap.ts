/**
 * 场景 ID → 图片路径映射
 * key: 事件节点 ID 或 场景序号
 * value: 图片相对于 public 目录的路径
 */
export const EVENT_IMAGE_MAP: Record<string, string> = {
  // 标题画面
  splash: '/pic/SPLASH-01.webp',

  // S01 配置阶段
  's01_start': '/pic/SPLASH-01.webp',

  // 警报
  's01_alarm': '/pic/S01-ALARM-01.webp',
  's01_first_reaction': '/pic/S01-ALARM-01.webp',

  // 开门与判断
  's01_judge_door': '/pic/S01-DOOR-01.webp',
  's01_door_hot': '/pic/S01-DOOR-02.webp',
  's01_door_hot_direct': '/pic/S01-DOOR-02.webp',

  // 准备撤离
  's01_evac_prep': '/pic/S01-ALARM-01.webp',
  's01_assign_mask': '/pic/S01-ALARM-01.webp',
  's01_evac_family': '/pic/S01-ALARM-01.webp',

  // 走廊抉择
  's01_hallway_judge': '/pic/S01-HALLWAY-01.webp',
  's01_hallway_ignore': '/pic/S01-HALLWAY-01.webp',
  's01_stairs_vs_elevator': '/pic/S01-HALLWAY-01.webp',

  // 邻居
  's01_hallway_neighbor': '/pic/S01-HALLWAY-02.webp',
  's01_hallway_help_neighbor': '/pic/S01-HALLWAY-02.webp',

  // 救助王奶奶
  's01_help_grandma': '/pic/S01-HELP-GRANDMA-01.webp',
  's01_death_grandma': '/pic/S01-DEATH-GRANDMA-01.webp',

  // 楼梯间
  's01_stairs_down': '/pic/S01-STAIRS-01.webp',
  's01_stairs_safe_pass': '/pic/S01-STAIRS-02.webp',
  's01_ground_floor': '/pic/S01-STAIRS-01.webp',
  's01_stairs_5f': '/pic/S01-STAIRS-02.webp',
  's01_stairs_3f_smoke': '/pic/S01-STAIRS-02.webp',
  's01_smoke_collapse': '/pic/S01-STAIRS-02.webp',
  's01_stairs_crowd': '/pic/S01-STAIRS-01.webp',
  's01_stairs_crowd_fall': '/pic/S01-STAIRS-01.webp',

  // 电梯死亡
  's01_elevator_take': '/pic/S01-ELEVATOR-01.webp',
  's01_elevator_death': '/pic/S01-ELEVATOR-01.webp',

  // 避难
  's01_shelter_room': '/pic/S01-SHELTER-01.webp',
  's01_shelter_seal': '/pic/S01-SHELTER-01.webp',
  's01_shelter_call': '/pic/S01-SHELTER-01.webp',
  's01_shelter_wait': '/pic/S01-SHELTER-03.webp',
  's01_shelter_other': '/pic/S01-SHELTER-01.webp',
  's01_shelter_bathroom_death': '/pic/S01-SHELTER-02.webp',
  's01_shelter_smoke_in': '/pic/S01-SHELTER-01.webp',
  's01_shelter_rescue': '/pic/S01-SHELTER-03.webp',

  // 结局
  's01_ending_rescued': '/pic/ENDING-PERFECT-01.webp',
  's01_ending_rescued_with_grandma': '/pic/S01-ENDING-GRANDMA-01.webp',
  's01_ending_rescued_conflict': '/pic/ENDING-PERFECT-01.webp',
  's01_ending_safe_good': '/pic/ENDING-PERFECT-01.webp',
  's01_ending_safe_bad': '/pic/ENDING-PERFECT-01.webp',

  // 死亡结局
  's01_death_smoke': '/pic/ENDING-DEATH-01.webp',
  's01_death_injury': '/pic/ENDING-DEATH-01.webp',
  's01_jump_death': '/pic/ENDING-DEATH-02.webp',
  's01_death_heat': '/pic/ENDING-DEATH-01.webp',
};

/**
 * 在非 public 资源路径下获取图片 URL
 * Vite 开发模式下，public 目录下文件通过 / 直接访问
 */
export function getImageUrl(imagePath: string): string {
  return imagePath;
}

/**
 * 根据事件 ID 获取对应图片 URL
 */
export function getImageForEvent(eventId: string): string | null {
  const path = EVENT_IMAGE_MAP[eventId];
  if (!path) return null;
  return path;
}
