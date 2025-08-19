// src/userplugins/AppAudioOnly/store/useAppAudioStore.ts
import type { AppSelection } from "../shared/types";

type Listener = () => void;
class Store {
  private _enabled = false;
  private _selection: AppSelection | null = null;
  private subs = new Set<Listener>();

  enable(v: boolean): void {
    this._enabled = v;
    this.emit();
  }
  setSelection(sel: AppSelection | null): void {
    this._selection = sel;
    this.emit();
  }
  get enabled(): boolean {
    return this._enabled;
  }
  get selection(): AppSelection | null {
    return this._selection;
  }

  subscribe(l: Listener): () => void {
    this.subs.add(l);
    return () => this.subs.delete(l);
  }
  private emit(): void {
    this.subs.forEach((l) => l());
  }
}

export const appAudioStore = new Store();
