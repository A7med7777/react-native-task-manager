import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MIN_TAP_TARGET } from '../constants';
import { TaskFilter } from '../domain/filter';
import { Palette } from '../theme/palettes';

interface FilterBarProps {
  palette: Palette;
  selected: TaskFilter;
  onSelect: (filter: TaskFilter) => void;
}

const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All',
  active: 'Active',
  done: 'Done',
};

const FILTERS = Object.keys(FILTER_LABELS) as TaskFilter[];

export function FilterBar({ palette, selected, onSelect }: FilterBarProps) {
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      {FILTERS.map((filter) => {
        const isSelected = filter === selected;
        return (
          <Pressable
            key={filter}
            accessibilityRole="tab"
            accessibilityLabel={`Show ${FILTER_LABELS[filter].toLowerCase()} tasks`}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(filter)}
            style={({ pressed }) => [
              styles.segment,
              pressed && { backgroundColor: palette.pressed },
              isSelected && { backgroundColor: palette.primary },
            ]}
          >
            <Text style={[styles.label, { color: isSelected ? palette.onPrimary : palette.text }]}>
              {FILTER_LABELS[filter]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    padding: 3,
  },
  segment: {
    flex: 1,
    minHeight: MIN_TAP_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  label: { fontSize: 14, fontWeight: '600' },
});
