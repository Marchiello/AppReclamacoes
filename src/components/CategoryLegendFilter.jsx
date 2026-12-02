import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PIN_TYPES } from '../constants/pinTypes';

export default function CategoryLegendFilter({
  selectedTypeId,
  onSelectType,
  pins,
}) {
  const countsByType = pins.reduce((acc, pin) => {
    acc[pin.typeId] = (acc[pin.typeId] ?? 0) + 1;
    return acc;
  }, {});

  function handlePressCategory(typeId) {
    onSelectType(selectedTypeId === typeId ? null : typeId);
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <Pressable
        onPress={() => onSelectType(null)}
        style={({ pressed }) => [
          styles.chip,
          selectedTypeId === null && styles.chipActive,
          pressed && styles.chipPressed,
        ]}
      >
        <Text
          style={[
            styles.chipText,
            selectedTypeId === null && styles.chipTextActive,
          ]}
        >
          Todos ({pins.length})
        </Text>
      </Pressable>

      {PIN_TYPES.map((pinType) => {
        const isSelected = selectedTypeId === pinType.id;
        const count = countsByType[pinType.id] ?? 0;

        return (
          <Pressable
            key={pinType.id}
            onPress={() => handlePressCategory(pinType.id)}
            style={({ pressed }) => [
              styles.chip,
              isSelected && [
                styles.chipActive,
                { borderColor: pinType.color },
              ],
              pressed && styles.chipPressed,
            ]}
          >
            <View
              style={[styles.colorSquare, { backgroundColor: pinType.color }]}
            />
            <Text
              style={[
                styles.chipText,
                isSelected && styles.chipTextActive,
              ]}
            >
              {pinType.label} ({count})
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 4,
  },
  chipActive: {
    borderColor: '#0066FF',
    backgroundColor: '#EFF6FF',
  },
  chipPressed: {
    opacity: 0.85,
  },
  colorSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.2)',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  chipTextActive: {
    fontWeight: '700',
    color: '#111827',
  },
});
