/**
 * CustomAccent — 自定义强调色面板（fork 定制，issue #9）
 *
 * 主题广场第三个 tab：简易配色选择器。
 * - 启用开关：开启后用 !important 覆盖 --color-text-brand（含主题包声明）
 * - 预设色块 + 原生取色器
 * - 关闭即回落主题包原色
 */
import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Toggle } from '@renderer/mainWindow/components/ui/Toggle';
import { syncKV } from '@renderer/common/kvStore';
import { applyCustomAccent } from '@renderer/common/customAccent';
import './index.scss';

/** 预设色板（含上游默认的 emerald-400） */
const PRESET_COLORS = [
    '#34d399',
    '#60a5fa',
    '#22d3ee',
    '#a78bfa',
    '#f472b6',
    '#f87171',
    '#fbbf24',
    '#a3e635',
];

const DEFAULT_COLOR = '#34d399';

export default function CustomAccent() {
    const { t } = useTranslation();
    const [enabled, setEnabled] = useState(syncKV.get('theme.customAccentEnabled') ?? false);
    const [color, setColor] = useState(syncKV.get('theme.customAccentColor') ?? DEFAULT_COLOR);

    const persist = useCallback((nextEnabled: boolean, nextColor: string) => {
        syncKV.set('theme.customAccentEnabled', nextEnabled);
        syncKV.set('theme.customAccentColor', nextColor);
        applyCustomAccent();
    }, []);

    const handleToggle = useCallback(
        (next: boolean) => {
            setEnabled(next);
            persist(next, color);
        },
        [color, persist],
    );

    const handleColor = useCallback(
        (next: string) => {
            setColor(next);
            // 选色即代表想启用：关着的时候选色自动开启
            persist(true, next);
            setEnabled(true);
        },
        [persist],
    );

    const handleReset = useCallback(() => {
        setEnabled(false);
        setColor(DEFAULT_COLOR);
        persist(false, DEFAULT_COLOR);
    }, [persist]);

    return (
        <div className="custom-accent">
            <div className="custom-accent__card">
                <div className="custom-accent__row">
                    <div className="custom-accent__text">
                        <span className="custom-accent__title">
                            {t('theme.custom_accent_title')}
                        </span>
                        <span className="custom-accent__desc">
                            {enabled
                                ? t('theme.custom_accent_on', { color })
                                : t('theme.custom_accent_follow')}
                        </span>
                    </div>
                    <Toggle checked={enabled} onChange={handleToggle} />
                </div>

                <div className={`custom-accent__picker${enabled ? '' : ' is-disabled'}`}>
                    <div className="custom-accent__presets">
                        {PRESET_COLORS.map((preset) => (
                            <button
                                key={preset}
                                type="button"
                                className={`custom-accent__swatch${color === preset && enabled ? ' is-active' : ''}`}
                                style={{ backgroundColor: preset }}
                                title={preset}
                                onClick={() => handleColor(preset)}
                            />
                        ))}
                    </div>
                    <label className="custom-accent__picker-row">
                        <input
                            type="color"
                            className="custom-accent__input"
                            value={color}
                            disabled={!enabled}
                            onChange={(e) => handleColor(e.target.value)}
                        />
                        <span className="custom-accent__hex">{color}</span>
                    </label>
                    <button type="button" className="custom-accent__reset" onClick={handleReset}>
                        {t('theme.custom_accent_reset')}
                    </button>
                </div>
            </div>
        </div>
    );
}
