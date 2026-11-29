import { NativeModule, requireNativeModule } from 'expo';

import type { UngliGuideModuleEvents } from './UngliGuide.types';

declare class UngliGuideModule extends NativeModule<UngliGuideModuleEvents> {
  isAccessibilityEnabled(): boolean;
  canDrawOverlays(): boolean;
  openAccessibilitySettings(): Promise<void>;
  openOverlaySettings(): Promise<void>;
  dumpAccessibilityTree(maxDepth?: number, maxNodes?: number): Promise<string>;
  showGuideCircle(left: number, top: number, right: number, bottom: number): Promise<void>;
  hideGuideOverlay(): Promise<void>;
  notifyKeyEvent(keyCode: number, action: number): Promise<void>;
}

export default requireNativeModule<UngliGuideModule>('UngliGuide');