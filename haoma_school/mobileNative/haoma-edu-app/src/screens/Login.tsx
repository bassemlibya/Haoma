import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c, font, radius } from '../theme';
import { Button, Icon, IconName, T } from '../ui';
import { logoDark } from '../assets/logo';
import { useSession } from '../state/session';
import type { Role } from '../data/types';

function Field({ label, icon, error, secure, ...rest }: { label: string; icon: IconName; error?: string; secure?: boolean } & React.ComponentProps<typeof TextInput>) {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={{ gap: 6 }}>
      <T w="b" size={14}>{label}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: radius.ctl, borderWidth: 1.5, borderColor: error ? c.red : c.line, backgroundColor: '#fff', paddingHorizontal: 14, gap: 10 }}>
        <Icon name={icon} size={20} color="#8d7aa8" />
        <TextInput {...rest} secureTextEntry={hidden} placeholderTextColor="#a999bf" style={{ flex: 1, fontFamily: font.medium, fontSize: 16, color: c.ink, textAlign: 'right', writingDirection: 'rtl' }} />
        {secure && <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور'} onPress={() => setHidden(!hidden)} hitSlop={10}><Icon name="eye" size={20} color="#8d7aa8" /></Pressable>}
      </View>
      {!!error && <T w="b" size={13} color={c.red}>{error}</T>}
    </View>
  );
}

export default function Login() {
  const insets = useSafeAreaInsets();
  const { signIn } = useSession();
  const [role, setRole] = useState<Role>('parent');
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState<{ u?: string; p?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit() {
    const e: typeof err = {};
    if (!u.trim()) e.u = 'هذا الحقل مطلوب.';
    if (!p) e.p = 'هذا الحقل مطلوب.';
    setErr(e);
    if (e.u || e.p) return;
    setBusy(true);
    try { await signIn(u.trim(), p, role); } catch (x) { setErr({ form: (x as Error).message }); } finally { setBusy(false); }
  }
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ backgroundColor: c.dark, paddingTop: Math.max(insets.top, 16) + 12, paddingHorizontal: 24, paddingBottom: 64 }}>
          <SvgXml xml={logoDark} width={176} height={26} />
          <T w="x" size={26} color="#fff" style={{ marginTop: 20 }}>أهلاً بك في HAOMA EDU</T>
        </View>
        <View style={{ flex: 1, marginTop: -32, backgroundColor: c.bg, borderTopStartRadius: 28, borderTopEndRadius: 28, padding: 24, gap: 16 }}>
          <View style={{ flexDirection: 'row', backgroundColor: c.tint, borderRadius: radius.ctl, padding: 4 }}>
            {([['parent', 'ولي أمر'], ['teacher', 'معلم']] as [Role, string][]).map(([r, t]) => (
              <Pressable key={r} accessibilityRole="button" accessibilityState={{ selected: role === r }} onPress={() => setRole(r)} style={{ flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center', backgroundColor: role === r ? '#fff' : 'transparent' }}>
                <T w="b" size={14} color={role === r ? c.brand : c.muted}>{t}</T>
              </Pressable>
            ))}
          </View>
          <Field label="البريد الإلكتروني أو اسم المستخدم" icon="user" value={u} onChangeText={setU} autoCapitalize="none" autoComplete="username" placeholder="manager@school.edu.ly" error={err.u} />
          <Field label="كلمة المرور" icon="lock" value={p} onChangeText={setP} secure autoComplete="current-password" placeholder="••••••••" error={err.p} />
          {!!err.form && <View style={{ backgroundColor: c.redBg, borderRadius: radius.ctl, padding: 12 }}><T w="b" size={14} color={c.red}>{err.form}</T></View>}
          <Button title="تسجيل الدخول" onPress={submit} loading={busy} />
          <T size={12} color={c.muted} style={{ textAlign: 'center' }}>وضع تجريبي: أدخل أي اسم مستخدم وكلمة مرور.</T>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
