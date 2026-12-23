'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('WebGL Scene fallback triggered:', error.message, errorInfo.componentStack);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-cyan-500/20 bg-slate-950/80 p-8 text-center backdrop-blur-xl">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-semibold tracking-wider text-white">
            {this.props.fallbackTitle ?? '3D Cosmic View Unavailable'}
          </h3>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            WebGL hardware acceleration could not be initialized on this device. All planetary data and cosmic exploration controls remain fully available.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
