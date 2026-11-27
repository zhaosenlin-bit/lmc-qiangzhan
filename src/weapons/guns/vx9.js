// VX-9：短冲锋枪，四套独立模型里的第二套。
// 和 KR-7 没有任何共用几何：一体方机匣 + 整体消音器 + 折叠短托 + 方窗全息镜 + 长直弹匣。
// 自己的 muzzle / eject / sight / laser / 左右手 / 弹匣锚点，切枪时由 Rifle 整组重绑。
// 配色：沙色机匣/护木、深色阳极氧化上盖与消音器、亮钢散热环、铜色小件、青色识别条、机匣铭牌。
import { box, rbox, cyl, lathe, cylBetween, xf } from '../../gfx/geo.js';
import { crisp, FWD, rail, RAIL_Y, screw } from '../rifle_kit.js';
import { gunMaterials, gunFrame, aimTail, makeSight } from './kit.js';
import { markLabel } from './skin.js';

const MUZZLE = -0.455;
const HOLO_Y = 0.058, HOLO_Z = -0.148;
const P = {
  mag: [0, -0.014, -0.1], handle: [0, 0.0182, 0], bolt: [0, 0, -0.15],
  trigger: [0, -0.0345, -0.042], selector: [0, -0.03, -0.026],
};

function body(k) {
  // 一体式方机匣：沙色主体 + 深色上盖，导轨齿仍是沙色，顶面一下就分出层次
  k.metal(rbox(0.035, 0.044, 0.19, 0.004, 2), xf(0, 0.002, -0.085));
  k.dark(rbox(0.022, 0.008, 0.19, 0.001, 1), xf(0, 0.028, -0.085));
  rail(k, -0.006, 18);
  // 上下机匣合缝、侧面散热槽、固定螺钉
  k.black(rbox(0.0355, 0.0014, 0.186, 0.0004, 1), xf(0, -0.019, -0.085));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) k.black(rbox(0.0012, 0.0055, 0.026, 0.0005, 1), xf(s * 0.0177, 0.005, -0.03 - i * 0.036));
    for (const z of [-0.035, -0.145]) screw(k, s * 0.0176, -0.012, z, s * 0.0188, -0.012, z, 0.0018);
  }
  // +X 是抛壳口，-X 是检修盖板；第一人称看得到的是 -X 侧，两侧都压亮钢边、都贴铭牌
  k.black(rbox(0.0016, 0.013, 0.062, 0.0006, 1), xf(0.0178, 0.001, -0.09));
  k.dark(rbox(0.0016, 0.016, 0.075, 0.0006, 1), xf(-0.0178, 0.001, -0.088));
  for (const s of [-1, 1]) {
    for (const y of [0.0088, -0.0068]) k.bright(rbox(0.0009, 0.0016, 0.066, 0.0003, 1), xf(s * 0.0187, y, -0.09));
    for (const z of [-0.058, -0.122]) k.dark(rbox(0.0022, 0.016, 0.0035, 0.0006, 1), xf(s * 0.0185, 0.001, z));
    // 型号铭牌、贯穿机匣的青色识别长纹、顶沿亮钢线 + 三条短识别纹
    markLabel(k, s * 0.0181, 0.016, -0.028, 0.062, 0.016);
    k.accent(rbox(0.0013, 0.0026, 0.15, 0.0004, 1), xf(s * 0.0179, -0.014, -0.088));
    k.bright(rbox(0.0012, 0.0014, 0.185, 0.0003, 1), xf(s * 0.0179, 0.0245, -0.085));
    for (let i = 0; i < 3; i++) k.accent(rbox(0.0012, 0.011, 0.0035, 0.0004, 1), xf(s * 0.0181, -0.009, -0.163 + i * 0.009));
    k.trim(cylBetween(s * 0.0168, -0.03, -0.026, s * 0.0195, -0.03, -0.026, 0.0022, 10));
    k.trim(cylBetween(s * 0.0168, -0.046, -0.072, s * 0.0188, -0.046, -0.072, 0.0018, 10));
  }
  // 聚合物下机匣、弹匣井、前倾握把、扳机护圈；弹匣井口加一圈深色唇边
  k.poly(rbox(0.033, 0.032, 0.15, 0.004, 2), xf(0, -0.035, -0.062));
  k.poly(rbox(0.031, 0.034, 0.058, 0.003, 2), xf(0, -0.046, -0.1));
  k.dark(rbox(0.032, 0.003, 0.058, 0.0008, 1), xf(0, -0.063, -0.1));
  k.poly(rbox(0.027, 0.088, 0.034, 0.006, 2), xf(0, -0.091, 0.028, 0.2, 0, 0));
  k.poly(rbox(0.026, 0.003, 0.05, 0.001, 1), xf(0, -0.073, -0.035));
  for (const z of [-0.058, -0.012]) k.poly(rbox(0.024, 0.02, 0.004, 0.001, 1), xf(0, -0.063, z));
  // 枪管 + 整体消音器：深色外筒，六道亮钢散热环，前端铜色口环
  k.steel(cylBetween(0, 0, -0.175, 0, 0, -0.45, 0.0075, 20));
  k.dark(crisp(lathe([[0.008, 0.175], [0.021, 0.175], [0.022, 0.182], [0.022, 0.438],
    [0.019, 0.446], [0.0055, 0.446], [0.0055, 0.44]], 24)), FWD);
  for (let i = 0; i < 6; i++) {
    const z = -0.22 - i * 0.034;
    k.bright(cylBetween(0, 0, z, 0, 0, z - 0.002, 0.0226, 24));
  }
  k.dark(cylBetween(0, 0, -0.442, 0, 0, MUZZLE, 0.0052, 16));
  k.trim(cyl(0.0195, 0.0195, 0.003, 24, true), xf(0, 0, -0.444, Math.PI / 2, 0, 0));
  // 包在消音器后段的短护木：沙色本体、深色上下沿、橡胶防滑槽、青色前端框
  k.poly(rbox(0.043, 0.04, 0.14, 0.006, 2), xf(0, -0.004, -0.245));
  for (const y of [0.0155, -0.0235]) k.dark(rbox(0.044, 0.0026, 0.14, 0.0008, 1), xf(0, y, -0.245));
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) k.rubber(rbox(0.0012, 0.012, 0.004, 0.0004, 1), xf(s * 0.0216, -0.004, -0.2 - i * 0.022));
    k.accent(rbox(0.0022, 0.038, 0.003, 0.0005, 1), xf(s * 0.0214, -0.004, -0.312));
  }
  for (const y of [0.0155, -0.0235]) k.accent(rbox(0.044, 0.0022, 0.003, 0.0005, 1), xf(0, y, -0.312));
  // 短垂直前握把，左手落在这里
  k.poly(rbox(0.023, 0.058, 0.03, 0.005, 2), xf(0, -0.055, -0.29));
  for (let i = 0; i < 5; i++) k.rubber(rbox(0.024, 0.003, 0.003, 0.0005, 1), xf(0, -0.038 - i * 0.009, -0.305));
  k.dark(rbox(0.021, 0.004, 0.028, 0.001, 1), xf(0, -0.0845, -0.29));
  // 方窗全息镜：深色外框、亮钢镜片压圈、铜色调节旋钮、青色底座识别线
  k.dark(rbox(0.028, 0.006, 0.052, 0.001, 1), xf(0, RAIL_Y + 0.003, HOLO_Z + 0.008));
  for (const s of [-1, 1]) k.dark(rbox(0.006, 0.038, 0.05, 0.002, 2), xf(s * 0.017, HOLO_Y, HOLO_Z));
  k.dark(rbox(0.04, 0.005, 0.05, 0.001, 1), xf(0, HOLO_Y + 0.0215, HOLO_Z));
  k.dark(rbox(0.04, 0.005, 0.05, 0.001, 1), xf(0, HOLO_Y - 0.0215, HOLO_Z));
  k.lens(box(0.03, 0.03, 0.001), xf(0, HOLO_Y, HOLO_Z + 0.002));
  k.ledR(box(0.0016, 0.001, 0.0004), xf(0, HOLO_Y - 0.016, HOLO_Z + 0.018));
  for (const s of [-1, 1]) k.trim(cylBetween(s * 0.0196, HOLO_Y - 0.012, HOLO_Z + 0.024, s * 0.0218, HOLO_Y - 0.012, HOLO_Z + 0.024, 0.003, 12));
  k.trim(cylBetween(0, HOLO_Y + 0.024, HOLO_Z, 0, HOLO_Y + 0.029, HOLO_Z, 0.0035, 12));
  k.accent(rbox(0.026, 0.0016, 0.05, 0.0004, 1), xf(0, HOLO_Y - 0.0238, HOLO_Z));
  for (const s of [-1, 1]) markLabel(k, s * 0.0202, HOLO_Y + 0.002, HOLO_Z, 0.044, 0.015);
  // 镭射盒在 +X（锚点所在侧），-X 给一个带青色饰条的对称附件盒，可见侧才不空
  k.dark(rbox(0.014, 0.012, 0.042, 0.002, 2), xf(0.026, -0.006, -0.265));
  k.bright(cyl(0.0044, 0.0044, 0.0012, 16, true), xf(0.026, -0.006, -0.2875, Math.PI / 2, 0, 0));
  k.lens(cyl(0.004, 0.004, 0.001, 16), xf(0.026, -0.006, -0.287, Math.PI / 2, 0, 0));
  k.dark(rbox(0.014, 0.012, 0.042, 0.002, 2), xf(-0.026, -0.006, -0.265));
  for (const y of [-0.011, -0.001]) k.accent(rbox(0.015, 0.0012, 0.036, 0.0004, 1), xf(-0.026, y, -0.265));
  k.bright(cyl(0.0044, 0.0044, 0.0012, 16, true), xf(-0.026, -0.006, -0.2875, Math.PI / 2, 0, 0));
}

