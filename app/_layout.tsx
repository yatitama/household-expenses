import { Tabs } from 'expo-router';
import { Text } from 'react-native';

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    '収支': '📊',
    'お金': '💰',
    '追加': '➕',
    '履歴': '📋',
    '設定': '⚙️',
  };
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{icons[label] || '•'}</Text>;
}

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: { paddingBottom: 4, height: 56 },
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '収支',
          tabBarIcon: ({ focused }) => <TabIcon label="収支" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="money"
        options={{
          title: 'お金',
          tabBarIcon: ({ focused }) => <TabIcon label="お金" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '追加',
          tabBarIcon: ({ focused }) => <TabIcon label="追加" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: '履歴',
          tabBarIcon: ({ focused }) => <TabIcon label="履歴" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '設定',
          tabBarIcon: ({ focused }) => <TabIcon label="設定" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
