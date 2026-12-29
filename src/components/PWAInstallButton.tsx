import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Modal } from './Modal';

export const PWAInstallButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`btn-secondary w-full text-xs ${className}`}
      >
        <Download className="h-4 w-4" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`btn-secondary w-full text-xs ${className}`}
        >
          <Download className="h-4 w-4" />
          Install on iOS
        </button>

        <Modal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install on iPhone or iPad"
          maxWidthClass="max-w-sm"
        >
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
            <br />
            2. Scroll down and select <strong>Add to Home Screen</strong>.
            <br />
            3. Tap <strong>Add</strong> to launch Prompt Studio as an app.
          </p>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="btn-primary w-full"
            >
              Got it
            </button>
          </div>
        </Modal>
      </>
    );
  }

  return null;
};
