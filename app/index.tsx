import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useAppData } from '../src/stores/hooks';
import SegmentedControl from '../src/components/SegmentedControl';
import MonthNavigator from '../src/components/MonthNavigator';
import { formatYen, formatPercent } from '../src/utils/format';
import type { Transaction, Category } from '../src/types';

const PERIOD_OPTIONS = ['3ヶ月', '6ヶ月', '1年'];
const GRAPH_OPTIONS = ['収支', '支出', '収入'];
const GROUP_OPTIONS = ['カテゴリ', '支払元', '引落口座'];

export default function IncomeExpensePage() {
  const { data, loading } = useAppData();
  const [periodIdx, setPeriodIdx] = useState(0);
  const [graphIdx, setGraphIdx] = useState(0);
  const [groupIdx, setGroupIdx] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));

  const periodMonths = [3, 6, 12][periodIdx];

  const barData = useMemo(() => {
    if (!data) return [];
    const result: { value: number; label: string; frontColor: string }[] = [];
    for (let i = periodMonths - 1; i >= 0; i--) {
      const month = subMonths(currentMonth, i);
      const start = startOfMonth(month);
      const end = endOfMonth(month);
      const monthTxns = data.transactions.filter((t) => {
        const d = parseISO(t.date);
        return isWithinInterval(d, { start, end });
      });
      const income = monthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = monthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

      let value: number;
      let color: string;
      if (graphIdx === 0) { value = income - expense; color = value >= 0 ? '#2ECC71' : '#E74C3C'; }
      else if (graphIdx === 1) { value = expense; color = '#E74C3C'; }
      else { value = income; color = '#2ECC71'; }

      result.push({ value: Math.abs(value), label: format(month, 'M月', { locale: ja }), frontColor: color });
    }
    return result;
  }, [data, periodMonths, graphIdx, currentMonth]);

  const pieData = useMemo(() => {
    if (!data) return [];
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const monthTxns = data.transactions.filter((t) => {
      const d = parseISO(t.date);
      return t.type === 'expense' && isWithinInterval(d, { start, end });
    });
    const total = monthTxns.reduce((s, t) => s + t.amount, 0);
    if (total === 0) return [];

    const grouped = new Map<string, number>();
    monthTxns.forEach((t) => {
      const key = t.categoryId;
      grouped.set(key, (grouped.get(key) || 0) + t.amount);
    });

    const cats = data.categories.filter((c) => c.type === 'expense');
    return Array.from(grouped.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([catId, amount]) => {
        const cat = cats.find((c) => c.id === catId);
        return {
          value: amount,
          color: cat?.color || '#999',
          text: cat?.name || '不明',
          name: cat?.name || '不明',
          percentage: amount / total,
        };
      });
  }, [data, currentMonth]);

  const totalExpense = pieData.reduce((s, d) => s + d.value, 0);

  if (loading || !data) {
    return <View style={styles.center}><Text>読み込み中...</Text></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <SegmentedControl options={PERIOD_OPTIONS} selectedIndex={periodIdx} onSelect={setPeriodIdx} />
      </View>
      <View style={styles.section}>
        <SegmentedControl options={GRAPH_OPTIONS} selectedIndex={graphIdx} onSelect={setGraphIdx} />
      </View>

      <View style={styles.chartContainer}>
        {barData.length > 0 ? (
          <BarChart
            data={barData}
            barWidth={28}
            spacing={16}
            noOfSections={4}
            barBorderRadius={4}
            yAxisThickness={0}
            xAxisThickness={1}
            xAxisColor="#E0E0E0"
            hideRules
            isAnimated
          />
        ) : (
          <Text style={styles.noData}>データがありません</Text>
        )}
      </View>

      <MonthNavigator currentMonth={currentMonth} onChangeMonth={setCurrentMonth} />

      <View style={styles.section}>
        <SegmentedControl options={GROUP_OPTIONS} selectedIndex={groupIdx} onSelect={setGroupIdx} />
      </View>

      <View style={styles.chartContainer}>
        {pieData.length > 0 ? (
          <View style={styles.pieWrapper}>
            <PieChart
              data={pieData}
              donut
              radius={100}
              innerRadius={60}
              centerLabelComponent={() => (
                <View style={styles.pieCenter}>
                  <Text style={styles.pieCenterAmount}>{formatYen(totalExpense)}</Text>
                  <Text style={styles.pieCenterLabel}>合計</Text>
                </View>
              )}
            />
          </View>
        ) : (
          <Text style={styles.noData}>データがありません</Text>
        )}
      </View>

      {pieData.map((item) => (
        <View key={item.name} style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: item.color }]} />
          <Text style={styles.legendName}>{item.name}</Text>
          <Text style={styles.legendPercent}>{formatPercent(item.percentage)}</Text>
          <Text style={styles.legendAmount}>{formatYen(item.value)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  section: { marginBottom: 12 },
  chartContainer: { alignItems: 'center', marginVertical: 16, minHeight: 200 },
  noData: { color: '#999', fontSize: 14, textAlign: 'center', paddingVertical: 40 },
  pieWrapper: { alignItems: 'center' },
  pieCenter: { alignItems: 'center' },
  pieCenterAmount: { fontSize: 16, fontWeight: '700' },
  pieCenterLabel: { fontSize: 11, color: '#888' },
  legendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E8E8E8' },
  legendDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  legendName: { flex: 1, fontSize: 14 },
  legendPercent: { fontSize: 14, color: '#666', marginRight: 12, width: 40, textAlign: 'right' },
  legendAmount: { fontSize: 14, fontWeight: '600', width: 90, textAlign: 'right' },
});
