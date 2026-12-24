export class Banner {
  constructor() {
    this.greeting();
    this.hint();
  }

  private greeting(): void {
    console.log(
      '%c~\\(≧▽≦)/~, welcome to my website',
      'color: #999; font-size: 14px',
    );
  }

  private hint(): void {
    console.log(
      '%c1: Click the left corner to change background color.',
      'color: #999; font-size: 12px',
    );
    console.log(
      '%c2: Click the left logo to interact with the animation.',
      'color: #999; font-size: 12px',
    );
    console.log(
      '%c3: Click the right logo to switch between animations.',
      'color: #999; font-size: 12px',
    );
  }
}
