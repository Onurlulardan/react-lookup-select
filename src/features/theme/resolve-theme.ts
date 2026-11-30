import type { Size, Styles, Theme, ThemeTokens } from './theme.types';

export function resolveTheme(variant: Theme, size: Size, theme?: ThemeTokens, rootStyle?: Styles['root']) {
  const themeClasses = [
    variant !== 'default' && `lookup-select--theme-${variant}`,
    size !== 'medium' && `lookup-select--size-${size}`,
  ].filter(Boolean).join(' ');

  const getThemeStyles = () => {
    const themeStyles: Record<`--${string}`, string> = {};

    if (theme) {
      if (theme.colorPrimary)
        themeStyles['--lookup-select-color-primary'] = theme.colorPrimary;
      if (theme.colorBg)
        themeStyles['--lookup-select-color-bg'] = theme.colorBg;
      if (theme.colorText)
        themeStyles['--lookup-select-color-text'] = theme.colorText;
      if (theme.borderRadius !== undefined)
        themeStyles['--lookup-select-border-radius'] =
          typeof theme.borderRadius === 'number'
            ? `${theme.borderRadius}px`
            : theme.borderRadius;
      if (theme.spacing !== undefined)
        themeStyles['--lookup-select-spacing'] = `${theme.spacing}px`;
    }

    return { ...themeStyles, ...rootStyle };
  };

  return { themeClasses, rootStyle: getThemeStyles() };
}
