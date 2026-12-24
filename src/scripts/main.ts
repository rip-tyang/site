import { Banner } from './banner';
import { ColorSwitch } from './color-switch';
import { AsideEffectGenerator } from './effects/generator';
import { HashtagManager } from './hashtag-manager';
import { LetterShuffle } from './letter-shuffle';
import { startZenBackground } from './zen-bg';

new Banner();

const corner = document.getElementById('corner');
const canvas = document.getElementById('asideBG') as HTMLCanvasElement | null;
const mainBg = document.getElementById('mainBG') as HTMLCanvasElement | null;
const logos = document.getElementById('logo');
const subtitle = document.getElementsByTagName('h2')[0];
const effectLabel = document.getElementById('effectLabel');

if (mainBg) {
  startZenBackground(mainBg);
}

if (canvas && logos) {
  const hashtagManager = new HashtagManager();

  new ColorSwitch({
    triggerEvent: 'click',
    triggerElem: corner,
    hash: hashtagManager,
  });

  if (subtitle) {
    new LetterShuffle({
      targetElem: subtitle,
      triggerEvent: 'click',
      triggerElem: corner,
    });
  }

  new AsideEffectGenerator({
    canvas,
    switchElem: logos.children[0] as HTMLElement | undefined,
    nextTrigger: logos.children[1] as HTMLElement | undefined,
    labelElem: effectLabel,
    hash: hashtagManager,
  });
}
