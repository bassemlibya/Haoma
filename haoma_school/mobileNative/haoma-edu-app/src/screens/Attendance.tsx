import React from 'react';
import { View } from 'react-native';
import { c } from '../theme';
import { AppHeader, Card, ErrorBox, Icon, Loading, Page, T } from '../ui';
import { ChildChips } from '../components/ChildChips';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';
import type { DayStatus } from '../data/types';

const WD = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const dot: Record<DayStatus, string> = { present: c.green, late: '#d97706', absent: c.red };

export default function Attendance() {
  const { childId } = useSession();
  const { data, error, loading, reload } = useAsync(() => api.getAttendance(childId!, '2026-12'), [childId]);
  const today = new Date(); 
  return (
    <Page header={<AppHeader title="الحضور" subtitle={data ? `${MONTHS[data.month]} ${data.year}` : ''}><ChildChips /></AppHeader>}>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (() => {
        const first = new Date(data.year, data.month, 1).getDay();
        const count = new Date(data.year, data.month + 1, 0).getDate();
        const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
        while (cells.length % 7) cells.push(null);
        const isNow = today.getFullYear() === data.year && today.getMonth() === data.month;
        return (<>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {([['حضور', data.totals.present, c.green], ['تأخر', data.totals.late, c.amber], ['غياب', data.totals.absent, c.red]] as [string, number, string][]).map(([l, v, col]) => (
              <Card key={l} pad={12} style={{ flex: 1, alignItems: 'center' }}><T w="x" size={24} color={col}>{v}</T><T w="b" size={12} color={c.muted}>{l}</T></Card>
            ))}
          </View>
          <Card pad={14}>
            <View style={{ flexDirection: 'row', marginBottom: 6 }}>{WD.map((w) => <T key={w} w="b" size={11} color={c.muted} style={{ flex: 1, textAlign: 'center' }}>{w}</T>)}</View>
            {Array.from({ length: cells.length / 7 }, (_, r) => (
              <View key={r} style={{ flexDirection: 'row' }}>
                {cells.slice(r * 7, r * 7 + 7).map((d, i) => {
                  const off = i >= 5; const sel = isNow && d === today.getDate(); const st = d ? data.days[d] : undefined;
                  return (
                    <View key={i} style={{ flex: 1, alignItems: 'center', paddingVertical: 5, margin: 1, borderRadius: 12, backgroundColor: sel ? c.brand : 'transparent', minHeight: 40 }}>
                      {d !== null && <T w={sel ? 'x' : 'b'} size={14} color={sel ? '#fff' : off ? '#7d6c97' : c.ink} style={{ lineHeight: 20 }}>{d}</T>}
                      {st && <View style={{ width: 7, height: 7, borderRadius: 4, marginTop: 2, backgroundColor: sel ? '#fff' : dot[st] }} />}
                    </View>
                  );
                })}
              </View>
            ))}
          </Card>
          {data.lastAbsence && (
            <Card pad={12} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.redBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={20} color={c.red} /></View>
              <View style={{ flex: 1 }}><T w="x" size={14}>{data.lastAbsence.label}</T><T size={12} color={c.muted}>{data.lastAbsence.note}</T></View>
            </Card>
          )}
        </>);
      })()}
    </Page>
  );
}
