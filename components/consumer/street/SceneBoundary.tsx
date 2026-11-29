"use client";
import { Component, type ReactNode } from "react";

/** If the 3D street cannot be built (a picture or sky that fails to load on a poor connection, a lost graphics context), the plain street takes over instead of the whole page failing. */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}
