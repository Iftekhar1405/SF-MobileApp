import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { mediaUrl } from '@/services/api';
import { colors } from '@/constants/colors';
import { RADIUS, SHADOW, SPACING } from '@/constants/theme';

type Props = { name: string; image?: string; count?: number; onPress?: () => void };

export function BrandCard({ name, image, count, onPress }: Props) {
  const uri = image ? mediaUrl(image) : undefined;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${name}${count ? `, ${count} products` : ''}`}>
      <View style={styles.logo}>
        {uri ? (
          <Image source={{ uri }} style={styles.photo} contentFit="cover" />
        ) : (
          <Text style={styles.logoText}>{name.slice(0, 2).toUpperCase()}</Text>
        )}
      </View>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      {typeof count === 'number' ? (
        <Text style={styles.count}>
          {count} product{count === 1 ? '' : 's'}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 108,
    backgroundColor: colors.white,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginRight: SPACING.sm,
    ...SHADOW.card,
    alignItems: 'center',
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  logoText: { fontWeight: '800', color: colors.primary },
  name: { marginTop: SPACING.xs, fontSize: 11, fontWeight: '700' },
  count: { fontSize: 10, color: colors.mediumGray, marginTop: 1 },
});
