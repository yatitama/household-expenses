import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, Alert, Platform,
} from 'react-native';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAppData } from '../src/stores/hooks';
import { addTransaction } from '../src/stores/storage';
import SegmentedControl from '../src/components/SegmentedControl';
import type { TransactionType } from '../src/types';

export default function AddTransactionPage() {
  const { data, loading, reload } = useAppData();
  const [typeIdx, setTypeIdx] = useState(0);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [date, setDate] = useState(new Date());
  const [memo, setMemo] = useState('');
  const [dateText, setDateText] = useState(format(new Date(), 'yyyy-MM-dd'));

  const txnType: TransactionType = typeIdx === 0 ? 'expense' : 'income';

  const handleTemplatePress = (templateId: string) => {
    if (!data) return;
    const tpl = data.templates.find((t) => t.id === templateId);
    if (!tpl) return;
    setCategoryId(tpl.categoryId);
    if (tpl.amount) setAmount(tpl.amount.toString());
    if (tpl.paymentMethodId) setPaymentMethodId(tpl.paymentMethodId);
    setTypeIdx(tpl.type === 'expense' ? 0 : 1);
  };

  const handleSave = async () => {
    const amountNum = parseInt(amount, 10);
    if (!amountNum || amountNum <= 0) {
      Alert.alert('エラー', '金額を入力してください');
      return;
    }
    if (!categoryId) {
      Alert.alert('エラー', 'カテゴリを選択してください');
      return;
    }

    await addTransaction({
      type: txnType,
      amount: amountNum,
      categoryId,
      paymentMethodId: paymentMethodId || undefined,
      date: dateText,
      memo,
      createdAt: new Date().toISOString(),
    });

    Alert.alert('保存完了', '取引を保存しました');
    setAmount('');
    setCategoryId('');
    setPaymentMethodId('');
    setMemo('');
    setDateText(format(new Date(), 'yyyy-MM-dd'));
    reload();
  };

  if (loading || !data) {
    return <View style={styles.center}><Text>読み込み中...</Text></View>;
  }

  const categories = data.categories.filter((c) => c.type === txnType);
  const templates = data.templates.filter((t) => t.type === txnType);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <SegmentedControl options={['支出', '収入']} selectedIndex={typeIdx} onSelect={setTypeIdx} />
      </View>

      {/* Quick Templates */}
      {templates.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.label}>クイック入力</Text>
          <View style={styles.templateGrid}>
            {templates.map((tpl) => (
              <TouchableOpacity
                key={tpl.id}
                style={styles.templateChip}
                onPress={() => handleTemplatePress(tpl.id)}
              >
                <Text style={styles.templateText}>{tpl.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Amount */}
      <View style={styles.section}>
        <Text style={styles.label}>金額</Text>
        <View style={styles.amountRow}>
          <Text style={styles.yen}>¥</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor="#CCC"
          />
        </View>
      </View>

      {/* Category */}
      <View style={styles.section}>
        <Text style={styles.label}>カテゴリ</Text>
        <View style={styles.categoryGrid}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                { borderColor: cat.color },
                categoryId === cat.id && { backgroundColor: cat.color },
              ]}
              onPress={() => setCategoryId(cat.id)}
            >
              <Text style={[
                styles.categoryText,
                categoryId === cat.id && { color: '#FFF' },
              ]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Payment Method */}
      {data.paymentMethods.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.label}>支払い方法</Text>
          <View style={styles.categoryGrid}>
            {data.paymentMethods.map((pm) => (
              <TouchableOpacity
                key={pm.id}
                style={[
                  styles.pmChip,
                  paymentMethodId === pm.id && styles.pmSelected,
                ]}
                onPress={() => setPaymentMethodId(paymentMethodId === pm.id ? '' : pm.id)}
              >
                <Text style={[
                  styles.pmText,
                  paymentMethodId === pm.id && { color: '#FFF' },
                ]}>
                  {pm.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Date */}
      <View style={styles.section}>
        <Text style={styles.label}>日付</Text>
        <TextInput
          style={styles.textInput}
          value={dateText}
          onChangeText={setDateText}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#CCC"
        />
      </View>

      {/* Memo */}
      <View style={styles.section}>
        <Text style={styles.label}>メモ</Text>
        <TextInput
          style={styles.textInput}
          value={memo}
          onChangeText={setMemo}
          placeholder="メモを入力..."
          placeholderTextColor="#CCC"
        />
      </View>

      {/* Save */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>保存</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  section: { marginBottom: 20 },
  label: { fontSize: 15, fontWeight: '600', marginBottom: 8, color: '#333' },
  templateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  templateChip: {
    backgroundColor: '#E8F4FD',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  templateText: { fontSize: 13, color: '#007AFF' },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  yen: { fontSize: 24, fontWeight: '600', marginRight: 4, color: '#333' },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontWeight: '700',
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
    paddingVertical: 8,
  },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  categoryText: { fontSize: 13, color: '#333' },
  pmChip: {
    borderWidth: 1.5,
    borderColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  pmSelected: { backgroundColor: '#007AFF' },
  pmText: { fontSize: 13, color: '#007AFF' },
  textInput: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveBtn: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: { color: '#FFF', fontSize: 17, fontWeight: '600' },
});
