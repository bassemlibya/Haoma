import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { c } from '../theme';
import { AppHeader, Card, Chip, ErrorBox, Icon, Loading, Page, T } from '../ui';
import { ChildChips } from '../components/ChildChips';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export default function Schedule() {
  const { childId } = useSession();
  const today = new Date().getDay();
  const [day, setDay] = useState(today >= 0 && today <= 4 ? today : 0);
  const { data, error, loading, reload } = useAsync(() => api.getTimetable(childId!, day), [childId, day]);
  const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
  const isToday = day === today;
  return (
    <Page header={<AppHeader title="الجدول الدراسي" subtitle="الأسبوع الحالي"><ChildChips /></AppHeader>}>
      <View style={{ flexDirection: 'row', gap: 6, backgroundColor: c.dark, padding: 8, borderRadius: 16, marginTop: -34 }}>
        {DAYS.map((d, i) => (
          <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected: i === day }} onPress={() => setDay(i)} style={{ flex: 1, paddingVertical: 8, borderRadius: 12, alignItems: 'center', backgroundColor: i === day ? c.brandLight : 'rgba(255,255,255,.1)' }}>
            <T w={i === day ? 'x' : 'b'} size={12} color={i === day ? '#fff' : c.onDark}>{d}</T>
          </Pressable>
        ))}
      </View>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data?.map((p) => {
        const active = isToday && !p.isBreak && nowMin >= mins(p.start) && nowMin < mins(p.end);
        if (p.isBreak) return (
          <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 30, borderRadius: 10, backgroundColor: c.tint }}>
            <Icon name="clock" size={14} color={c.muted} /><T w="b" size={13} color={c.muted}>استراحة · {p.start}</T>
          </View>
        );
        return (
          <Card key={p.id} pad={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: active ? c.brand : '#fff', borderColor: active ? c.brand : c.line }}>
            <T w="b" size={13} color={active ? '#e6d6fa' : c.muted} style={{ width: 48, textAlign: 'center' }}>{p.start}</T>
            <View style={{ flex: 1 }}><T w="x" size={16} color={active ? '#fff' : c.ink}>{p.subject}</T><T size={12} color={active ? '#e6d6fa' : c.muted}>{p.teacher} · {p.label}</T></View>
            {active && <Chip text="الآن" color="#fff" bg="rgba(255,255,255,.22)" />}
          </Card>
        );
      })}
    </Page>
  );
}
