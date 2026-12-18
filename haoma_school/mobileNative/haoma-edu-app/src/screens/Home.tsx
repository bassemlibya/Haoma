import React from 'react';
import { View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { c } from '../theme';
import { AppHeader, Card, Chip, ErrorBox, Icon, Loading, Page, T } from '../ui';
import { ChildChips } from '../components/ChildChips';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';
import type { TabParams } from '../navigation';

export default function Home({ navigation }: BottomTabScreenProps<TabParams, 'Home'>) {
  const { childId } = useSession();
  const { data, error, loading, reload } = useAsync(() => api.getHome(childId!), [childId]);
  const header = (
    <AppHeader title={data?.greeting ?? 'مرحباً'} subtitle={data?.dateLabel} badge={3} onBell={() => navigation.getParent()?.navigate('Messages')}><ChildChips /></AppHeader>
  );
  return (
    <Page header={header}>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (<>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T w="b" size={16}>اليوم</T>
            {data.today.status === 'present' && <Chip text={`حاضر ${data.today.arrival}`} color={c.green} bg={c.greenBg} />}
            {data.today.status === 'late' && <Chip text={`متأخر ${data.today.arrival}`} color={c.amber} bg={c.amberBg} />}
            {data.today.status === 'absent' && <Chip text="غائب" color={c.red} bg={c.redBg} />}
          </View>
          {data.today.period && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}><Icon name="clock" size={24} color={c.brand} /></View>
              <View><T w="x" size={15}>{data.today.period.title}</T><T size={13} color={c.muted}>{data.today.period.time} · {data.today.period.teacher}</T></View>
            </View>
          )}
        </Card>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[['الحضور', `${data.stats.attendance}%`, c.green], ['المعدل', `${data.stats.average}%`, c.brand], ['المستحق', `${data.stats.due} د.ل`, c.red]].map(([l, v, col]) => (
            <Card key={l} pad={12} style={{ flex: 1 }}><T w="b" size={12} color={c.muted}>{l}</T><T w="x" size={20} color={col}>{v}</T></Card>
          ))}
        </View>
        <Card>
          <T w="x" size={16}>الإعلانات</T>
          {data.announcements.map((a) => (
            <View key={a.id} style={{ flexDirection: 'row', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: c.line, marginTop: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c.brandLight, marginTop: 10 }} />
              <View style={{ flex: 1 }}><T w="b" size={14}>{a.title}</T><T size={12} color={c.muted}>{a.sub}</T></View>
            </View>
          ))}
        </Card>
      </>)}
    </Page>
  );
}
