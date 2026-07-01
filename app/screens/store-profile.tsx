import React from 'react';
import {
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  FlatList,
} from 'react-native';
import { useLocalization } from '@fluent/react';
import Text from '@components/common/text';
import Icon from '@react-native-vector-icons/ant-design';
import MaterialIcon from '@react-native-vector-icons/material-design-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@api/client';
import { useRegion } from '@data/region-context';
import ProductCard from '@components/product/product-card';

const renderStars = (rating: number) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <MaterialIcon
        key={i}
        name={
          i <= Math.floor(rating)
            ? 'star'
            : i <= Math.ceil(rating)
              ? 'star-half-full'
              : 'star-outline'
        }
        size={16}
        color={i <= Math.ceil(rating) ? '#facc15' : '#d1d5db'}
      />,
    );
  }
  return stars;
};

const StoreProfile = () => {
  const { l10n } = useLocalization();
  const navigation = useNavigation();
  const route = useRoute();
  const { region } = useRegion();

  const {
    storeId,
    storeName,
    storeLogo,
    storeCategory,
    storeRating,
    storeReviewCount,
    storeProductCount,
    storeVerified,
  } = (route.params as any) || {};

  // Fetch products for the store (using store name as search query)
  const { data: productsData } = useQuery({
    queryKey: ['storeProducts', storeName, region?.id],
    queryFn: async () => {
      if (!region?.id) return { products: [] };
      const response = await apiClient.store.product.list({
        q: storeName,
        limit: 20,
        region_id: region.id,
        fields: '*variants.calculated_price',
      });
      return response;
    },
    enabled: !!region?.id && !!storeName,
  });

  const products = productsData?.products || [];

  const renderProductCard = ({ item, index }: any) => (
    <View style={{ flex: 1, maxWidth: '50%' }}>
      <ProductCard product={item} isFeatured={false} index={index} />
    </View>
  );

  return (
    <View className="flex-1 bg-white p-safe">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialIcon name="arrow-left" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{l10n.getString('store-profile')}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Store Info Card */}
        <View style={styles.storeInfoCard}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>{storeLogo || '🏪'}</Text>
            {storeVerified && (
              <View style={styles.verifiedBadge}>
                <MaterialIcon name="check-decagram" size={20} color="#9865e8" />
              </View>
            )}
          </View>

          {/* Store Name */}
          <Text style={styles.storeName}>{storeName}</Text>

          {/* Category */}
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{storeCategory}</Text>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <View style={styles.starsRow}>{renderStars(storeRating || 0)}</View>
            <Text style={styles.ratingText}>{storeRating || 0}</Text>
            <Text style={styles.reviewCount}>
              ({storeReviewCount || 0} {l10n.getString('store-reviews')})
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{storeProductCount || 0}</Text>
              <Text style={styles.statLabel}>{l10n.getString('store-products')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{storeReviewCount || 0}</Text>
              <Text style={styles.statLabel}>{l10n.getString('store-reviews')}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{storeRating || 0}</Text>
              <Text style={styles.statLabel}>{l10n.getString('store-rating')}</Text>
            </View>
          </View>
        </View>

        {/* Store Products Header */}
        <View style={styles.productsHeader}>
          <Text style={styles.productsTitle}>
            {l10n.getString('store-all-products')}
          </Text>
          <Text style={styles.productsCount}>
            {products.length} {l10n.getString('store-products').toLowerCase()}
          </Text>
        </View>

        {/* Product Grid */}
        <View className="px-2 pb-4">
          {products.length > 0 ? (
            <FlatList
              data={products}
              renderItem={renderProductCard}
              keyExtractor={(item) => item.id}
              numColumns={2}
              scrollEnabled={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            />
          ) : (
            <View style={styles.emptyState}>
              <Icon name="inbox" size={48} color="#d1d5db" />
              <Text style={styles.emptyText}>
                {l10n.getString('store-no-products')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  storeInfoCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderBottomWidth: 8,
    borderBottomColor: '#f3f4f6',
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  logoEmoji: {
    fontSize: 40,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  storeName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: '#f3f0ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 13,
    color: '#9865e8',
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
  },
  ratingText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4b5563',
  },
  reviewCount: {
    fontSize: 13,
    color: '#9ca3af',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    width: '100%',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
  },
  productsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  productsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  productsCount: {
    fontSize: 13,
    color: '#9ca3af',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
});

export default StoreProfile;
