export type IntentMatch = {
  taskId: string | null;
  confidence: number;
  needsConfirmation: boolean;
  confirmationHi?: string;
};

const TASKS: {
  id: string;
  keywords: string[];
  confirmationHi: string;
}[] = [
  {
    id: 'youtube-bhajan',
    keywords: ['bhajan', 'भजन', 'youtube', 'यूट्यूब', 'kirtan', 'कीर्तन'],
    confirmationHi: 'क्या आप भजन लगाना चाहते हैं?',
  },
  {
    id: 'whatsapp-video-call',
    keywords: ['whatsapp', 'व्हाट्सएप', 'video call', 'वीडियो कॉल', 'beta', 'बेटा', 'call'],
    confirmationHi: 'क्या आप वीडियो कॉल करना चाहते हैं?',
  },
  {
    id: 'blinkit-doodh',
    keywords: ['doodh', 'दूध', 'blinkit', 'ब्लिंकिट', 'milk', 'mangwana', 'मंगवाना'],
    confirmationHi: 'क्या आप दूध मंगवाना चाहते हैं?',
  },
];

const RUKO = ['ruko', 'रुको', 'ruk jao', 'stop'];
const WHERE = ['main kahan hoon', 'मैं कहाँ हूँ', 'kahan hoon', 'कहां हूं'];

export function isRuko(transcript: string): boolean {
  const t = transcript.toLowerCase();
  return RUKO.some((k) => t.includes(k.toLowerCase()));
}

export function isWhereAmI(transcript: string): boolean {
  const t = transcript.toLowerCase();
  return WHERE.some((k) => t.includes(k.toLowerCase()));
}

/** Keyword/synonym matcher; low confidence asks for confirmation (PRD FR2). */
export function matchIntent(transcript: string, threshold = 0.7): IntentMatch {
  const t = transcript.toLowerCase();
  let best: { id: string; score: number; confirmationHi: string } | null = null;

  for (const task of TASKS) {
    let hits = 0;
    for (const kw of task.keywords) {
      if (t.includes(kw.toLowerCase())) hits += 1;
    }
    // One strong hit ≈ 0.75; two+ ≈ 1.0 (FR2 confirmation only when weak).
    const score = hits <= 0 ? 0 : hits === 1 ? 0.75 : 1;
    if (!best || score > best.score) {
      best = { id: task.id, score, confirmationHi: task.confirmationHi };
    }
  }

  if (!best || best.score <= 0) {
    return { taskId: null, confidence: 0, needsConfirmation: true };
  }

  const confidence = best.score;
  if (confidence < threshold) {
    return {
      taskId: best.id,
      confidence,
      needsConfirmation: true,
      confirmationHi: best.confirmationHi,
    };
  }

  return { taskId: best.id, confidence, needsConfirmation: false };
}