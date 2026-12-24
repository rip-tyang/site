import type { HashtagManager, HashState } from './hashtag-manager';

export interface ColorSwitchOptions {
  triggerEvent?: string;
  triggerElem?: HTMLElement | null;
  hash: HashtagManager;
}

function splitRGB(color6Digit: string): [number, number, number] {
  return [
    parseInt(color6Digit.slice(0, 2), 16),
    parseInt(color6Digit.slice(2, 4), 16),
    parseInt(color6Digit.slice(4, 6), 16),
  ];
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) =>
    lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)]
    .map((v) => Math.round(v * 255).toString(16).padStart(2, '0'))
    .join('');
}

export class ColorSwitch {
  private mainColor = '#8C4A52';
  private secondaryColor = 'rgba(140, 74, 82, 0.72)';
  private hashtagManager: HashtagManager;

  constructor(option: ColorSwitchOptions) {
    if (!option.hash) {
      throw new Error('No hashtag manager');
    }
    this.hashtagManager = option.hash;
    this.hashtagManager.onHashChange(this.checkHashTag);
    this.checkHashTag(this.hashtagManager.obj);
    this.bindSwitch(option);
  }

  private bindSwitch(option: ColorSwitchOptions): void {
    if (option.triggerEvent && option.triggerElem) {
      option.triggerElem.addEventListener(
        option.triggerEvent,
        this.randomColor,
        false,
      );
    }
  }

  private checkHashTag = (hashObj: HashState): void => {
    if (hashObj.color) {
      this.parseColor(hashObj.color);
      this.applyColor();
    }
  };

  private parseColor(color: string): void {
    let hex = color.replace(/^#/, '');
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      return;
    }
    this.mainColor = `#${hex}`;
    this.secondaryColor = `rgba(${splitRGB(hex).join(',')},0.72)`;
  }

  /**
   * Generate a tranquil, muted mineral tone (H: 0–360, S: 20–36%, L: 34–45%)
   * so every click stays calm, harmonious, and legible with white typography.
   */
  private randomColor = (): void => {
    const hue = Math.floor(Math.random() * 360);
    const sat = 20 + Math.floor(Math.random() * 17);
    const light = 34 + Math.floor(Math.random() * 12);
    const colorString = hslToHex(hue, sat, light);
    this.hashtagManager.setHash('color', colorString);
  };

  private applyColor(): void {
    const root = document.documentElement.style;
    root.setProperty('--main-color', this.mainColor);
    root.setProperty('--secondary-color', this.secondaryColor);
  }
}
