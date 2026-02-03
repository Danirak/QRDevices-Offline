import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sqm.qrdevices',
  appName: 'SQM QR Devices',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
    cleartext: true,
    allowNavigation: ['*']
  },
  plugins: {
    Camera: {
      saveToGallery: false,
      resultType: 'uri'
    }
  }
};

export default config;
