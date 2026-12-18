import React, { useEffect } from 'react';
import { I18nManager, Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Cairo_500Medium, Cairo_700Bold, Cairo_800ExtraBold } from '@expo-google-fonts/cairo';
import Navigation from './src/navigation';
import { SessionProvider, useSession } from './src/state/session';
import { c } from './src/theme';

I18nManager.allowRTL(true);
if (!I18nManager.isRTL && Platform.OS !== 'web') I18nManager.forceRTL(true); // takes effect on next launch (Expo Go / dev builds reload automatically)

function DemoAutoLogin() {
  // Test/preview helper: build with EXPO_PUBLIC_DEMO_ROLE=parent|teacher to skip the sign-in screens.
  const { signIn } = useSession();
  useEffect(() => { const r = process.env.EXPO_PUBLIC_DEMO_ROLE; if (r === 'parent' || r === 'teacher') void signIn('demo', 'demo', r); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function App() {
  const [loaded] = useFonts({ Cairo_500Medium, Cairo_700Bold, Cairo_800ExtraBold });
  useEffect(() => { if (Platform.OS === 'web') { document.documentElement.dir = 'rtl'; document.documentElement.lang = 'ar'; } }, []);
  if (!loaded) return <View style={{ flex: 1, backgroundColor: c.dark }} />;
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <DemoAutoLogin />
        <View style={{ flex: 1, backgroundColor: c.bg, width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, alignSelf: 'center' }}>
          <Navigation />
        </View>
        <StatusBar style="light" />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
