import { Banner } from './banner';
import { loopFunc } from './util';

new Banner();

const canvas = document.getElementById('canvas');
if (canvas) {
  loopFunc(100, () => {
    const elems = canvas.getElementsByTagName('input');
    for (let i = 0; i < elems.length; i++) {
      if (Math.random() > 0.95) {
        elems[i].checked = !elems[i].checked;
      }
    }
  });
}
