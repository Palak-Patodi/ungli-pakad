import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import UngliGuide from '../../modules/ungli-guide';

import { LogoMark } from '@/components/brand/logo-mark';
import { MicButton } from '@/components/elder/mic-button';
import { ScreenShell } from '@/components/screen-shell';
import { ThemedText } from '@/components/themed-text';
import { Brand } from '@/constants/brand';
import { Spacing } from '@/constants/theme';
import { isRuko, isWhereAmI, matchIntent } from '@/guide/intent-matcher';
import { getTaskById } from '@/guide/task-repository';
import { liveKitSttProvider, type SttSession } from '@/stt';

const TASK_LABELS: Record<string, string> = {
  'youtube-bhajan': 'YouTube bhajan',
  'whatsapp-video-call': 'WhatsApp video call',
  'blinkit-doodh': 'Blinkit milk',
};

export default function HomeScreen() {
  const [listening, setListening] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<SttSession | null>(null);

  async function stopListening() {
    const session = sessionRef.current;
    sessionRef.current = null;
    setListening(false);
    try {
      await UngliGuide.hideGuideOverlay();
    } catch {
      // web / unavailable
    }
    if (session) {
      await session.stop();
    }
  }

  useEffect(() => {
    const stopSub = UngliGuide.addListener('onStopPressed', () => {
      void stopListening();
      void Speech.speak('ठीक है, रुक गया', { language: 'hi-IN' });
    });
    const volSub = UngliGuide.addListener('onVolumeKill', () => {
      void stopListening();
      void Speech.speak('ठीक है, रुक गया', { language: 'hi-IN' });
    });
    return () => {
      stopSub.remove();
      volSub.remove();
    };
  }, []);

  async function handleFinalTranscript(text: string) {
    if (isRuko(text)) {
      setLine('Stopped');
      await stopListening();
      await Speech.speak('ठीक है, रुक गया', { language: 'hi-IN' });
      return;
    }

    if (isWhereAmI(text)) {
      setLine('Screen sense coming soon');
      await Speech.speak('अभी स्क्रीन पहचान तैयार हो रही है', { language: 'hi-IN' });
      return;
    }

    const intent = matchIntent(text);
    if (!intent.taskId) {
      setLine('Try again');
      return;
    }

    const label = TASK_LABELS[intent.taskId] ?? intent.taskId;
    const task = getTaskById(intent.taskId);
    if (intent.needsConfirmation && intent.confirmationHi) {
      setLine(`Confirm ${label}?`);
      await Speech.speak(intent.confirmationHi, { language: 'hi-IN' });
      return;
    }

    setLine(label);
    if (task?.steps[0]) {
      await Speech.speak(task.steps[0].instructionHi, { language: 'hi-IN' });
    }
  }

  async function onMic() {
    if (listening) {
      await stopListening();
      return;
    }

    setError(null);
    setLine(null);
    setListening(true);

    try {
      const session = await liveKitSttProvider.start({
        onPartial: () => {
          // Voice-first: keep Devanagari off the screen while listening.
        },
        onFinal: (text) => {
          void handleFinalTranscript(text);
        },
        onError: (err) => {
          const message = err.message;

          setError(
            message.toLowerCase().includes('key not set') ||
              message.includes('503')
              ? 'Voice assistant unavailable: API key not configured.'
              : message
          );

          void stopListening();
        },
      });
      sessionRef.current = session;
    } catch (e) {
      setListening(false);
      const message = e instanceof Error ? e.message : String(e);

      setError(
        message.toLowerCase().includes('key not set') ||
          message.includes('503')
          ? 'Voice assistant unavailable: API key not configured.'
          : message
      );
    }
  }

  function onStop() {
    void stopListening();
    void Speech.speak('ठीक है, रुक गया', { language: 'hi-IN' });
    setLine('Stopped');
  }

  return (
    <ScreenShell showStop={listening} onStop={onStop}>
      <View style={styles.hero}>
        <LogoMark size={88} />
        <ThemedText type="title" style={styles.brand}>
          Ungli Pakad
        </ThemedText>
        <ThemedText type="elder" style={styles.tagline}>
          Speak — we point at the right button
        </ThemedText>
      </View>

      {Platform.OS === 'web' ? (
        <View style={styles.previewNotice}>
          <ThemedText type="small" style={styles.previewText}>
            Browser Preview: You are viewing the browser version of Ungli
            Pakad. The complete Android app experience, including the voice
            assistant, is demonstrated in the attached YouTube video.
          </ThemedText>
        </View>
      ) : null}

      <View style={styles.stage}>
        <MicButton
          active={listening}
          label="Speak"
          listeningLabel="Listening…"
          onPress={() => void onMic()}
        />
        {line ? (
          <ThemedText type="elder" style={styles.line}>
            {line}
          </ThemedText>
        ) : null}
        {error ? (
          <ThemedText type="small" themeColor="danger" style={styles.line}>
            {error}
          </ThemedText>
        ) : null}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.six,
    gap: Spacing.three,
  },
  brand: {
    fontSize: 40,
    lineHeight: 46,
    textAlign: 'center',
    color: Brand.indigo,
    fontWeight: '700',
  },
  tagline: {
    textAlign: 'center',
    color: '#4A5178',
    maxWidth: 300,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingBottom: Spacing.six,
  },
  line: {
    textAlign: 'center',
    color: Brand.indigo,
    paddingHorizontal: Spacing.three,
    maxWidth: 320,
  },
  previewNotice: {
    marginHorizontal: Spacing.four,
    marginTop: Spacing.three,
    padding: Spacing.three,
    backgroundColor: '#FFF0D9',
    borderRadius: 12,
  },
  previewText: {
    textAlign: 'center',
    color: '#4A5178',
    lineHeight: 20,
  },
});