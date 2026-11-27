// 主武器规格。四把枪各有自己的数值（射速、弹匣、伤害、散布、后坐、射程、射击方式、弹丸数），
// 外观则在 src/weapons/guns/<id>.js 里各自独立建模、各自绑定锚点（方案 B）：
//   kr7 原版卡宾枪、vx9 短冲锋枪、m8 精确射手步枪、b12 泵动霰弹枪。
// look.paint 是本枪专属涂装（null = 沿用原来的枪械材质）；几何不再由这里的字段参数化。
// 深色金属、亮钢、铜件、识别色和机匣铭牌在 guns/skin.js，按枪分层上色。
// KR-7 保持原样，不买枪时手感和外观都不变。
export const GUNS = [
  {
    id: 'kr7', name: 'KR-7', type: '突击步枪', price: 120,
    desc: '均衡的全自动卡宾枪，中距离最稳，躯干 3 发倒。',
    rpm: 720, mag: 30, reserve: 150, damage: 26, damageSoldier: 36, range: 320,
    auto: true, pellets: 1, hip: 0.0085, ads: 0.0009, bloomHip: 0.02, bloomAds: 0.004,
    bloomGain: 0.16, recoil: 1, pitch: 1, tracerEnd: 120,
    look: { paint: null },
  },
  {
    id: 'vx9', name: 'VX-9', type: '冲锋枪', price: 320,
    desc: '射速快、后坐小、弹匣大，代价是单发伤害低、散布偏大。',
    rpm: 1000, mag: 40, reserve: 220, damage: 18, damageSoldier: 25, range: 180,
    auto: true, pellets: 1, hip: 0.013, ads: 0.0028, bloomHip: 0.024, bloomAds: 0.006,
    bloomGain: 0.12, recoil: 0.62, pitch: 1.14, tracerEnd: 90,
    look: { paint: { metal: 0xb9a47c, polymer: 0x9a825e, steel: 0xc2c1b6, rubber: 0x27231d } },
  },
  {
    id: 'm8', name: 'M8', type: '精确射手步枪', price: 480,
    desc: '单发高伤、开镜极准，躯干 2 发倒、爆头 1 发；射速慢、后坐大。',
    rpm: 95, mag: 12, reserve: 60, damage: 78, damageSoldier: 95, range: 500,
    auto: false, pellets: 1, hip: 0.006, ads: 0.0002, bloomHip: 0.01, bloomAds: 0.001,
    bloomGain: 0.28, recoil: 1.7, pitch: 0.78, tracerEnd: 200,
    look: { paint: { metal: 0x70795d, polymer: 0x4c5441, steel: 0xa9ac9d, rubber: 0x22261d } },
  },
  {
    id: 'b12', name: 'B-12', type: '霰弹枪', price: 420,
    desc: '一次打出 8 颗弹丸，贴脸一发带走；超过十几米就基本打不中。',
    rpm: 85, mag: 8, reserve: 48, damage: 110, damageSoldier: 150, range: 45,
    auto: false, pellets: 8, hip: 0.055, ads: 0.022, bloomHip: 0.03, bloomAds: 0.012,
    bloomGain: 0.3, recoil: 1.9, pitch: 0.68, tracerEnd: 30,
    look: { paint: { metal: 0x7a5232, polymer: 0x9a6537, steel: 0xa2a8aa, rubber: 0x2b1c12 } },
  },
];

export const GUN_BY_ID = Object.fromEntries(GUNS.map((g) => [g.id, g]));
export const DEFAULT_GUN = GUNS[0];
