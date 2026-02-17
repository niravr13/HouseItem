import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'dev.lovable.app',
  appName: 'Lovable App',
  webDir: 'dist',
  server: {
    // Uncomment to load from a hosted URL in dev:
    // url: 'https://your-app.vercel.app',
    // cleartext: true,
  },
};

export default config;
