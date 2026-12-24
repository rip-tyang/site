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

export class ColorSwitch {
  private mainColor = '#BE3455';
  private secondaryColor = 'rgba(190, 52, 85, 0.8)';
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
    this.secondaryColor = `rgba(${splitRGB(hex).join(',')},0.8)`;
  }

  private randomColor = (): void => {
    const colorString = Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0');
    this.hashtagManager.setHash('color', colorString);
  };

  private applyColor(): void {
    const root = document.documentElement.style;
    root.setProperty('--main-color', this.mainColor);
    root.setProperty('--secondary-color', this.secondaryColor);
  }
}
