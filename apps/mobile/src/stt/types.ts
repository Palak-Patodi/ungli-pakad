export type TranscriptEvent = {
  text: string;
  isFinal: boolean;
};

export type SttSession = {
  stop: () => Promise<void>;
};

export type SttStartOptions = {
  onPartial?: (text: string) => void;
  onFinal?: (text: string) => void;
  onError?: (error: Error) => void;
  onStatus?: (status: string) => void;
};

export type SttProvider = {
  start: (options: SttStartOptions) => Promise<SttSession>;
};