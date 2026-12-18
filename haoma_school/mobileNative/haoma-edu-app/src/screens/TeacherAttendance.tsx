import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c } from '../theme';
import { AppHeader, Button, ErrorBox, Icon, Loading, T } from '../ui';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';
import type { AttendanceMark } from '../data/types';

const OPTS: { k: AttendanceMark; t: string; col: string }[] = [{ k: 'present', t: 'حاضر', col: c.green }, { k: 'late', t: 'متأخر', col: c.amber }, { k: 'absent', t: 'غائب', col: c.red }];

export default function TeacherAttendance() {
  const insets = useSafeAreaInsets();
  const { signOut } = useSession();
  const { data, error, loading, reload } = useAsync(() => api.getRoster(), []);
  const [marks, setMarks] = useState<Record<string, AttendanceMark>>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setMarks(Object.fromEntries(data.students.map((s, i) => [s.id, i === 2 ? 'absent' : i === 4 ? 'late' : 'present']))); }, [data]);
  const count = (k: AttendanceMark) => Object.values(marks).filter((m) => m === k).length;
  async function save() {
    if (!data) return;
    setSaving(true);
    try { const r = await api.saveAttendance(data.id, marks); Alert.alert('تم الحفظ', `تم حفظ حضور ${r.saved} طالباً.`); } catch (e) { Alert.alert('تعذّر الحفظ', (e as Error).message); } finally { setSaving(false); }
  }
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <AppHeader title="تسجيل الحضور" subtitle={data ? `${data.title} · ${data.subject} · ${data.period}` : ''}>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          {([['حاضر', count('present'), '#7be0a4'], ['متأخر', count('late'), '#ffc66b'], ['غائب', count('absent'), '#ff9aa6']] as [string, number, string][]).map(([l, n, col]) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.12)' }}><T w="x" size={18} color={col} style={{ lineHeight: 24 }}>{n}</T><T w="b" size={12} color="#fff">{l}</T></View>
          ))}
        </View>
      </AppHeader>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130 }}>
        {loading && <Loading />}
        {error && <ErrorBox message={error} onRetry={reload} />}
        {data?.students.map((s) => (
          <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}><T w="x" size={15} color={c.brand} style={{ lineHeight: 20 }}>{s.name[0]}</T></View>
            <T w="b" size={14} style={{ flex: 1 }}>{s.name}</T>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {OPTS.map((o) => (
                <Pressable key={o.k} accessibilityRole="button" accessibilityLabel={`${s.name}: ${o.t}`} accessibilityState={{ selected: marks[s.id] === o.k }} onPress={() => setMarks((m) => ({ ...m, [s.id]: o.k }))} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9, backgroundColor: marks[s.id] === o.k ? o.col : '#f3ecfb' }}>
                  <T w="b" size={12} color={marks[s.id] === o.k ? '#fff' : c.muted}>{o.t}</T>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={signOut} style={{ marginTop: 18, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', padding: 12 }}><Icon name="logout" size={18} color={c.muted} /><T w="b" size={14} color={c.muted}>تسجيل الخروج</T></Pressable>
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 0, start: 0, end: 0, padding: 20, paddingBottom: Math.max(insets.bottom, 12) + 8, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: c.line }}>
        <Button title="حفظ الحضور" onPress={save} loading={saving} disabled={!data} />
      </View>
    </View>
  );
}
