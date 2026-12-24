export type HashState = Record<string, string>;
type HashChangeCallback = (obj: HashState) => void;

function parseHash(hash: string): HashState {
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  const obj: HashState = {};
  for (const [key, value] of params.entries()) {
    obj[key] = value;
  }
  return obj;
}

function stringifyHash(obj: HashState): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  return params.toString();
}

export class HashtagManager {
  private callbacks: HashChangeCallback[] = [];
  obj: HashState;

  constructor() {
    this.obj = parseHash(document.location.hash);
    window.addEventListener('hashchange', this.hashChanged, false);
  }

  private hashChanged = (): void => {
    this.obj = parseHash(document.location.hash);
    for (const func of this.callbacks) {
      func(this.obj);
    }
  };

  setHash = (key: string, value: string | number): void => {
    this.obj[key] = String(value);
    document.location.hash = `#${stringifyHash(this.obj)}`;
  };

  delHash = (key: string): void => {
    delete this.obj[key];
  };

  getHash = (key: string): string | undefined => {
    return this.obj[key];
  };

  onHashChange = (func: HashChangeCallback): void => {
    this.callbacks.push(func);
  };
}
