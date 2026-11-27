// 补给站（F）：本局赚的「补给点」换枪、补给和强化。没有存档、没有真实货币，重开一局清零。
// 枪的规格和强化等级都存在 rifle 上（唯一状态源），这里只管钱、目录、价格和购买动作。
import { GUNS, GUN_BY_ID } from '../weapons/gun_specs.js';

export const START_CREDITS = 150;
export const MAX_MOD = 2;
// 击倒、爆头、肃清一个区域各给多少补给点
export const EARN = { soldier: 60, drone: 45, target: 20, headshot: 20, zone: 120, zonePerWave: 30 };

const SUPPLIES = [
  { id: 'ammo', name: '弹药箱', price: 60, desc: '弹匣和备弹一次补满' },
  { id: 'med', name: '医疗包', price: 90, desc: '回复 50 点生命' },
  { id: 'smoke', name: '烟雾弹补给', price: 70, desc: '立刻重置烟雾弹冷却' },
];
const UPGRADES = [
  { id: 'mag', name: '扩容弹匣', base: 180, step: 120, desc: '弹匣 +10 发、备弹 +30，最多 2 级' },
  { id: 'damage', name: '强化弹药', base: 220, step: 140, desc: '主武器伤害 +12%，最多 2 级' },
];
const ITEM_BY_ID = Object.fromEntries([...SUPPLIES, ...UPGRADES].map((i) => [i.id, i]));

export class Shop {
  constructor(game) {
    this.game = game;
    this.credits = START_CREDITS;
  }

  reset() { this.credits = START_CREDITS; }
  earn(n) { this.credits += Math.max(0, Math.round(n)); }
  get gunId() { return this.game.weapons.rifle.spec.id; }
  level(kind) { return this.game.weapons.rifle.mods[kind] ?? 0; }

  price(id) {
    const gun = GUN_BY_ID[id], item = ITEM_BY_ID[id];
    if (gun) return gun.price;
    if (!item) return Infinity;
    return 'base' in item ? item.base + this.level(id) * item.step : item.price;
  }

  // 界面用的三栏目录，全是普通对象，渲染时不再碰游戏状态
  catalog() {
    const rifle = this.game.weapons.rifle;
    return {
      guns: GUNS.map((g) => ({
        id: g.id, name: g.name, type: g.type, desc: g.desc, price: g.price,
        equipped: rifle.spec.id === g.id,
        stats: `${g.rpm} 发/分 · ${g.mag} 发 · ${g.auto ? '全自动' : '单发'}${g.pellets > 1 ? ` · ${g.pellets} 弹丸` : ''}`,
      })),
      supplies: SUPPLIES.map((s) => ({ ...s, level: 0, maxed: false })),
      upgrades: UPGRADES.map((u) => {
        const level = this.level(u.id);
        return { id: u.id, name: u.name, desc: u.desc, price: u.base + level * u.step, level, maxed: level >= MAX_MOD };
      }),
    };
  }

  // 返回 { ok, text }：ok=false 时不扣钱。菜单里的状态行显示 text
  buy(id) {
    const game = this.game, rifle = game.weapons.rifle;
    const gun = GUN_BY_ID[id], item = ITEM_BY_ID[id];
    if (!gun && !item) return { ok: false, text: '没有这件商品' };
    if (gun && rifle.spec.id === id) return { ok: false, text: `${gun.name} 已经在手上` };
    const maxed = item && 'base' in item && this.level(id) >= MAX_MOD;
    if (maxed) return { ok: false, text: '已经升满' };

    // 先排除「买了没效果」的情况，别让玩家白花钱
    if (id === 'ammo' && rifle.mag >= rifle.magCap && rifle.reserve >= rifle.reserveCap) return { ok: false, text: '弹药已满' };
    if (id === 'med' && game.player.health >= 100) return { ok: false, text: '生命已满' };
    if (id === 'smoke' && (!game.smoke || game.smoke.cool <= 0)) return { ok: false, text: '烟雾弹已就绪' };

    const cost = this.price(id);
    if (this.credits < cost) return { ok: false, text: `补给点不足，还差 ${cost - this.credits}` };
    this.credits -= cost;

    if (gun) {
      game.weapons.equipGun(id);
      game.audio.play('weaponSwitch', { volume: 0.7 });
      return { ok: true, text: `已装备 ${gun.name}，弹药补满` };
    }
    if (id === 'ammo') rifle.refill();
    else if (id === 'med') game.player.health = Math.min(100, game.player.health + 50);
    else if (id === 'smoke') { game.smoke.cool = 0; game.smoke.ready = 1; }
    else game.weapons.upgrade(id);
    return { ok: true, text: `已购买 ${item.name}` };
  }
}
