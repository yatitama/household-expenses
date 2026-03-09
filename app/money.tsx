import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useAppData } from '../src/stores/hooks';
import ProgressBar from '../src/components/ProgressBar';
import { formatYen } from '../src/utils/format';

export default function MoneyPage() {
  const { data, loading } = useAppData();

  if (loading || !data) {
    return <View style={styles.center}><Text>読み込み中...</Text></View>;
  }

  const totalAssets = data.accounts.reduce((s, a) => s + a.balance, 0);

  // Group accounts by member
  const memberGroups = new Map<string, typeof data.accounts>();
  data.accounts.forEach((acc) => {
    const key = acc.memberId;
    if (!memberGroups.has(key)) memberGroups.set(key, []);
    memberGroups.get(key)!.push(acc);
  });

  const getMemberName = (memberId: string) => {
    if (memberId === 'shared') return '共通';
    return data.members.find((m) => m.id === memberId)?.name || '不明';
  };

  // Unlinked payment methods
  const unlinkedMethods = data.paymentMethods.filter((pm) => !pm.linkedAccountId);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Total Assets */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>総資産</Text>
        <Text style={styles.totalAmount}>{formatYen(totalAssets)}</Text>
      </View>

      {/* Account Grid */}
      {data.accounts.length === 0 ? (
        <View style={styles.emptySection}>
          <Text style={styles.emptyText}>口座が登録されていません</Text>
          <Text style={styles.emptySubText}>設定タブから口座を追加してください</Text>
        </View>
      ) : (
        Array.from(memberGroups.entries()).map(([memberId, accounts]) => (
          <View key={memberId} style={styles.memberSection}>
            <Text style={styles.memberName}>{getMemberName(memberId)}</Text>
            {accounts.sort((a, b) => a.order - b.order).map((acc) => (
              <View key={acc.id} style={styles.accountRow}>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{acc.name}</Text>
                  {acc.unsettledAmount > 0 && (
                    <Text style={styles.unsettled}>(未精算: {formatYen(acc.unsettledAmount)})</Text>
                  )}
                </View>
                <Text style={styles.accountBalance}>{formatYen(acc.balance)}</Text>
              </View>
            ))}
          </View>
        ))
      )}

      {/* Savings Goals */}
      {data.savingsGoals.length > 0 && (
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>貯金目標</Text>
          {data.savingsGoals.map((goal) => {
            const progress = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
            return (
              <View key={goal.id} style={styles.goalCard}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.goalPeriod}>{goal.startDate} ~ {goal.endDate}</Text>
                </View>
                <ProgressBar progress={progress} color="#4ECDC4" />
                <View style={styles.goalFooter}>
                  <Text style={styles.goalPercent}>{Math.round(progress * 100)}%</Text>
                  <Text style={styles.goalAmounts}>
                    {formatYen(goal.currentAmount)} / {formatYen(goal.targetAmount)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Unlinked Payment Methods */}
      {unlinkedMethods.length > 0 && (
        <View style={styles.goalsSection}>
          <Text style={styles.sectionTitle}>紐付けなしカード</Text>
          {unlinkedMethods.map((pm) => (
            <View key={pm.id} style={styles.unlinkedRow}>
              <Text style={styles.unlinkedName}>{pm.name}（紐付け口座なし）</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  totalCard: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: { color: '#FFFFFFCC', fontSize: 14, marginBottom: 4 },
  totalAmount: { color: '#FFFFFF', fontSize: 32, fontWeight: '700' },
  emptySection: { alignItems: 'center', paddingVertical: 32 },
  emptyText: { fontSize: 15, color: '#666' },
  emptySubText: { fontSize: 13, color: '#999', marginTop: 4 },
  memberSection: { marginBottom: 16 },
  memberName: { fontSize: 15, fontWeight: '600', color: '#555', marginBottom: 8, paddingLeft: 4 },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 6,
  },
  accountInfo: { flex: 1 },
  accountName: { fontSize: 15 },
  unsettled: { fontSize: 12, color: '#E67E22', marginTop: 2 },
  accountBalance: { fontSize: 16, fontWeight: '600' },
  goalsSection: { marginTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 12 },
  goalCard: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  goalName: { fontSize: 15, fontWeight: '500' },
  goalPeriod: { fontSize: 12, color: '#888' },
  goalFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  goalPercent: { fontSize: 13, color: '#4ECDC4', fontWeight: '600' },
  goalAmounts: { fontSize: 13, color: '#666' },
  unlinkedRow: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 6,
  },
  unlinkedName: { fontSize: 14, color: '#E67E22' },
});