function stock(k) {
  k.dark(cylBetween(0, 0, 0.015, 0, 0, 0.105, 0.012, 20));
  for (const s of [-1, 1]) k.steel(cylBetween(s * 0.012, 0.006, 0.02, s * 0.012, -0.012, 0.12, 0.0026, 10));
  k.poly(rbox(0.036, 0.072, 0.012, 0.004, 2), xf(0, -0.036, 0.126));
  k.rubber(rbox(0.038, 0.074, 0.006, 0.002, 2), xf(0, -0.036, 0.134));
  for (const y of [-0.012, -0.058]) k.trim(cylBetween(0.0185, y, 0.126, 0.0198, y, 0.126, 0.0022, 10));
}

export function buildVx9(gear, mats) {
  const { gear: g, extras } = gunMaterials('vx9', gear, mats);
  const f = gunFrame('vx9', g, extras);
  f.group('body', body);
  const rear = f.group('stock', stock);

  // 活动件用自己的局部几何（原点即 P 中给出的位置），不再借用 KR-7 的机匣零件
  f.part('mag', P.mag, (k) => {
    k.poly(rbox(0.026, 0.2, 0.032, 0.004, 2), xf(0, -0.1, 0));
    for (const s of [-1, 1]) k.poly(rbox(0.002, 0.17, 0.034, 0.0008, 1), xf(s * 0.0128, -0.1, 0));
    k.dark(rbox(0.029, 0.006, 0.036, 0.0015, 1), xf(0, -0.203, 0));
    k.dark(rbox(0.018, 0.003, 0.028, 0.0008, 1), xf(0, -0.0015, 0));
    k.brass(cyl(0.0028, 0.0028, 0.05, 14), xf(0, 0.026, 0.011, -Math.PI / 2, 0, 0));
    // 侧面青色识别条 + 一排余弹观察孔
    for (const s of [-1, 1]) {
      k.accent(rbox(0.0012, 0.13, 0.003, 0.0004, 1), xf(s * 0.0139, -0.105, 0.012));
      for (let i = 0; i < 5; i++) k.bright(cyl(0.0016, 0.0016, 0.0008, 8), xf(s * 0.014, -0.05 - i * 0.026, -0.008, 0, 0, Math.PI / 2));
    }
  });
  f.part('chargingHandle', P.handle, (k) => {
    k.dark(rbox(0.024, 0.006, 0.012, 0.0015, 1), xf(0.014, 0, 0));
    k.bright(cylBetween(0.014, 0, 0, 0.027, 0, 0, 0.0025, 10));
    k.trim(rbox(0.004, 0.009, 0.012, 0.001, 1), xf(0.028, -0.002, 0));
  });
  f.part('bolt', P.bolt, (k) => {
    k.steel(cylBetween(0, 0, 0, 0, 0, -0.13, 0.0095, 20));
    k.steel(cylBetween(0, 0, -0.13, 0, 0, -0.142, 0.006, 16));
  });
  f.part('trigger', P.trigger, (k) => k.steel(rbox(0.004, 0.018, 0.006, 0.001, 1), xf(0, -0.008, 0)));
  f.part('selector', P.selector, (k) => {
    k.dark(cylBetween(-0.017, 0, 0, 0.017, 0, 0, 0.004, 12));
    k.trim(rbox(0.003, 0.005, 0.014, 0.001, 1), xf(0.019, 0, -0.006));
  });

  f.anchor('muzzle', [0, 0, MUZZLE]);
  f.anchor('eject', [0.019, 0.001, -0.09]);
  f.anchor('sight', [0, HOLO_Y, HOLO_Z + 0.002]);
  f.anchor('laser', [0.026, -0.006, -0.287]);
  f.anchor('gripR', [0, -0.047, 0.028]);
  f.anchor('gripL', [0, -0.062, -0.29]);
  f.anchor('magHold', [0, -0.1, -0.017], f.parts.mag, [0, 0, 0]);
  f.anchor('boltCatch', [-0.018, -0.012, -0.066], f.root, [0, -Math.PI / 2, -0.35]);

  return {
    id: 'vx9', root: f.root, parts: f.parts, anchors: f.anchors,
    sight: makeSight([0, HOLO_Y, HOLO_Z + 0.002],
      { w: 0.0148, up: 0.017, down: 0.017, r: 0.0028, postX: 0.017, postY: -0.02 }, 0.135),
    magMaterials: [g.polymer, g.black, extras.dark.mat],
    tune: { gripR: [-0.26, 0, 0], gripL: [0, -0.5, 0] },
    setAim: aimTail(rear, 0.07),
  };
}
