import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { c } from '../theme';
import { AppHeader, Card, Chip, ErrorBox, Icon, Loading, Page, T } from '../ui';
import { ChildChips } from '../components/ChildChips';
import { api } from '../services/api';
import { useAsync } from '../services/useAsync';
import { useSession } from '../state/session';

const fmt = (n: number) => n.toLocaleString('en-US');

export default function Fees() {
  const { childId } = useSession();
  const { data, error, loading, reload } = useAsync(() => api.getFees(childId!), [childId]);
  const [paying, setPaying] = useState(false);
  async function pay() {
    const due = data?.installments.find((i) => i.status === 'due');
    if (!due) return;
    setPaying(true);
    try { const r = await api.startPayment(due.id); Alert.alert('الدفع', r.message); } catch (e) { Alert.alert('تعذّر الدفع', (e as Error).message); } finally { setPaying(false); }
  }
  return (
    <Page header={<AppHeader title="الرسوم الدراسية" subtitle="العام 2026-2027"><ChildChips /></AppHeader>}>
      {loading && <Loading />}
      {error && <ErrorBox message={error} onRetry={reload} />}
      {data && (<>
        <Card pad={18} style={{ backgroundColor: c.brand, borderColor: c.brand }}>
          <T w="b" size={13} color="#e6d6fa">المبلغ المستحق</T>
          <T w="x" size={36} color="#fff" style={{ lineHeight: 50 }}>{data.due.toFixed(2)} <T w="b" size={18} color="#fff">{data.currency}</T></T>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,.22)', marginTop: 6 }}><View style={{ height: 8, borderRadius: 4, width: `${(data.paid / data.total) * 100}%`, backgroundColor: '#fff' }} /></View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}><T size={12} color="#e6d6fa">مدفوع {fmt(data.paid)}</T><T size={12} color="#e6d6fa">من {fmt(data.total)} {data.currency}</T></View>
          <Pressable accessibilityRole="button" onPress={pay} disabled={paying || data.due === 0} style={{ marginTop: 16, height: 50, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', opacity: paying ? 0.7 : 1 }}>
            <T w="x" size={16} color={c.brand}>{paying ? 'جارٍ التحويل…' : 'ادفع الآن'}</T>
          </Pressable>
        </Card>
        <Card>
          <T w="x" size={16}>الأقساط</T>
          {data.installments.map((i) => {
            const ok = i.status === 'paid'; const due = i.status === 'due';
            return (
              <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: 1, borderTopColor: c.line, marginTop: 6 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? c.greenBg : due ? c.redBg : c.tint }}><Icon name={ok ? 'check' : 'clock'} size={18} color={ok ? c.green : due ? c.red : c.muted} /></View>
                <View style={{ flex: 1 }}><T w="x" size={15}>{i.name}</T><T size={12} color={c.muted}>استحقاق {i.dueLabel}</T></View>
                {ok ? <Chip text="مدفوع" color={c.green} bg={c.greenBg} /> : due ? <Chip text="مستحق" color={c.red} bg={c.redBg} /> : <Chip text="قادم" color={c.muted} bg={c.tint} />}
              </View>
            );
          })}
        </Card>
        <Card pad={14} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Icon name="receipt" size={22} color={c.brand} /><T w="b" size={14}>الإيصالات والسندات السابقة</T></Card>
      </>)}
    </Page>
  );
}
