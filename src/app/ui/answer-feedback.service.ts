import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { QuizSessionStore, type QuizAnswer } from '../core/state/quiz-session.store';

@Injectable({ providedIn: 'root' })
export class AnswerFeedback {
  private readonly store = inject(QuizSessionStore);
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly soundEnabledSignal = signal(false);
  private audio: AudioContext | undefined;

  readonly soundEnabled = this.soundEnabledSignal.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      void this.audio?.close().catch(() => undefined);
    });
  }

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabledSignal.set(enabled);
  }

  submit(answer: QuizAnswer): void {
    if (this.store.phase() !== 'QUESTION') {
      return;
    }

    this.store.answer(answer);

    try {
      this.window?.navigator.vibrate?.(35);
    } catch {
      // Some browsers or device settings block vibration.
    }

    if (this.soundEnabled()) {
      // Start from the input event itself so browsers can grant audio activation.
      void this.playTone().catch(() => undefined);
    }
  }

  private async playTone(): Promise<void> {
    const AudioContext = this.window?.AudioContext;
    if (!AudioContext) {
      return;
    }

    const context = (this.audio ??= new AudioContext());
    if (context.state !== 'running') {
      await context.resume();
    }

    if (!this.soundEnabled() || context.state !== 'running') {
      return;
    }

    const tone = context.createOscillator();
    const volume = context.createGain();
    const start = context.currentTime;
    tone.frequency.value = 520;
    volume.gain.setValueAtTime(0.001, start);
    volume.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
    tone.connect(volume);
    volume.connect(context.destination);
    tone.onended = () => {
      tone.disconnect();
      volume.disconnect();
    };
    tone.start(start);
    tone.stop(start + 0.16);
  }
}
