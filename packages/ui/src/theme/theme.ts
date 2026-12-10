import { theme, type ThemeConfig } from 'antd';

export type ColorMode = 'light' | 'dark';

export function createAppTheme(mode: ColorMode): ThemeConfig {
  return {
    algorithm: mode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: mode === 'light' ? '#008a70' : '#54ddbc',
      colorInfo: mode === 'light' ? '#008a70' : '#54ddbc',
      colorTextLightSolid: mode === 'light' ? '#ffffff' : '#10241f',
      colorSuccess: '#087f64',
      colorWarning: '#b87912', colorError: '#ce4d50',
      fontFamily: 'var(--font-be-vietnam-pro), Arial, sans-serif',
      fontSize: 16, borderRadius: 12, controlHeight: 44, sizeUnit: 4, sizeStep: 4,
      ...(mode === 'light'
        ? { colorBgLayout: '#f7f9fc', colorBgContainer: '#ffffff', colorText: '#172334', colorTextPlaceholder: '#718096', colorBorderSecondary: '#e5ebf1' }
        : { colorBgLayout: '#101824', colorBgContainer: '#172230', colorText: '#e3eaf2', colorTextPlaceholder: '#95a3b6', colorBorder: '#516682', colorBorderSecondary: '#2c3a4e' }),
    },
    components: {
      Layout: { headerBg: mode === 'light' ? '#ffffff' : '#172230', siderBg: mode === 'light' ? '#ffffff' : '#172230' },
      Card: { borderRadiusLG: 18 },
      Button: { fontWeight: 600 },
      Table: { headerBg: mode === 'light' ? '#f7f9fc' : '#111c2b' },
    },
  };
}
