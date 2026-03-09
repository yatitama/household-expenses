import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  options: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function SegmentedControl({ options, selectedIndex, onSelect }: Props) {
  return (
    <View style={styles.container}>
      {options.map((option, i) => (
        <TouchableOpacity
          key={option}
          style={[styles.segment, i === selectedIndex && styles.selected]}
          onPress={() => onSelect(i)}
        >
          <Text style={[styles.text, i === selectedIndex && styles.selectedText]}>
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  selected: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  text: {
    fontSize: 13,
    color: '#666',
  },
  selectedText: {
    color: '#333',
    fontWeight: '600',
  },
});
