import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import { RADIUS, SPACING } from '@/constants/theme';

/** undefined = all products, true = in stock only, false = out of stock only. */
export type StockFilter = boolean | undefined;

type Props = {
  value: StockFilter;
  onChange: (value: StockFilter) => void;
};

const SEGMENTS: { label: string; value: StockFilter }[] = [
  { label: 'ALL', value: undefined },
  { label: 'IN STOCK', value: true },
  { label: 'OUT', value: false },
];

export function StockSegmentedControl({ value, onChange }: Props) {
  return (
    <View style={styles.track} accessibilityRole="radiogroup">
      {SEGMENTS.map((seg) => {
        const active = value === seg.value;
        return (
          <Pressable
            key={seg.label}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(seg.value)}
            style={({ pressed }) => [
              styles.segment,
              active && styles.segmentActive,
              pressed && styles.segmentPressed,
            ]}>
            <Text style={[styles.label, active && styles.labelActive]}>{seg.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flex: 1,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: RADIUS.pill,
    backgroundColor: colors.white,
    padding: 3,
    minHeight: 40,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
  },
  segmentActive: {
    backgroundColor: colors.primaryTint,
  },
  segmentPressed: { opacity: 0.9 },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
    color: colors.mediumGray,
  },
  labelActive: {
    color: colors.primaryDark,
    fontWeight: '800',
  },
});
