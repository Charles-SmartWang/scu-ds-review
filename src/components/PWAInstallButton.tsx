import React, { useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isIOSChrome, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={isInstallable ? '一键安装到桌面，支持全屏与离线复习' : '查看添加到桌面的步骤'}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#BFD7ED] bg-[#EEF5FB] text-[#1B4F72] hover:bg-[#DCEBFA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{isInstallable ? '安装应用' : '添加到桌面'}</span>
        <span className="sm:hidden">桌面</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-[#DCE6F1] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4F72] text-white">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <h3
                    id="pwa-install-guide-title"
                    className="text-sm font-bold text-[#1B4F72]"
                  >
                    保存到桌面 · 独立全屏离线复习
                  </h3>
                  <p className="text-[11px] text-[#5D6D7E]">
                    {isIOS ? 'iPad / iPhone 操作指引' : '平板 / Chrome 浏览器操作指引'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[#5D6D7E] hover:bg-[#E2E8F0]/70 hover:text-[#1E293B] cursor-pointer"
                aria-label="关闭弹窗"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5 text-sm text-[#334155] leading-relaxed">
              {isIOS ? (
                <>
                  {isIOSChrome && (
                    <div className="rounded-lg bg-[#FEF5EC] border border-[#F5CBA7] px-3 py-2 text-xs text-[#9A3412]">
                      提示：iPad / iPhone 上用 <strong>Safari</strong> 添加到主屏幕最稳定；新版 Chrome 也可点击右上角分享图标操作。
                    </div>
                  )}
                  <ol className="space-y-2.5 text-[13px]">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FB] text-xs font-bold text-[#1B4F72]">
                        1
                      </span>
                      <span>
                        点击浏览器顶部地址栏旁的
                        <span className="mx-1 inline-flex items-center gap-0.5 rounded bg-[#EEF5FB] px-1.5 py-0.5 text-xs font-semibold text-[#1B4F72]">
                          <Share className="w-3 h-3" /> 分享
                        </span>
                        按钮。
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FB] text-xs font-bold text-[#1B4F72]">
                        2
                      </span>
                      <span>
                        在弹出菜单中向下滑动，点击 <strong className="text-[#1B4F72]">「添加到主屏幕」</strong> → 右上角点击「添加」。
                      </span>
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <ol className="space-y-2.5 text-[13px]">
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FB] text-xs font-bold text-[#1B4F72]">
                        1
                      </span>
                      <span>
                        确保当前是在 <strong className="text-[#1B4F72]">Chrome 独立标签页</strong> 中打开本页面（非嵌套预览框）。
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FB] text-xs font-bold text-[#1B4F72]">
                        2
                      </span>
                      <span>
                        点击地址栏右侧的 <strong className="text-[#1B4F72]">安装图标</strong>，或点击右上角 <strong className="text-[#1B4F72]">⋮ 菜单 → 「添加到主屏幕」 / 「安装应用」</strong>。
                      </span>
                    </li>
                  </ol>
                  <p className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs text-[#5D6D7E]">
                    安装后会生成专属图标，点击即可无地址栏全屏运行，断网时也能继续看讲义与刷题。
                  </p>
                </>
              )}
            </div>

            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-1.5 rounded-lg bg-[#1B4F72] text-white text-xs font-semibold hover:bg-[#153E5B] transition-colors cursor-pointer"
              >
                知道了
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
