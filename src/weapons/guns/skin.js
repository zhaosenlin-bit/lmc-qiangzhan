// 每把枪的「皮肤」：主色之外的分层配色和机匣铭牌。
// 三把新枪如果整枪只用一种涂装色，细节会被糊成一整块色板；所以机匣/护木留主色，
// 枪管、导轨、镜体走深色阳极氧化金属，磨损边缘走亮钢，小件走铜，再加一条品牌识别色。
// 铭牌是每把枪单独画的一张透明贴图，贴在上机匣右侧（玩家看得到的一面）。
import { canvasTexture, xf } from '../../gfx/geo.js';
import { decalQuad } from '../rifle_kit.js';

export const LABEL_W = 768, LABEL_H = 256;
const FONT = '"Bahnschrift", "DIN Alternate", "Arial Narrow", "Segoe UI", sans-serif';

export const GUN_SKIN = {
  kr7: {
    dark: 0x30353a, bright: 0xa8adb0, trim: 0xb08a3a, accent: 0x4188c8,
    name: 'KR-7', cal: '5.56x45  NATO', sn: 'SN 0481', maker: 'DZ ARMORY',
  },
  vx9: {
    dark: 0x242a2e, bright: 0xb8c0bd, trim: 0xc58b3c, accent: 0x2fd0c4,
    name: 'VX-9', cal: '9x19  PARABELLUM', sn: 'SN VX-02418', maker: 'KESTREL / SMG',
  },
  m8: {
    dark: 0x222822, bright: 0xb0b6a8, trim: 0xb87333, accent: 0xf08a2c,
    name: 'M8', cal: '7.62x51  MATCH', sn: 'SN M8-00712', maker: 'DZ / PRECISION',
  },
  b12: {
    dark: 0x1d252b, bright: 0xa6afb2, trim: 0xc9a14a, accent: 0xc8483c,
    name: 'B-12', cal: '12 GA  76mm', sn: 'SN B12-1106', maker: 'DZ ARMORY / FIELD',
  },
};

// 深色半透明底 + 浅色字，贴在沙色、橄榄色、木色、蓝钢上都读得清
export function makeGunLabel(skin) {
  return canvasTexture(LABEL_W, LABEL_H, (ctx) => {
    const a = '#' + skin.accent.toString(16).padStart(6, '0');
    ctx.fillStyle = 'rgba(9, 13, 16, 0.78)';
    ctx.fillRect(10, 10, LABEL_W - 20, LABEL_H - 20);
    ctx.strokeStyle = 'rgba(235, 240, 242, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, LABEL_W - 20, LABEL_H - 20);
    ctx.fillStyle = a;
    ctx.fillRect(24, 26, 12, LABEL_H - 52);
    ctx.fillRect(48, 26, 4, LABEL_H - 52);

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f0f3f4';
    ctx.font = `700 108px ${FONT}`;
    ctx.fillText(skin.name, 74, 92);
    ctx.fillStyle = 'rgba(226, 234, 236, 0.86)';
    ctx.font = `600 38px ${FONT}`;
    ctx.fillText(skin.cal, 78, 166);
    ctx.fillStyle = a;
    ctx.font = `600 32px ${FONT}`;
    ctx.fillText(skin.maker, 78, 214);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(226, 234, 236, 0.78)';
    ctx.font = `600 34px ${FONT}`;
    ctx.fillText(skin.sn, LABEL_W - 40, 58);
    // 序列号下方的伪条码，纯装饰
    for (let i = 0; i < 26; i++) {
      const w = 3 + ((i * 7 + 3) % 3) * 3;
      ctx.fillStyle = i % 3 === 0 ? a : 'rgba(226, 234, 236, 0.8)';
      ctx.fillRect(LABEL_W - 46 - i * 15, 100, -w, 74);
    }
    ctx.fillStyle = 'rgba(226, 234, 236, 0.55)';
    ctx.font = `500 26px ${FONT}`;
    ctx.fillText('DZ  /  PROPERTY OF DOCK ZERO', LABEL_W - 40, 216);
  });
}

const quad = (w, h) => decalQuad(w, h, [0, 0, LABEL_W, LABEL_H], LABEL_W, LABEL_H);

// 贴在机匣侧面：x 的正负决定朝左还是朝右，两侧文字都从左往右读
export function markLabel(k, x, y, z, w = 0.082, h = 0.027) {
  const s = Math.sign(x) || 1;
  k.label(quad(w, h), xf(x + s * 0.00022, y, z, 0, (s * Math.PI) / 2, 0));
}
