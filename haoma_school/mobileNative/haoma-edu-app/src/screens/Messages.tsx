import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { c } from '../theme';
import { AppHeader, Chip, ErrorBox, Loading, Page, T } from '../ui';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import type { RootParams } from '../navigation';
import type { Message } from '../data/types';

const TABS: { key: 'all' | Message['kind']; label: string }[] = [{ key: 'all', label: 'الكل' }, { key: 'message', label: 'الرسائل' }, { key: 'announcement', label: 'الإعلانات' }, { key: 'alert', label: 'التنبيهات' }];

export default function Messages({ navigation }: NativeStackScreenProps<RootParams, 'Messages'>) {
  const { data, error, loading, reload } = useAsync(() => api.getMessages(), []);
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('all');
  const list = (data ?? []).filter((m) => tab === 'all' || m.kind === tab);
  return (
    <Page header={<AppHeader title="الرسائل" subtitle="رسائل المدرسة والمعلمين والإعلانات" onBack={() => navigation.goBack()} />}>
      <View style={{ flexDirection: 'row', backgroundColor: c.tint, borderRadius: 14, padding: 4 }}>
        {TABS.map((t) => (
          <Pressable key={t.key} accessibilityRole="button" accessibilityState={{ selected: tab === t.key }} onPress={() => setTab(t.key)} style={{ flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center', backgroundColor: tab === t.key ? '#fff' : 'transparent' }}>
            <T w="b" size={13} color={tab === t.key ? c.brand : c.muted}>{t.label}</T>
          </Pressable>
        ))}
      </View>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {list.map((m) => (
        <View key={m.id} style={{ flexDirection: 'row', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: c.line }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: m.color, alignItems: 'center', justifyContent: 'center' }}><T w="x" size={18} color="#fff" style={{ lineHeight: 24 }}>{m.initial}</T></View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T w="b" size={15}>{m.from}</T><T size={12} color={c.muted}>{m.time}</T></View>
            <T size={13} color={c.muted}>{m.body}</T>
            {m.viaWhatsApp && <Chip text="واتساب" color="#1f7a45" bg={c.greenBg} />}
          </View>
          {m.unread > 0 && <View style={{ alignSelf: 'center', minWidth: 22, height: 22, borderRadius: 11, backgroundColor: c.brand, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><T w="x" size={12} color="#fff" style={{ lineHeight: 16 }}>{m.unread}</T></View>}
        </View>
      ))}
    </Page>
  );
}
