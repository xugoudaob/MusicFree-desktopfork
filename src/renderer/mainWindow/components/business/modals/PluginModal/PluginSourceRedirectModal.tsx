import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRightLeft } from 'lucide-react';
import Modal from '@renderer/mainWindow/components/ui/Modal';
import { Button } from '@renderer/mainWindow/components/ui/Button';
import pluginManager from '@infra/pluginManager/renderer';
import { usePlugins, usePluginMeta } from '@infra/pluginManager/renderer/hooks';
import { cn } from '@common/cn';
import './index.scss';

/** 重定向种类：音源（原有）/ 评论（fork 定制）/ 歌词（fork 定制） */
export type PluginRedirectKind = 'source' | 'comment' | 'lyric';

interface PluginSourceRedirectModalProps {
    close: () => void;
    plugin: IPlugin.IPluginDelegate;
    /** 默认 source（音源重定向）；comment / lyric 为 fork 定制的只读重定向 */
    kind?: PluginRedirectKind;
}

const KIND_CONFIG: Record<
    PluginRedirectKind,
    {
        method: string;
        metaKey: 'sourceRedirectPlatform' | 'commentRedirectPlatform' | 'lyricRedirectPlatform';
        settingKey: string;
        descKey: string;
        noneKey: string;
        noTargetKey: string;
    }
> = {
    source: {
        method: 'getMediaSource',
        metaKey: 'sourceRedirectPlatform',
        settingKey: 'plugin.source_redirect_setting',
        descKey: 'plugin.source_redirect_description',
        noneKey: 'plugin.source_redirect_none',
        noTargetKey: 'plugin.source_redirect_no_target',
    },
    comment: {
        method: 'getMusicComments',
        metaKey: 'commentRedirectPlatform',
        settingKey: 'plugin.comment_redirect_setting',
        descKey: 'plugin.comment_redirect_description',
        noneKey: 'plugin.comment_redirect_none',
        noTargetKey: 'plugin.comment_redirect_no_target',
    },
    lyric: {
        method: 'getLyric',
        metaKey: 'lyricRedirectPlatform',
        settingKey: 'plugin.lyric_redirect_setting',
        descKey: 'plugin.lyric_redirect_description',
        noneKey: 'plugin.lyric_redirect_none',
        noTargetKey: 'plugin.lyric_redirect_no_target',
    },
};

/**
 * PluginSourceRedirectModal — 重定向设置弹窗
 *
 * 展示支持对应方法（音源 getMediaSource / 评论 getMusicComments / 歌词 getLyric）的
 * 其他启用插件列表，用户可选择一个作为当前插件的重定向代理，或选择“不重定向”。
 */
export default function PluginSourceRedirectModal({
    close,
    plugin,
    kind = 'source',
}: PluginSourceRedirectModalProps) {
    const { t } = useTranslation();
    const plugins = usePlugins();
    const meta = usePluginMeta();
    const config = KIND_CONFIG[kind];

    const currentRedirect = meta[plugin.hash]?.[config.metaKey] ?? null;
    const [selected, setSelected] = useState<string | null>(currentRedirect);

    // 可选目标：支持对应方法的其他启用插件
    const candidates = useMemo(
        () =>
            plugins.filter(
                (p) =>
                    p.hash !== plugin.hash &&
                    p.supportedMethod.includes(config.method) &&
                    meta[p.hash]?.enabled !== false,
            ),
        [plugins, plugin.hash, meta, config.method],
    );

    const handleSave = useCallback(async () => {
        const patch: Partial<IPlugin.IPluginMeta> = {};
        patch[config.metaKey] = selected;
        await pluginManager.setPluginMeta(plugin.hash, patch);
        close();
    }, [plugin.hash, selected, close, config.metaKey]);

    const hasChanged = selected !== currentRedirect;

    return (
        <Modal
            open
            onClose={close}
            title={t(config.settingKey)}
            subtitle={t(config.descKey)}
            size="sm"
            footer={
                <div className="plugin-modal__footer-actions">
                    <Button variant="secondary" onClick={close}>
                        {t('common.cancel')}
                    </Button>
                    <Button variant="primary" onClick={handleSave} disabled={!hasChanged}>
                        {t('common.confirm')}
                    </Button>
                </div>
            }
        >
            <div className="plugin-modal__redirect-list">
                {/* 不重定向选项 */}
                <button
                    type="button"
                    className={cn(
                        'plugin-modal__redirect-item',
                        selected === null && 'is-selected',
                    )}
                    onClick={() => setSelected(null)}
                >
                    <span className="plugin-modal__redirect-item-name">{t(config.noneKey)}</span>
                </button>

                {/* 候选插件列表 */}
                {candidates.map((p) => (
                    <button
                        key={p.hash}
                        type="button"
                        className={cn(
                            'plugin-modal__redirect-item',
                            selected === p.platform && 'is-selected',
                        )}
                        onClick={() => setSelected(p.platform)}
                    >
                        <ArrowRightLeft size={14} className="plugin-modal__redirect-item-icon" />
                        <span className="plugin-modal__redirect-item-name">{p.platform}</span>
                        {p.version && (
                            <span className="plugin-modal__redirect-item-version">
                                v{p.version}
                            </span>
                        )}
                    </button>
                ))}

                {/* 无可用插件 */}
                {candidates.length === 0 && (
                    <p className="plugin-modal__muted-text">{t(config.noTargetKey)}</p>
                )}
            </div>
        </Modal>
    );
}
