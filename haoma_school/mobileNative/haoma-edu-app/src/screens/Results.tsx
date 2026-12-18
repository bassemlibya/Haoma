import React from 'react';
import { View } from 'react-native';
import { c } from '../theme';
import { AppHeader, Card, ErrorBox, Loading, Page, T } from '../ui';
import { ChildChips } from '../components/ChildChips';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';

export default function Results() {
  const { childId } = useSession();
  const { data, error, loading, reload } = useAsync(() => api.getResults(childId!), [childId]);
  return (
    <Page header={<AppHeader title="الامتحانات والنتائج" subtitle="الفصل الأول 2026-2027"><ChildChips /></AppHeader>}>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (<>
        <Card pad={16} style={{ backgroundColor: c.brand, borderColor: c.brand }}>
          <T w="b" size={12} color="#e6d6fa">الامتحان القادم</T>
          <T w="x" size={20} color="#fff">{data.next.subject}</T>
          <T size={13} color="#e6d6fa">{data.next.when}</T>
        </Card>
        <Card>
          <T w="x" size={16} style={{ marginBottom: 12 }}>جدول الامتحانات</T>
          <View style={{ gap: 12 }}>
            {data.exams.map((e) => (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 56, alignItems: 'center', backgroundColor: c.tint, borderRadius: 12, paddingVertical: 6 }}><T w="x" size={16} color={c.brand} style={{ lineHeight: 22 }}>{e.day}</T><T size={11} color={c.muted}>{e.weekday}</T></View>
                <View style={{ flex: 1 }}><T w="x" size={15}>{e.subject}</T><T size={12} color={c.muted}>{e.time}</T></View>
              </View>
            ))}
          </View>
        </Card>
        <Card>
          <T w="x" size={16} style={{ marginBottom: 12 }}>آخر النتائج</T>
          <View style={{ gap: 12 }}>
            {data.grades.map((g) => (
              <View key={g.subject}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}><T w="b" size={13}>{g.subject}</T><T w="b" size={13} color={c.brand}>{g.score}</T></View>
                <View style={{ height: 8, borderRadius: 4, backgroundColor: c.tint }}><View style={{ height: 8, borderRadius: 4, width: `${g.score}%`, backgroundColor: c.brand }} /></View>
              </View>
            ))}
          </View>
        </Card>
      </>)}
    </Page>
  );
}
