import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, Alert,
} from 'react-native';
import { format, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAppData } from '../src/stores/hooks';
import { deleteTransaction } from '../src/stores/storage';
import SegmentedControl from '../src/components/SegmentedControl';
import { formatYen } from '../src/utils/format';
import type { Transaction } from '../src/types';

const GROUP_OPTIONS = ['日付別', 'カテゴリ別', '口座別', '支払元別'];

export default function HistoryPage() {
  const { data, loading, reload } = useAppData();
  const [search, setSearch] = useState('');
  const [groupIdx, setGroupIdx] = useState(0);

  const filteredTxns = useMemo(() => {
    if (!data) return [];
    let txns = [...data.transactions].sort(
      (a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()
    );
    if (search) {
      const q = search.toLowerCase();
      txns = txns.filter((t) => {
        const cat = data.categories.find((c) => c.id === t.categoryId);
        return (
          t.memo.toLowerCase().includes(q) ||
          (cat?.name || '').toLowerCase().includes(q)
        );
      });
    }
    return txns;
  }, [data, search]);

  const grouped = useMemo(() => {
    if (!data) return new Map<string, Transaction[]>();
    const map = new Map<string, Transaction[]>();
    filteredTxns.forEach((t) => {
      let key: string;
      if (groupIdx === 0) {
        key = t.date;
      } else if (groupIdx === 1) {
        const cat = data.categories.find((c) => c.id === t.categoryId);
        key = cat?.name || '不明';
      } else if (groupIdx === 2) {
        const acc = data.accounts.find((a) => a.id === t.accountId);
        key = acc?.name || '未設定';
      } else {
        const pm = data.paymentMethods.find((p) => p.id === t.paymentMethodId);
        key = pm?.name || '未設定';
      }
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    });
    return map;
  }, [data, filteredTxns, groupIdx]);

  const handleDelete = (id: string) => {
    Alert.alert('削除確認', 'この取引を削除しますか？', [
      { text: 'キャンセル' },
      {
        text: '削除', style: 'destructive',
        onPress: async () => { await deleteTransaction(id); reload(); },
      },
    ]);
  };

  const formatGroupKey = (key: string) => {
    if (groupIdx === 0) {
      try {
        return format(parseISO(key), 'yyyy年M月d日（E）', { locale: ja });
      } catch { return key; }
    }
    return key;
  };

  if (loading || !data) {
    return <View style={styles.center}><Text>読み込み中...</Text></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Search */}
      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="検索（メモ・カテゴリ）..."
        placeholderTextColor="#AAA"
      />

      {/* Group Switch */}
      <View style={styles.section}>
        <SegmentedControl options={GROUP_OPTIONS} selectedIndex={groupIdx} onSelect={setGroupIdx} />
      </View>

      {/* Transaction List */}
      {filteredTxns.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>取引がありません</Text>
        </View>
      ) : (
        Array.from(grouped.entries()).map(([key, txns]) => (
          <View key={key} style={styles.group}>
            <Text style={styles.groupTitle}>{formatGroupKey(key)}</Text>
            {txns.map((t) => {
              const cat = data.categories.find((c) => c.id === t.categoryId);
              return (
                <TouchableOpacity
                  key={t.id}
                  style={styles.txnRow}
                  onLongPress={() => handleDelete(t.id)}
                >
                  <View style={[styles.catDot, { backgroundColor: cat?.color || '#999' }]} />
                  <View style={styles.txnInfo}>
                    <Text style={styles.txnCategory}>{cat?.name || '不明'}</Text>
                    {t.memo ? <Text style={styles.txnMemo}>{t.memo}</Text> : null}
                  </View>
                  <Text style={[
                    styles.txnAmount,
                    { color: t.type === 'income' ? '#2ECC71' : '#333' },
                  ]}>
                    {t.type === 'income' ? '+' : '-'}{formatYen(t.amount)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))
      )}

      {/* Recurring Transactions */}
      {data.recurringTransactions.length > 0 && (
        <View style={styles.recurringSection}>
          <Text style={styles.sectionTitle}>定期取引</Text>
          {data.recurringTransactions.filter((r) => r.enabled).map((r) => {
            const cat = data.categories.find((c) => c.id === r.categoryId);
            return (
              <View key={r.id} style={styles.recurringRow}>
                <Text style={styles.recurringDay}>毎月{r.dayOfMonth}日</Text>
                <Text style={styles.recurringName}>{cat?.name || '不明'}{r.memo ? `: ${r.memo}` : ''}</Text>
                <Text style={styles.recurringAmount}>{formatYen(r.amount)}</Text>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchInput: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
  },
  section: { marginBottom: 16 },
  emptyContainer: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 15, color: '#999' },
  group: { marginBottom: 16 },
  groupTitle: { fontSize: 14, fontWeight: '600', color: '#666', marginBottom: 8, paddingLeft: 4 },
  txnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 4,
  },
  catDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  txnInfo: { flex: 1 },
  txnCategory: { fontSize: 15 },
  txnMemo: { fontSize: 12, color: '#888', marginTop: 2 },
  txnAmount: { fontSize: 16, fontWeight: '600' },
  recurringSection: { marginTop: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 12 },
  recurringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 4,
  },
  recurringDay: { fontSize: 13, color: '#007AFF', fontWeight: '600', width: 70 },
  recurringName: { flex: 1, fontSize: 14 },
  recurringAmount: { fontSize: 14, fontWeight: '600' },
});
