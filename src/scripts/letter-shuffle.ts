import {
  clearRequestInterval,
  requestInterval,
  type IntervalHandle,
} from './util';

const CHARS = [
  ",.?/\\(^)![]{}*&^%$#'\"|",
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  'abcdefghijklmnopqrstuvwxyz0123456789',
] as const;

const TYPE_MAP = {
  symbol: 0,
  upper: 1,
  lower: 2,
} as const;

export type ShuffleCharType = keyof typeof TYPE_MAP;

export interface LetterShuffleOptions {
  targetElem: HTMLElement;
  maxStep?: number;
  type?: ShuffleCharType;
  triggerEvent?: string;
  triggerElem?: HTMLElement | null;
}

export class LetterShuffle {
  private maxStep: number;
  private elem: HTMLElement;
  private text: string;
  private textArr: string[];
  private letters: string;
  private loopId: IntervalHandle | null = null;
  private currentIndex = 0;
  private currentStep = 0;
  private currentArr = 0;
  private currentLen = 0;

  constructor(option: LetterShuffleOptions) {
    this.maxStep = option.maxStep ?? 8;
    const type = option.type ?? 'lower';
    this.elem = option.targetElem;
    this.text = (this.elem.textContent ?? '').slice(0);
    this.textArr = this.text.split(' ');
    this.letters = CHARS[TYPE_MAP[type]];

    if (option.triggerEvent && option.triggerElem) {
      option.triggerElem.addEventListener(
        option.triggerEvent,
        this.play,
        false,
      );
    }
  }

  private randomChar(len = 1): string {
    if (len <= 0) return '';
    let out = '';
    for (let i = 0; i < len; i++) {
      out += this.letters[Math.floor(Math.random() * this.letters.length)];
    }
    return out;
  }

  private tick = (): void => {
    if (this.currentIndex >= this.text.length) {
      this.endLoop();
      return;
    }

    if (this.currentStep > 0) {
      this.currentStep--;
    } else {
      this.currentIndex++;
      if (this.currentIndex > this.currentLen && this.currentArr + 1 < this.textArr.length) {
        this.currentLen += this.textArr[++this.currentArr].length + 1;
      }
      this.currentStep = Math.floor(Math.random() * this.maxStep);
    }

    const texts = this.textArr.map((word, i) => {
      if (i < this.currentArr) {
        return word;
      }
      if (i === this.currentArr) {
        const remaining = this.currentLen - this.currentIndex;
        return (
          word.slice(0, word.length - remaining) + this.randomChar(remaining)
        );
      }
      return this.randomChar(word.length);
    });

    this.elem.textContent = texts.join(' ');
  };

  play = (): void => {
    if (this.loopId) return;

    this.currentIndex = 0;
    this.currentStep = 0;
    this.currentArr = 0;
    this.currentLen = this.textArr[0]?.length ?? 0;
    this.loopId = requestInterval({ fn: this.tick });
  };

  private endLoop(): void {
    clearRequestInterval(this.loopId);
    this.loopId = null;
  }
}
