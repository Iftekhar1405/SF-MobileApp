import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { ProfileDrawer } from '@/components/layout/ProfileDrawer';
import { TabScreenHeader } from '@/components/layout/TabScreenHeader';
import { DealerProfileCard } from '@/components/home/DealerProfileCard';
import { RelationshipManagerCard } from '@/components/home/RelationshipManagerCard';
import { PromotionCarousel } from '@/components/promotions/PromotionCarousel';
import { SearchBar } from '@/components/ui/SearchBar';
import { SkeletonBox } from '@/components/ui/SkeletonLoader';
import { colors } from '@/constants/colors';
import { RADIUS, SPACING } from '@/constants/theme';
import { useCartQuery } from '@/hooks/useCart';
import { usePromotions } from '@/hooks/usePromotions';
import { useUserStore } from '@/store/userStore';
import { cartDisplayQty } from '@/utils/cartLines';
import {
  getWhatsAppAdminPhone,
  openWhatsAppChat,
} from '@/utils/openWhatsApp';

export default function HomeScreen() {
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const [drawer, setDrawer] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const { data: cart, refetch: refetchCart } = useCartQuery();
  const {
    data: promotions,
    isLoading: promotionsLoading,
    refetch: refetchPromotions,
  } = usePromotions();
  const cartCount = cartDisplayQty(cart);
  const banners = promotions ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchCart(), refetchPromotions()]);
    } finally {
      setRefreshing(false);
    }
  };

  const openSupport = async () => {
    try {
      await openWhatsAppChat(
        getWhatsAppAdminPhone(),
        'Hello, I need help with my Salim Footwear account.'
      );
    } catch {
      Toast.show({
        type: 'error',
        text1: 'Could not open WhatsApp',
        text2: 'Please try again or call your relationship manager.',
      });
    }
  };

  const quickActions: {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
  }[] = [
    {
      label: 'Shop Now',
      icon: 'storefront-outline',
      onPress: () => router.push('/(tabs)/shop'),
    },
    {
      label: 'Orders',
      icon: 'receipt-outline',
      onPress: () => router.push('/(tabs)/payment'),
    },
    {
      label: 'Cart',
      icon: 'cart-outline',
      onPress: () => router.push('/cart'),
    },
    {
      label: 'Support',
      icon: 'chatbubble-ellipses-outline',
      onPress: openSupport,
    },
  ];

  return (
    <View style={styles.screen}>
      <TabScreenHeader
        cartCount={cartCount}
        onMenuPress={() => setDrawer(true)}>
        <SearchBar
          onPress={() => router.push('/search')}
          style={styles.searchBar}
        />
      </TabScreenHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <DealerProfileCard profile={profile} />

        <Text style={styles.sectionLabel}>Quick actions</Text>
        <View style={styles.quickRow}>
          {quickActions.map((q) => (
            <Pressable
              key={q.label}
              style={styles.quickCard}
              onPress={q.onPress}>
              <Ionicons name={q.icon} size={22} color={colors.primary} />
              <Text style={styles.quickLabel}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Promotions</Text>
        {promotionsLoading ? (
          <SkeletonBox height={160} style={styles.bannerSkeleton} />
        ) : (
          <PromotionCarousel promotions={banners} />
        )}
        <RelationshipManagerCard />

      </ScrollView>

      <ProfileDrawer
        visible={drawer}
        onClose={() => setDrawer(false)}
        user={profile}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.offWhite },
  searchBar: { marginTop: SPACING.xs },
  scroll: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl + 88,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: SPACING.sm,
    color: colors.darkGray,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  quickCard: {
    width: '22%',
    minWidth: 72,
    backgroundColor: colors.white,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  quickLabel: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  bannerSkeleton: {
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
});
