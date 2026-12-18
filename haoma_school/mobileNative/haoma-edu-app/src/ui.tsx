import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleProp, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, font, radius } from './theme';

const PATHS: Record<string, string> = {
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M15 6l-6 6 6 6"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, color = c.ink, stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${PATHS[name]}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} />;
}

type TProps = { children: React.ReactNode; w?: 'm' | 'b' | 'x'; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number };
export function T({ children, w = 'm', size = 15, color = c.ink, style, lines }: TProps) {
  const family = w === 'x' ? font.black : w === 'b' ? font.bold : font.medium;
  return <Text numberOfLines={lines} style={[{ fontFamily: family, fontSize: size, color, textAlign: 'auto', lineHeight: Math.round(size * 1.5) }, style]}>{children}</Text>;
}

export function Card({ children, style, pad = 16 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; pad?: number }) {
  return (
    <View style={[{ backgroundColor: c.white, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, padding: pad, shadowColor: c.ink, shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 }, style]}>{children}</View>
  );
}

export function Chip({ text, color, bg }: { text: string; color: string; bg: string }) {
  return <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}><T w="b" size={12} color={color}>{text}</T></View>;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled }: { title: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'light'; loading?: boolean; disabled?: boolean }) {
  const bg = variant === 'primary' ? c.brand : variant === 'light' ? c.white : 'transparent';
  const fg = variant === 'primary' ? c.white : variant === 'light' ? c.brand : c.white;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled || loading} style={({ pressed }) => ({ height: 54, borderRadius: radius.ctl, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: pressed || disabled ? 0.85 : 1, borderWidth: variant === 'ghost' ? 1.5 : 0, borderColor: 'rgba(255,255,255,.3)' })}>
      {loading ? <ActivityIndicator color={fg} /> : <T w="x" size={17} color={fg}>{title}</T>}
    </Pressable>
  );
}

export function Loading() { return <View style={{ padding: 40 }}><ActivityIndicator color={c.brand} /></View>; }
export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <Card style={{ margin: 20, alignItems: 'center', gap: 10 }}><T w="b" color={c.red}>{message}</T><Pressable accessibilityRole="button" onPress={onRetry}><T w="b" color={c.brand}>إعادة المحاولة</T></Pressable></Card>;
}

type HeaderProps = { title: string; subtitle?: string; onBell?: () => void; onBack?: () => void; children?: React.ReactNode; badge?: number };
export function AppHeader({ title, subtitle, onBell, onBack, children, badge }: HeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: c.dark, paddingTop: Math.max(insets.top, 16) + 8, paddingHorizontal: 20, paddingBottom: 20, borderBottomStartRadius: 28, borderBottomEndRadius: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          {onBack && <Pressable accessibilityLabel="رجوع" accessibilityRole="button" onPress={onBack} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.14)', alignItems: 'center', justifyContent: 'center' }}><Icon name="chev" size={20} color="#fff" /></Pressable>}
          <T w="x" size={24} color="#fff">{title}</T>
        </View>
        {onBell && (
          <Pressable accessibilityLabel="الرسائل والتنبيهات" accessibilityRole="button" onPress={onBell} style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.14)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="bell" color="#fff" />
            {!!badge && <View style={{ position: 'absolute', top: 6, end: 6, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: c.red, alignItems: 'center', justifyContent: 'center' }}><T w="b" size={10} color="#fff" style={{ lineHeight: 14 }}>{badge}</T></View>}
          </Pressable>
        )}
      </View>
      {!!subtitle && <T size={13} color={c.onDark}>{subtitle}</T>}
      {children}
    </View>
  );
}

export function Page({ children, header, pad = true }: { children: React.ReactNode; header: React.ReactNode; pad?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {header}
      <ScrollView contentContainerStyle={{ padding: pad ? 20 : 0, gap: 14, paddingBottom: 110 }} showsVerticalScrollIndicator={false}>{children}</ScrollView>
    </View>
  );
}
