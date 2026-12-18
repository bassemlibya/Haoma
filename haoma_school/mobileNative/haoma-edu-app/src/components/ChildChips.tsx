import React from 'react';
import { Pressable, View } from 'react-native';
import { c } from '../theme';
import { T } from '../ui';
import { useSession } from '../state/session';

export function ChildChips() {
  const { session, childId, setChildId } = useSession();
  if (!session) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
      {session.children.map((ch) => {
        const on = ch.id === childId;
        return (
          <Pressable key={ch.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setChildId(ch.id)}
            style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: on ? c.brandLight : 'rgba(255,255,255,.14)' }}>
            <T w="b" size={13} color={on ? '#fff' : '#e6d6fa'}>{ch.name} · {ch.grade}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
