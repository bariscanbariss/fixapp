import React from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Text from '@components/common/text';
import { useNavigation } from '@react-navigation/native';
import MaterialIcon from '@react-native-vector-icons/material-design-icons';

const mockStores = [
    {
        id: 'store-1',
        name: 'TechZone',
        logo: '🖥️',
        rating: 4.8,
        reviewCount: 2450,
        verified: true,
        category: 'Elektronik',
        productCount: 156,
    },
    {
        id: 'store-2',
        name: 'ModaLife',
        logo: '👗',
        rating: 4.6,
        reviewCount: 1830,
        verified: true,
        category: 'Moda',
        productCount: 324,
    },
    {
        id: 'store-3',
        name: 'SporActive',
        logo: '⚽',
        rating: 4.7,
        reviewCount: 980,
        verified: true,
        category: 'Spor',
        productCount: 89,
    },
    {
        id: 'store-4',
        name: 'HomeStyle',
        logo: '🏠',
        rating: 4.5,
        reviewCount: 1200,
        verified: false,
        category: 'Ev & Yaşam',
        productCount: 210,
    },
    {
        id: 'store-5',
        name: 'BeautyBox',
        logo: '💄',
        rating: 4.9,
        reviewCount: 3100,
        verified: true,
        category: 'Kozmetik',
        productCount: 178,
    },
    {
        id: 'store-6',
        name: 'KidWorld',
        logo: '🧸',
        rating: 4.4,
        reviewCount: 760,
        verified: true,
        category: 'Çocuk',
        productCount: 95,
    },
    {
        id: 'store-7',
        name: 'BookCorner',
        logo: '📚',
        rating: 4.8,
        reviewCount: 2100,
        verified: true,
        category: 'Kitap',
        productCount: 540,
    },
    {
        id: 'store-8',
        name: 'GourmetShop',
        logo: '🍽️',
        rating: 4.3,
        reviewCount: 890,
        verified: false,
        category: 'Gıda',
        productCount: 67,
    },
];

const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        stars.push(
            <MaterialIcon
                key={i}
                name={i <= Math.floor(rating) ? 'star' : i <= Math.ceil(rating) ? 'star-half-full' : 'star-outline'}
                size={12}
                color={i <= Math.ceil(rating) ? '#facc15' : '#d1d5db'}
            />
        );
    }
    return stars;
};

export default function StoreShowcase() {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Mağazalar</Text>
                    <Text style={styles.subtitle}>Güvenilir mağazaları keşfedin</Text>
                </View>
                <TouchableOpacity
                    onPress={() => navigation.navigate('Categories')}
                    style={styles.seeAllButton}
                >
                    <Text style={styles.seeAllText}>Tümünü Gör</Text>
                    <MaterialIcon name="chevron-right" size={18} color="#9865e8" />
                </TouchableOpacity>
            </View>

            {/* Store Cards */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {mockStores.map((store) => (
                    <TouchableOpacity
                        key={store.id}
                        onPress={() => navigation.navigate('StoreProfile', {
                        storeId: store.id,
                        storeName: store.name,
                        storeLogo: store.logo,
                        storeCategory: store.category,
                        storeRating: store.rating,
                        storeReviewCount: store.reviewCount,
                        storeVerified: store.verified,
                        storeProductCount: store.productCount,
                    })}
                        style={styles.storeCard}
                        activeOpacity={0.85}
                    >
                        {/* Store Logo */}
                        <View style={styles.logoContainer}>
                            <Text style={styles.logoEmoji}>{store.logo}</Text>
                            {store.verified && (
                                <View style={styles.verifiedBadge}>
                                    <MaterialIcon name="check-decagram" size={16} color="#9865e8" />
                                </View>
                            )}
                        </View>

                        {/* Store Name */}
                        <Text style={styles.storeName} numberOfLines={1}>
                            {store.name}
                        </Text>

                        {/* Category */}
                        <Text style={styles.storeCategory}>{store.category}</Text>

                        {/* Rating */}
                        <View style={styles.ratingRow}>
                            <View style={styles.starsRow}>
                                {renderStars(store.rating)}
                            </View>
                            <Text style={styles.ratingText}>{store.rating}</Text>
                        </View>

                        {/* Info */}
                        <Text style={styles.productCount}>{store.productCount} ürün</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f9fafb',
        paddingVertical: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#111827',
    },
    subtitle: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2,
    },
    seeAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    seeAllText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#9865e8',
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingRight: 24,
    },
    storeCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginRight: 12,
        width: 140,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#f3f4f6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    logoContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#f3f4f6',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        position: 'relative',
    },
    logoEmoji: {
        fontSize: 28,
    },
    verifiedBadge: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        backgroundColor: '#fff',
        borderRadius: 10,
    },
    storeName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 2,
        textAlign: 'center',
    },
    storeCategory: {
        fontSize: 11,
        color: '#9ca3af',
        marginBottom: 6,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 4,
    },
    starsRow: {
        flexDirection: 'row',
    },
    ratingText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#4b5563',
    },
    productCount: {
        fontSize: 11,
        color: '#9865e8',
        fontWeight: '600',
    },
});
