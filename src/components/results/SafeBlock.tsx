'use client';

import { Component, type ReactNode } from 'react';

/** Se um bloco quebrar, mostra um aviso no lugar dele em vez de derrubar a página inteira. */
export class SafeBlock extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[SafeBlock]', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
