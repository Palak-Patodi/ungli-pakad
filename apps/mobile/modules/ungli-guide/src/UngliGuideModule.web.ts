import { NativeModule, registerWebModule } from 'expo';

import type { UngliGuideModuleEvents } from './UngliGuide.types';

class UngliGuideModule extends NativeModule<UngliGuideModuleEvents> {
  isAccessibilityEnabled(): boolean {
    return false;
  }

  canDrawOverlays(): boolean {
    return false;
  }

  async openAccessibilitySettings(): Promise<void> {
    throw new Error('AccessibilityService is Android-only');
  }

  async openOverlaySettings(): Promise<void> {
    throw new Error('Overlay permission is Android-only');
  }

  async dumpAccessibilityTree(): Promise<string> {
    throw new Error('Accessibility dump requires an Android development build');
  }

  async showGuideCircle(): Promise<void> {
    throw new Error('Guide overlay requires an Android development build');
  }

  async hideGuideOverlay(): Promise<void> {}

  async notifyKeyEvent(): Promise<void> {}
}

export default registerWebModule(UngliGuideModule, 'UngliGuide');