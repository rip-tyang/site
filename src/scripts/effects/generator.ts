import type { HashtagManager } from '../hashtag-manager';
import { AsideEffect, type AsideEffectOptions } from './base';
import { AsideEffectGameOfLife } from './game-of-life';
import { AsideEffectRandomWalk } from './random-walk';
import { AsideEffectSnake } from './snake';
import { AsideEffectSnow } from './snow';
import { AsideEffectTetris } from './tetris';
import { AsideEffectThreeBody } from './three-body';

interface EffectEntry {
  label: string;
  Ctor: new (option: AsideEffectOptions) => AsideEffect;
}

export interface AsideEffectGeneratorOptions extends AsideEffectOptions {
  hash: HashtagManager;
  nextTrigger?: HTMLElement | null;
  labelElem?: HTMLElement | null;
}

export class AsideEffectGenerator {
  private effects: EffectEntry[] = [
    { label: 'snow', Ctor: AsideEffectSnow },
    { label: 'tetris', Ctor: AsideEffectTetris },
    { label: 'game of life', Ctor: AsideEffectGameOfLife },
    { label: 'random walk', Ctor: AsideEffectRandomWalk },
    { label: 'snake', Ctor: AsideEffectSnake },
    { label: 'three-body', Ctor: AsideEffectThreeBody },
  ];
  private curr: AsideEffect | null = null;
  private instances: (AsideEffect | undefined)[];
  private option: AsideEffectGeneratorOptions;
  private hashtagManager: HashtagManager;
  private nextTrigger: HTMLElement | null;
  private labelElem: HTMLElement | null;
  private idx = 0;

  constructor(option: AsideEffectGeneratorOptions) {
    if (!option.hash) {
      throw new Error('No hashtag manager');
    }
    this.option = option;
    this.instances = new Array(this.effects.length);
    this.hashtagManager = option.hash;
    this.hashtagManager.onHashChange(this.hashChanged);

    this.nextTrigger = option.nextTrigger ?? null;
    this.nextTrigger?.addEventListener('click', this.next, false);
    this.labelElem = option.labelElem ?? null;

    this.hashChanged();
  }

  private hashChanged = (): void => {
    const raw = this.hashtagManager.getHash('game');
    const idx = raw !== undefined ? Number(raw) : NaN;
    if (Number.isInteger(idx) && idx >= 0 && idx < this.effects.length) {
      this.idx = idx;
    } else {
      this.idx = Math.floor(Math.random() * this.effects.length);
    }
    this.play();
  };

  private next = (): void => {
    this.idx = (this.idx + 1) % this.effects.length;
    this.hashtagManager.setHash('game', this.idx);
  };

  private play(): void {
    this.curr?.pause().removeListener();
    const { label, Ctor } = this.effects[this.idx];
    this.instances[this.idx] =
      this.instances[this.idx] ?? new Ctor(this.option);
    this.curr = this.instances[this.idx]!;
    if (this.labelElem) {
      this.labelElem.textContent = label;
    }
    this.curr.reset().bindListener().play();
  }
}
