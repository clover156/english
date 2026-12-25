import React from 'react';
import { purgeStaleAssetCaches } from '../utils/autoUpdate';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  private handleCleanReload = () => {
    void purgeStaleAssetCaches().finally(() => {
      window.location.reload();
    });
  };

  render() {
    if (this.state.hasError) {
      let isEn = false;
      try {
        isEn = window.localStorage.getItem('escapeless-language-mode') === 'en';
      } catch {
        // ignore storage errors
      }
      return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h1 className="text-xl font-editorial font-semibold text-slate-900 dark:text-white">
              {isEn ? 'Something went wrong' : 'Trang học tạm gặp trục trặc nhỏ'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'Tap reload to jump right back into your lesson — all your saved progress is safe.'
                : 'Bạn bấm tải lại trang để tiếp tục bài học nhé — tiến độ bạn đã học vẫn được giữ an toàn.'}
            </p>
            <button
              type="button"
              onClick={this.handleCleanReload}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#10A37F] hover:bg-[#0D8A6B] rounded-lg transition-colors"
            >
              {isEn ? 'Reload page' : 'Tải lại trang'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
