import { Platform } from 'react-native';
import { Room, RoomEvent, Track } from 'livekit-client';

import { getApiBaseUrl } from '@/stt/config';
import type { SttProvider, SttSession, SttStartOptions } from '@/stt/types';

type TokenResponse = {
  server_url: string;
  participant_token: string;
  room: string;
  agent_name: string;
};

async function fetchLiveKitToken(): Promise<TokenResponse> {
  const res = await fetch(`${getApiBaseUrl()}/livekit/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Token request failed (${res.status}): ${body}`);
  }
  return (await res.json()) as TokenResponse;
}

/**
 * LiveKit voice session (Sarvam STT/LLM/TTS on the Python agent).
 * Works in Expo web today. Native Android needs @livekit/react-native + a dev build.
 */
export const liveKitSttProvider: SttProvider = {
  async start(options: SttStartOptions): Promise<SttSession> {
    if (Platform.OS !== 'web') {
      throw new Error(
        'LiveKit voice is wired for web first. Android needs a LiveKit development build.',
      );
    }

    options.onStatus?.('token');
    const token = await fetchLiveKitToken();

    const room = new Room();
    let stopped = false;
    const attachedAudio: HTMLMediaElement[] = [];

    room.registerTextStreamHandler('lk.transcription', async (reader) => {
      try {
        const text = await reader.readAll();
        const isFinal = reader.info.attributes?.['lk.transcription_final'] === 'true';
        if (!text.trim()) return;
        if (isFinal) {
          options.onFinal?.(text.trim());
        } else {
          options.onPartial?.(text.trim());
        }
      } catch (e) {
        if (!stopped) {
          options.onError?.(e instanceof Error ? e : new Error(String(e)));
        }
      }
    });

    room.on(RoomEvent.TrackSubscribed, (track) => {
      if (track.kind !== Track.Kind.Audio) return;
      const el = track.attach();
      el.autoplay = true;
      void el.play().catch(() => {
        // Browsers may block until a user gesture; mic tap usually unlocks audio.
      });
      if (typeof document !== 'undefined') {
        document.body.appendChild(el);
      }
      attachedAudio.push(el);
    });

    room.on(RoomEvent.Disconnected, () => {
      options.onStatus?.('disconnected');
    });

    options.onStatus?.('connecting');
    await room.connect(token.server_url, token.participant_token);
    options.onStatus?.('listening');
    await room.localParticipant.setMicrophoneEnabled(true);

    return {
      stop: async () => {
        stopped = true;
        for (const el of attachedAudio) {
          try {
            el.remove();
          } catch {
            // ignore
          }
        }
        attachedAudio.length = 0;
        try {
          await room.localParticipant.setMicrophoneEnabled(false);
        } catch {
          // ignore
        }
        await room.disconnect();
      },
    };
  },
};