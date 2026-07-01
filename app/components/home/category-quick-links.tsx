import React from 'react';
import { View, TouchableOpacity, ScrollView } from 'react-native';
import Text from '@components/common/text';
import { useNavigation } from '@react-navigation/native';

const quickCategories = [
    { name: 'Bugün Fiyatı Düşenler', route: 'Search', params: { query: 'fiyati-dusenler' }, icon: '📉' },
    { name: 'Ayrıcalıkları Keşfet', route: 'EliteMembership', icon: '👑' },
    { name: 'Kampanya Detayları', route: 'Campaigns', icon: '🎁' },
    { name: 'Sanat Eserleri', route: 'Categories', icon: '🎨' },
    { name: 'İyi Fiyatlı Ürünler', route: 'Search', params: { query: 'iyi-fiyatli' }, icon: '💰' },
    { name: 'Sen De Al!', route: 'Search', params: { query: 'populer' }, icon: '🔥' },
    { name: 'Avantajlı Ürünler', route: 'Search', params: { query: 'avantajli' }, icon: '⭐' },
    { name: 'İndirim Kuponlarım', route: 'Profile', icon: '🎟️' },
    { name: 'Yeni Gelen Ürünler', route: 'Search', params: { query: 'yeni-gelenler' }, icon: '✨' },
];

export default function CategoryQuickLinks() {
    const navigation = useNavigation();

    return (
        <View className="bg-white border-b border-gray-100 py-4">
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="px-4"
                contentContainerStyle={{ paddingRight: 16 }}
            >
                <View className="flex-row items-center gap-2">
                    {quickCategories.map((category) => (
                        <TouchableOpacity
                            key={category.name}
                            onPress={() => {
                                if (category.route) {
                                    navigation.navigate(category.route, category.params);
                                }
                            }}
                            className="flex-col items-center justify-center p-2 rounded-lg min-w-[90px]"
                            activeOpacity={0.7}
                        >
                            <Text className="text-3xl mb-1">{category.icon}</Text>
                            <Text className="text-xs font-medium text-gray-800 text-center" numberOfLines={2}>
                                {category.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}
