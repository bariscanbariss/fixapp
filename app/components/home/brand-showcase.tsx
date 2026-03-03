import React from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import Text from '@components/common/text';
import { useNavigation } from '@react-navigation/native';
import { useColors } from '@styles/hooks';

const brands = [
    { name: 'Apple', logo: '🍎', id: 'apple' },
    { name: 'Samsung', logo: '📱', id: 'samsung' },
    { name: 'Nike', logo: '✓', id: 'nike' },
    { name: 'Adidas', logo: '⚡', id: 'adidas' },
    { name: 'Zara', logo: 'Z', id: 'zara' },
    { name: 'H&M', logo: 'H&M', id: 'hm' },
    { name: 'Sony', logo: '🎮', id: 'sony' },
    { name: 'LG', logo: '📺', id: 'lg' },
    { name: 'Philips', logo: '💡', id: 'philips' },
    { name: 'Bosch', logo: '🔧', id: 'bosch' },
];

export default function BrandShowcase() {
    const navigation = useNavigation();
    const colors = useColors();

    return (
        <View className="bg-white py-6">
            <View className="px-4 mb-4 items-center">
                <Text className="text-2xl font-content-bold text-gray-900 mb-1">
                    Popüler Markalar
                </Text>
                <Text className="text-gray-600 text-sm">
                    En sevilen markaları keşfedin
                </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
                <View className="flex-row gap-3">
                    {brands.map((brand) => (
                        <TouchableOpacity
                            key={brand.name}
                            onPress={() => navigation.navigate('Search', { query: brand.name })}
                            className="bg-white border-2 border-gray-100 rounded-lg p-4 items-center justify-center aspect-square"
                            style={{ width: 100, height: 100 }}
                            activeOpacity={0.7}
                        >
                            <Text className="text-3xl mb-2">{brand.logo}</Text>
                            <Text className="text-xs font-content-bold text-gray-700 text-center">
                                {brand.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            <TouchableOpacity
                onPress={() => navigation.navigate('Categories')}
                className="mt-4 flex-row items-center justify-center"
            >
                <Text className="font-content-bold" style={{ color: '#8e6cef' }}>
                    Tüm Markaları Gör {'>'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}
