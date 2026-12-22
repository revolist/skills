import {
  BasePlugin,
  definePlugin,
  type PluginProviders,
} from '@revolist/revogrid';

export class ClassFocusCounter extends BasePlugin {
  private focusCount = 0;
  private resizeCount = 0;

  private countResize = () => {
    this.resizeCount++;
  };

  constructor(grid: HTMLRevoGridElement, providers: PluginProviders) {
    super(grid, providers);
    this.addEventListener('beforecellfocus', () => {
      this.focusCount++;
    });
    window.addEventListener('resize', this.countResize);
  }

  getCounts() {
    return { focus: this.focusCount, resize: this.resizeCount };
  }

  override destroy() {
    window.removeEventListener('resize', this.countResize);
    super.destroy();
  }
}

export const FunctionFocusCounter = definePlugin(
  ({ addEventListener, onDestroy }) => {
    let focusCount = 0;
    let resizeCount = 0;

    addEventListener('beforecellfocus', () => {
      focusCount++;
    });

    const countResize = () => {
      resizeCount++;
    };
    window.addEventListener('resize', countResize);
    onDestroy(() => window.removeEventListener('resize', countResize));

    return { getCounts: () => ({ focus: focusCount, resize: resizeCount }) };
  },
  { name: 'function-focus-counter' },
);
