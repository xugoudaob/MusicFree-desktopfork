/**
 * 自定义强调色（fork 定制，issue #9）
 *
 * 独立于主题包的强调色注入：往 <head> 写入一条固定 id 的样式，
 * 用 !important 覆盖 --color-text-brand（含主题包的声明）；
 * 禁用或颜色为空时移除样式元素，自动回落主题包原色。
 */
import { syncKV } from './kvStore';

/** 注入样式元素的固定 id */
const STYLE_ID = 'custom-accent-override';

/** 合法颜色：#rrggbb（来自 input[type=color]，防手改 localStorage 注入别的 CSS） */
function sanitizeColor(color: string): string | null {
    return /^#[0-9a-fA-F]{6}$/.test(color) ? color : null;
}

/** 读取当前配置并应用/移除覆盖样式；启动时与设置变更时各调一次 */
export function applyCustomAccent(): void {
    const enabled = syncKV.get('theme.customAccentEnabled') ?? false;
    const color = sanitizeColor(syncKV.get('theme.customAccentColor') ?? '');
    let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;

    if (!enabled || !color) {
        el?.remove();
        return;
    }

    if (!el) {
        el = document.createElement('style');
        el.id = STYLE_ID;
        document.head.appendChild(el);
    }
    el.textContent = `:root { --color-text-brand: ${color} !important; }`;
}
