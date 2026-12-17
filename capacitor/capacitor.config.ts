import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.haoma.edu',
  appName: 'HAOMA EDU',
  webDir: '../app',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: { launchShowDuration: 0 },
    LocalNotifications: { smallIcon: 'ic_stat_icon_config_sample' }
  }
};

export default config;