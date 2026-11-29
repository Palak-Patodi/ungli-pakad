/** Payment / banking / OTP denylist — PRD §6. Never weaken. */

export const DENYLIST_PACKAGES = [
  'com.phonepe.app',
  'com.google.android.apps.nbu.paisa.user',
  'net.one97.paytm',
  'in.org.npci.upiapp',
  'com.sbi.lotusintouch',
  'com.android.mms',
  'com.google.android.apps.messaging',
] as const;

export const PAYMENT_KEYWORDS = [
  'upi',
  'pay',
  'payment',
  'भुगतान',
  'भुगतान करें',
  'checkout',
  'otp',
  'cvv',
  'card number',
  'enter pin',
  'पिन',
] as const;

export type SafetyDecision =
  | { ok: true }
  | { ok: false; reason: 'package' | 'keyword'; detail: string; speakHi: string };

const HAND_OFF =
  'भुगतान आप खुद कीजिए। मैं यहाँ रुक गया।';

export function checkSafety(
  packageName: string | null | undefined,
  uiTexts: string[],
): SafetyDecision {
  const pkg = (packageName ?? '').toLowerCase();
  for (const denied of DENYLIST_PACKAGES) {
    if (pkg === denied || pkg.startsWith(denied + '.')) {
      return { ok: false, reason: 'package', detail: pkg, speakHi: HAND_OFF };
    }
  }

  const blob = uiTexts.join(' ').toLowerCase();
  for (const kw of PAYMENT_KEYWORDS) {
    if (blob.includes(kw.toLowerCase())) {
      return { ok: false, reason: 'keyword', detail: kw, speakHi: HAND_OFF };
    }
  }

  return { ok: true };
}