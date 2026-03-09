import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, Share,
} from 'react-native';
import { useAppData } from '../src/stores/hooks';
import SegmentedControl from '../src/components/SegmentedControl';
import {
  addMember, updateMember, deleteMember,
  addCategory, deleteCategory,
  addPaymentMethod, deletePaymentMethod,
  addRecurringTransaction, deleteRecurringTransaction,
  addSavingsGoal, deleteSavingsGoal,
  exportData, importData, resetAllData,
  addAccount, deleteAccount,
} from '../src/stores/storage';
import { formatYen } from '../src/utils/format';
import type { TransactionType } from '../src/types';

interface AccordionProps {
  title: string;
  children: React.ReactNode;
}

function Accordion({ title, children }: AccordionProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.accordion}>
      <TouchableOpacity style={styles.accordionHeader} onPress={() => setOpen(!open)}>
        <Text style={styles.accordionTitle}>{open ? '▼' : '▶'} {title}</Text>
      </TouchableOpacity>
      {open && <View style={styles.accordionBody}>{children}</View>}
    </View>
  );
}

export default function SettingsPage() {
  const { data, loading, reload } = useAppData();
  const [catTypeIdx, setCatTypeIdx] = useState(0);
  const [recTypeIdx, setRecTypeIdx] = useState(0);

  if (loading || !data) {
    return <View style={styles.center}><Text>読み込み中...</Text></View>;
  }

  // Add helpers
  const promptAdd = (title: string, onAdd: (name: string) => Promise<void>) => {
    Alert.prompt(title, '名前を入力', async (name) => {
      if (name?.trim()) { await onAdd(name.trim()); reload(); }
    });
  };

  const promptAddWithRole = () => {
    Alert.prompt('メンバー追加', '名前を入力', async (name) => {
      if (!name?.trim()) return;
      Alert.prompt('役割', '役割を入力（例: 夫, 妻, 子ども）', async (role) => {
        await addMember({ name: name.trim(), role: role?.trim() || '' });
        reload();
      });
    });
  };

  const confirmDelete = (message: string, onDelete: () => Promise<void>) => {
    Alert.alert('削除確認', message, [
      { text: 'キャンセル' },
      { text: '削除', style: 'destructive', onPress: async () => { await onDelete(); reload(); } },
    ]);
  };

  const handleExport = async () => {
    const json = await exportData();
    await Share.share({ message: json, title: '家計簿データ' });
  };

  const handleImport = () => {
    Alert.prompt('データインポート', 'JSONデータを貼り付け', async (json) => {
      if (!json?.trim()) return;
      try {
        await importData(json);
        reload();
        Alert.alert('完了', 'データをインポートしました');
      } catch {
        Alert.alert('エラー', '無効なJSONデータです');
      }
    });
  };

  const handleReset = () => {
    Alert.alert('全データ初期化', '全てのデータが削除されます。よろしいですか？', [
      { text: 'キャンセル' },
      {
        text: '初期化', style: 'destructive',
        onPress: async () => { await resetAllData(); reload(); Alert.alert('完了', 'データを初期化しました'); },
      },
    ]);
  };

  const catType: TransactionType = catTypeIdx === 0 ? 'expense' : 'income';
  const filteredCats = data.categories.filter((c) => c.type === catType);
  const recType: TransactionType = recTypeIdx === 0 ? 'expense' : 'income';
  const filteredRec = data.recurringTransactions.filter((r) => r.type === recType);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Members */}
      <Accordion title="メンバー管理">
        {data.members.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={styles.listItem}
            onLongPress={() => confirmDelete(`${m.name}を削除しますか？`, () => deleteMember(m.id))}
          >
            <Text style={styles.listItemText}>{m.name}（{m.role}）</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={promptAddWithRole}>
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Accounts */}
      <Accordion title="口座管理">
        {data.accounts.map((a) => (
          <TouchableOpacity
            key={a.id}
            style={styles.listItem}
            onLongPress={() => confirmDelete(`${a.name}を削除しますか？`, () => deleteAccount(a.id))}
          >
            <Text style={styles.listItemText}>{a.name}</Text>
            <Text style={styles.listItemSub}>{formatYen(a.balance)}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => promptAdd('口座追加', async (name) => {
            await addAccount({
              name, memberId: 'shared', balance: 0, unsettledAmount: 0,
              type: 'bank', order: data.accounts.length,
            });
          })}
        >
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Categories */}
      <Accordion title="カテゴリ管理">
        <SegmentedControl options={['支出', '収入']} selectedIndex={catTypeIdx} onSelect={setCatTypeIdx} />
        <View style={styles.spacer} />
        {filteredCats.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={styles.listItem}
            onLongPress={() => confirmDelete(`${c.name}を削除しますか？`, () => deleteCategory(c.id))}
          >
            <View style={[styles.colorDot, { backgroundColor: c.color }]} />
            <Text style={styles.listItemText}>{c.name}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => promptAdd('カテゴリ追加', async (name) => {
            const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
            await addCategory({
              name, type: catType,
              color: colors[filteredCats.length % colors.length],
              order: filteredCats.length,
            });
          })}
        >
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Payment Methods */}
      <Accordion title="支払い手段管理">
        {data.paymentMethods.map((pm) => (
          <TouchableOpacity
            key={pm.id}
            style={styles.listItem}
            onLongPress={() => confirmDelete(`${pm.name}を削除しますか？`, () => deletePaymentMethod(pm.id))}
          >
            <Text style={styles.listItemText}>{pm.name}（{pm.type}）</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => promptAdd('支払い手段追加', async (name) => {
            await addPaymentMethod({ name, type: 'credit' });
          })}
        >
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Recurring Transactions */}
      <Accordion title="定期取引管理">
        <SegmentedControl options={['支出を表示', '収入を表示']} selectedIndex={recTypeIdx} onSelect={setRecTypeIdx} />
        <View style={styles.spacer} />
        {filteredRec.map((r) => {
          const cat = data.categories.find((c) => c.id === r.categoryId);
          return (
            <TouchableOpacity
              key={r.id}
              style={styles.listItem}
              onLongPress={() => confirmDelete('この定期取引を削除しますか？', () => deleteRecurringTransaction(r.id))}
            >
              <Text style={styles.listItemText}>
                毎月{r.dayOfMonth}日: {cat?.name || '不明'}{r.memo ? ` - ${r.memo}` : ''}
              </Text>
              <Text style={styles.listItemSub}>{formatYen(r.amount)}</Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            Alert.prompt('定期取引追加', '金額を入力', async (amountStr) => {
              const amount = parseInt(amountStr || '', 10);
              if (!amount) return;
              const defaultCat = data.categories.find((c) => c.type === recType);
              await addRecurringTransaction({
                type: recType, amount, categoryId: defaultCat?.id || '',
                dayOfMonth: 1, memo: '', enabled: true,
              });
              reload();
            });
          }}
        >
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Savings Goals */}
      <Accordion title="貯金目標管理">
        {data.savingsGoals.map((g) => (
          <TouchableOpacity
            key={g.id}
            style={styles.listItem}
            onLongPress={() => confirmDelete(`${g.name}を削除しますか？`, () => deleteSavingsGoal(g.id))}
          >
            <Text style={styles.listItemText}>{g.name}</Text>
            <Text style={styles.listItemSub}>{formatYen(g.targetAmount)}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => promptAdd('貯金目標追加', async (name) => {
            await addSavingsGoal({
              name, targetAmount: 0, currentAmount: 0,
              startDate: '2024-01', endDate: '2024-12',
            });
          })}
        >
          <Text style={styles.addBtnText}>+ 追加</Text>
        </TouchableOpacity>
      </Accordion>

      {/* Data Management */}
      <Accordion title="データ管理">
        <TouchableOpacity style={styles.dataBtn} onPress={handleExport}>
          <Text style={styles.dataBtnText}>JSONエクスポート</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dataBtn} onPress={handleImport}>
          <Text style={styles.dataBtnText}>JSONインポート</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.dataBtn, styles.dangerBtn]} onPress={handleReset}>
          <Text style={[styles.dataBtnText, styles.dangerText]}>全データ初期化</Text>
        </TouchableOpacity>
      </Accordion>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  accordion: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  accordionHeader: { padding: 16 },
  accordionTitle: { fontSize: 16, fontWeight: '600' },
  accordionBody: { paddingHorizontal: 16, paddingBottom: 16 },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8E8',
  },
  listItemText: { flex: 1, fontSize: 15 },
  listItemSub: { fontSize: 14, color: '#666' },
  colorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  addBtn: { paddingVertical: 12 },
  addBtnText: { color: '#007AFF', fontSize: 15, fontWeight: '500' },
  spacer: { height: 12 },
  dataBtn: {
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  dataBtnText: { fontSize: 15, fontWeight: '500', color: '#333' },
  dangerBtn: { backgroundColor: '#FFF0F0' },
  dangerText: { color: '#E74C3C' },
});
