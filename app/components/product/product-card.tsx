import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  Animated,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from '@react-native-vector-icons/ant-design';
import MaterialIcon from '@react-native-vector-icons/material-design-icons';
import Text from '@components/common/text';
import { useFavorites } from '@data/favorites-context';
import { getProductPrice } from '@utils/product-price';
import { formatImageUrl } from '@utils/image-url';
import { HttpTypes } from '@medusajs/types';

type ProductCardProps = {
  product: HttpTypes.StoreProduct;
  isFeatured?: boolean;
  index?: number;
};

const ROTATING_INTERVAL = 3000;
const FADE_DURATION = 400;

const ProductCard = ({ product, isFeatured = false, index = 0 }: ProductCardProps) => {
  const navigation = useNavigation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const isFav = isFavorite(product.id);

  // Price calculation
  const { cheapestPrice } = getProductPrice({ product });
  const price = product.variants?.[0]?.calculated_price?.calculated_amount || 0;
  const currency = product.variants?.[0]?.calculated_price?.currency_code || 'TRY';
  const formattedPrice = new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: currency,
  }).format(price);

  // Random values for display (generated once per mount)
  const randomValues = useMemo(() => ({
    rating: (4.0 + Math.random() * 1).toFixed(1),
    reviews: Math.floor(Math.random() * 40000) + 1000,
    favorites: Math.floor(Math.random() * 50000) + 1000,
    showBadge: isFeatured || Math.random() > 0.5,
    badgeType: isFeatured ? 'bestseller' : 'advantage',
  }), [isFeatured]);

  // Rotating messages state
  const [messageIndex, setMessageIndex] = useState(0);
  const fadeAnim1 = useRef(new Animated.Value(1)).current;
  const fadeAnim2 = useRef(new Animated.Value(1)).current;

  // Rotating messages - Group 1
  const messages1 = useMemo(() => [
    { emoji: '🚚', text: 'Hızlı teslimat', color: '#f97316' },
    { emoji: '👁️', text: `24 saatte 19k kişi inceledi`, color: '#f97316' },
    { emoji: '🛒', text: `10k kişinin sepetinde`, color: '#f97316' },
    { emoji: '❤️', text: `${(randomValues.favorites / 1000).toFixed(0)}k kişi favoriledi`, color: '#9865e8' },
  ], [randomValues.favorites]);

  // Rotating messages - Group 2
  const messages2 = useMemo(() => [
    { emoji: '📉', text: 'Son 10 günün en düşük fiyatı', color: '#dc2626' },
    { emoji: '🎟️', text: 'Kupon Fırsatı', color: '#ec4899' },
    { emoji: '💰', text: '50 TL Kupon', color: '#ec4899' },
    { emoji: '🔥', text: '3 Al 2 Öde', color: '#f97316' },
  ], []);

  useEffect(() => {
    const interval = setInterval(() => {
      // Fade out
      Animated.parallel([
        Animated.timing(fadeAnim1, { toValue: 0, duration: FADE_DURATION, useNativeDriver: true }),
        Animated.timing(fadeAnim2, { toValue: 0, duration: FADE_DURATION, useNativeDriver: true }),
      ]).start(() => {
        setMessageIndex(prev => (prev + 1) % Math.max(messages1.length, messages2.length));
        // Fade in
        Animated.parallel([
          Animated.timing(fadeAnim1, { toValue: 1, duration: FADE_DURATION, useNativeDriver: true }),
          Animated.timing(fadeAnim2, { toValue: 1, duration: FADE_DURATION, useNativeDriver: true }),
        ]).start();
      });
    }, ROTATING_INTERVAL);

    return () => clearInterval(interval);
  }, [fadeAnim1, fadeAnim2, messages1.length, messages2.length]);

  const imageUrl = product.thumbnail || product.images?.[0]?.url;
  const currentMsg1 = messages1[messageIndex % messages1.length];
  const currentMsg2 = messages2[messageIndex % messages2.length];
  const ratingNum = parseFloat(randomValues.rating);

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('ProductDetail', { id: product.id })}
      style={styles.cardContainer}
      activeOpacity={0.95}
    >
      {/* EN ÇOK SATAN Badge - Top Left */}
      {randomValues.showBadge && randomValues.badgeType === 'bestseller' && (
        <View style={styles.badgeContainer}>
          <View style={styles.bestsellerBadge}>
            <Text style={styles.badgeText}>EN ÇOK{'\n'}SATAN</Text>
          </View>
        </View>
      )}

      {randomValues.showBadge && randomValues.badgeType === 'advantage' && (
        <View style={styles.badgeContainer}>
          <View style={styles.advantageBadge}>
            <Icon name="star" size={10} color="#fff" />
            <Text style={styles.badgeTextSmall}>AVANTAJLI{'\n'}ÜRÜN</Text>
          </View>
        </View>
      )}

      {/* Favorite Heart Button - Top Right */}
      <TouchableOpacity
        onPress={() => toggleFavorite(product.id)}
        style={styles.heartButton}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <MaterialIcon
          name={isFav ? 'heart' : 'heart-outline'}
          size={22}
          color={isFav ? '#9865e8' : '#666'}
        />
      </TouchableOpacity>

      {/* Product Image */}
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image
            source={{ uri: formatImageUrl(imageUrl) }}
            style={styles.productImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Icon name="picture" size={40} color="#d1d5db" />
          </View>
        )}

        {/* "En Çok Satan 1. Ürün" label at bottom of image */}
        {isFeatured && (
          <View style={styles.featuredLabel}>
            <Text style={styles.featuredLabelText}>◎ En Çok Satan {index + 1}. Ürün</Text>
          </View>
        )}
      </View>

      {/* Content Area */}
      <View style={styles.contentArea}>
        {/* Product Title */}
        <Text style={styles.productTitle} numberOfLines={2}>
          {product.title}
        </Text>

        {/* Rotating Messages 1 */}
        <Animated.View style={[styles.messageRow, { opacity: fadeAnim1 }]}>
          <Text style={styles.messageEmoji}>{currentMsg1.emoji}</Text>
          <Text style={[styles.messageText, { color: currentMsg1.color }]}>
            {currentMsg1.text}
          </Text>
        </Animated.View>

        {/* Rating & Reviews */}
        <View style={styles.ratingRow}>
          <Text style={styles.ratingNumber}>{randomValues.rating}</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map(i => (
              <MaterialIcon
                key={i}
                name={i <= Math.floor(ratingNum) ? 'star' : i <= Math.ceil(ratingNum) ? 'star-half-full' : 'star-outline'}
                size={14}
                color={i <= Math.ceil(ratingNum) ? '#facc15' : '#d1d5db'}
              />
            ))}
          </View>
          <Text style={styles.reviewCount}>
            ({randomValues.reviews.toLocaleString('tr-TR')})
          </Text>
        </View>

        {/* Rotating Messages 2 */}
        <Animated.View style={[styles.messageRow, { opacity: fadeAnim2 }]}>
          <Text style={styles.messageEmoji}>{currentMsg2.emoji}</Text>
          <Text style={[styles.messageText, { color: currentMsg2.color }]}>
            {currentMsg2.text}
          </Text>
        </Animated.View>

        {/* Price */}
        <View style={styles.priceContainer}>
          {cheapestPrice?.price_type === 'sale' && (
            <Text style={styles.originalPrice}>{cheapestPrice.original_price}</Text>
          )}
          <Text style={styles.currentPrice}>{formattedPrice}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    margin: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  badgeContainer: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 20,
  },
  bestsellerBadge: {
    backgroundColor: '#9865e8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  advantageBadge: {
    backgroundColor: '#9865e8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 13,
  },
  badgeTextSmall: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 12,
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#fff',
    padding: 12,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  featuredLabel: {
    position: 'absolute',
    bottom: 4,
    left: 8,
    right: 8,
    backgroundColor: '#9865e8',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  featuredLabelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  contentArea: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
  },
  productTitle: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
    lineHeight: 19,
    minHeight: 38,
    marginBottom: 6,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
    gap: 4,
  },
  messageEmoji: {
    fontSize: 12,
  },
  messageText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 22,
    gap: 4,
    marginVertical: 2,
  },
  ratingNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4b5563',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewCount: {
    fontSize: 11,
    color: '#9ca3af',
    marginLeft: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    minHeight: 24,
  },
  originalPrice: {
    fontSize: 13,
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  currentPrice: {
    fontSize: 16,
    fontWeight: '800',
    color: '#f97316',
  },
});

export default ProductCard;
