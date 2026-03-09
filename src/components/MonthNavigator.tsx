import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format, addMonths, subMonths } from 'date-fns';
import { ja } from 'date-fns/locale';

interface Props {
  currentMonth: Date;
  onChangeMonth: (date: Date) => void;
}

export default function MonthNavigator({ currentMonth, onChangeMonth }: Props) {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => onChangeMonth(subMonths(currentMonth, 1))} style={styles.arrow}>
        <Text style={styles.arrowText}>◀</Text>
      </TouchableOpacity>
      <Text style={styles.label}>
        {format(currentMonth, 'yyyy年M月', { locale: ja })}
      </Text>
      <TouchableOpacity onPress={() => onChangeMonth(addMonths(currentMonth, 1))} style={styles.arrow}>
        <Text style={styles.arrowText}>▶</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  arrow: {
    padding: 8,
  },
  arrowText: {
    fontSize: 16,
    color: '#007AFF',
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    marginHorizontal: 16,
  },
});
