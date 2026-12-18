import React from 'react';
import { Pressable, View } from 'react-native';
import { NavigationContainer, DefaultTheme, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { c } from './theme';
import { Icon, IconName, T } from './ui';
import { useSession } from './state/session';
import Welcome from './screens/Welcome';
import Login from './screens/Login';
import Home from './screens/Home';
import Schedule from './screens/Schedule';
import Attendance from './screens/Attendance';
import Results from './screens/Results';
import Fees from './screens/Fees';
import Messages from './screens/Messages';
import TeacherAttendance from './screens/TeacherAttendance';

export type RootParams = { Welcome: undefined; Login: undefined; Main: undefined; Messages: undefined; Teacher: undefined };
export type TabParams = { Home: undefined; Schedule: undefined; Attendance: undefined; Results: undefined; Fees: undefined };

const Stack = createNativeStackNavigator<RootParams>();
const Tabs = createBottomTabNavigator<TabParams>();
const TAB_META: Record<keyof TabParams, { label: string; icon: IconName }> = {
  Home: { label: 'الرئيسية', icon: 'home' }, Schedule: { label: 'الجدول', icon: 'cal' }, Attendance: { label: 'الحضور', icon: 'check' },
  Results: { label: 'النتائج', icon: 'chart' }, Fees: { label: 'الرسوم', icon: 'wallet' }
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 8) + 4, paddingHorizontal: 8 }}>
      {state.routes.map((r, i) => {
        const on = state.index === i; const m = TAB_META[r.name as keyof TabParams]; const col = on ? c.brand : '#7d6c97';
        return (
          <Pressable key={r.key} accessibilityRole="tab" accessibilityLabel={m.label} accessibilityState={{ selected: on }} onPress={() => navigation.navigate(r.name)} style={{ flex: 1, alignItems: 'center', gap: 2, minHeight: 48 }}>
            <Icon name={m.icon} size={24} color={col} stroke={on ? 2 : 1.7} />
            <T w={on ? 'x' : 'b'} size={11} color={col} style={{ lineHeight: 16 }}>{m.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

function ParentTabs() {
  return (
    <Tabs.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="Home" component={Home} /><Tabs.Screen name="Schedule" component={Schedule} /><Tabs.Screen name="Attendance" component={Attendance} />
      <Tabs.Screen name="Results" component={Results} /><Tabs.Screen name="Fees" component={Fees} />
    </Tabs.Navigator>
  );
}

const linking: LinkingOptions<RootParams> = {
  prefixes: [], config: ({ screens: { Welcome: '', Login: 'login', Main: { screens: { Home: 'home', Schedule: 'schedule', Attendance: 'attendance', Results: 'results', Fees: 'fees' } }, Messages: 'messages', Teacher: 'teacher' } }) as LinkingOptions<RootParams>['config']
};

export default function Navigation() {
  const { session } = useSession();
  return (
    <NavigationContainer linking={linking} theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: c.bg } }}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {!session ? (<><Stack.Screen name="Welcome" component={Welcome} /><Stack.Screen name="Login" component={Login} /></>)
          : session.role === 'teacher' ? (<Stack.Screen name="Teacher" component={TeacherAttendance} />)
          : (<><Stack.Screen name="Main" component={ParentTabs} /><Stack.Screen name="Messages" component={Messages} /></>)}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
