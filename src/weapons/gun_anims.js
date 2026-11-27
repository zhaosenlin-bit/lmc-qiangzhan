// 四把枪各自的动作参数。基础动作表只有一份（rifle_reload.js 的换弹/弹匣/左手/手指，
// rifle_act_inspect.js 的检视），也就是 KR-7 原版；其它枪不复制四张表，而是把整条时间轴
// 按倍率采样、再缩放姿态幅度，改一处曲线四把枪一起受益。
//   reload   换弹总时长、拟音节点、整枪姿态、弹匣轨迹、左手落点、手指曲线共用的时间倍率
//   tilt     换弹时整枪侧倾/抬枪的幅度
//   adsIn/adsOut  开镜、收镜的跟随速度（越大越快）
//   draw     掏枪 / 收枪 / 取消收枪 / 喷气弹到位的节奏倍率
//   inspect  检视时长与摆枪幅度
//   bolt     枪机后坐行程 travel、回位速度 speed、放枪机时长 slam、拉机柄跟着走的倍数 handle
//   pump     非空时每发后护木前后泵一次（只有 B-12 有 parts.pump）
//   hip      叠在腰射姿态上的微调 [x,y,z,俯仰,偏航,滚转]，开镜时淡掉
// KR-7 全是默认值：不买枪时手感与原来逐帧一致。这里只管动作，不动 gun_specs.js 的数值规格。
const BASE = {
  reload: 1, tilt: 1, adsIn: 15, adsOut: 12, draw: 1,
  inspect: { t: 1, amp: 1 },
  bolt: { travel: 0.07, speed: 16, slam: 0.05, handle: 0 },
  pump: null,
  hip: null,
};

export const ANIM_BY_ID = {
  kr7: { ...BASE },
  // 冲锋枪：短枪身、小动作，换弹和开镜都利落，枪机轻快地一小跳
  vx9: {
    ...BASE,
    reload: 0.72, tilt: 0.78, adsIn: 22, adsOut: 18, draw: 0.8,
    inspect: { t: 0.78, amp: 0.85 },
    bolt: { travel: 0.046, speed: 26, slam: 0.035, handle: 0.25 },
    hip: [0.008, 0.004, 0.006, 0, 0, -0.02],
  },
  // 精确射手步枪：沉、慢，举镜慢，每发都拉一次机柄（行程长、回位慢）
  m8: {
    ...BASE,
    reload: 1.2, tilt: 0.86, adsIn: 9, adsOut: 8, draw: 1.24,
    inspect: { t: 1.28, amp: 0.8 },
    // 拉机柄原点在机匣后端面，后拉太多会插进枪托：0.6 倍约 5.4 厘米，够明显又不越界
    bolt: { travel: 0.09, speed: 9, slam: 0.1, handle: 0.6 },
    hip: [-0.006, -0.008, -0.012, 0.012, 0, 0.02],
  },
  // 泵动霰弹枪：换弹幅度最大，开火后护木前后泵一次上膛
  b12: {
    ...BASE,
    reload: 1.12, tilt: 1.18, adsIn: 12, adsOut: 10, draw: 1.12,
    inspect: { t: 1.15, amp: 1.12 },
    bolt: { travel: 0.055, speed: 11, slam: 0.075, handle: 0.4 },
    pump: { travel: 0.072, t: 0.46 },
    hip: [0.006, -0.006, 0.008, -0.012, 0, 0.03],
  },
};
