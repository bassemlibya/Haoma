import React from 'react';
import { Image, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { c } from '../theme';
import { Button, T } from '../ui';
import { logoDark } from '../assets/logo';
import type { RootParams } from '../navigation';

export default function Welcome({ navigation }: NativeStackScreenProps<RootParams, 'Welcome'>) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: c.dark, paddingTop: Math.max(insets.top, 16) + 12 }}>
      <View style={{ paddingHorizontal: 28 }}><SvgXml xml={logoDark} width={176} height={26} /></View>
      <View style={{ paddingHorizontal: 28, marginTop: 36, alignItems: 'center' }}>
        <T w="x" size={36} color="#fff" style={{ textAlign: 'center', lineHeight: 48 }}>مدرستك</T>
        <T w="x" size={36} color="#dcb8ff" style={{ textAlign: 'center', lineHeight: 48 }}>في جيبك</T>
        <T size={15} color={c.onDark} style={{ textAlign: 'center', marginTop: 8 }}>الحضور والجدول والنتائج والرسوم والرسائل في مكان واحد.</T>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
        <Image accessibilityIgnoresInvertColors source={require('../../assets/creator.webp')} resizeMode="contain" style={{ width: 300, height: '100%', maxHeight: 400 }} />
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(insets.bottom, 20) + 14, gap: 12 }}>
        <Button title="ابدأ الآن" onPress={() => navigation.navigate('Login')} />
        <Button title="لدي حساب" variant="ghost" onPress={() => navigation.navigate('Login')} />
      </View>
    </View>
  );
}
