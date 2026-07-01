import React, { useEffect, useState } from 'react';
import {
  View,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Icon from '@react-native-vector-icons/ant-design';
import { useColors, useTheme } from '@styles/hooks';
import { useNavigation } from '@react-navigation/native';
import Text from '@components/common/text';
import apiClient from '@api/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATIONS_CACHE_KEY = '@notifications_cache';

interface Notification {
  id: string;
  type: 'campaign' | 'shipping' | 'order' | 'general';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  metadata?: {
    orderId?: string;
    trackingNumber?: string;
    campaignId?: string;
  };
}

const Notifications = () => {
  const colors = useColors();
  const { isDarkMode } = useTheme();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Load notifications from cache on mount
  useEffect(() => {
    loadNotificationsFromCache();
  }, []);

  const loadNotificationsFromCache = async () => {
    try {
      const cached = await AsyncStorage.getItem(NOTIFICATIONS_CACHE_KEY);
      if (cached) {
        setNotifications(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Error loading notifications from cache:', error);
    }
  };

  // Fetch user's notifications from backend
  const { data: notificationsData, isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      // TODO: Replace with actual backend endpoint for user notifications
      // const response = await apiClient.store.notifications.list();

      // Mock data for demonstration
      const mockNotifications: Notification[] = [
        {
          id: '1',
          type: 'campaign',
          title: 'Özel İndirim!',
          message: '%50 indirim fırsatını kaçırmayın! Sadece bugün geçerli.',
          read: false,
          createdAt: new Date().toISOString(),
          metadata: { campaignId: 'campaign-123' },
        },
        {
          id: '2',
          type: 'shipping',
          title: 'Kargonuz Yola Çıktı',
          message: 'Siparişiniz kargoya verildi. Takip numarası: TRK123456789',
          read: false,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          metadata: { orderId: 'order-123', trackingNumber: 'TRK123456789' },
        },
        {
          id: '3',
          type: 'order',
          title: 'Sipariş Onaylandı',
          message: 'Siparişiniz başarıyla alındı ve hazırlanıyor.',
          read: true,
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          metadata: { orderId: 'order-123' },
        },
      ];

      // Cache the notifications
      await AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(mockNotifications));
      setNotifications(mockNotifications);

      return { notifications: mockNotifications };
    },
    staleTime: 1000 * 60 * 2, // Cache for 2 minutes
  });

  // Mark notification as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      // TODO: Replace with actual backend API call
      // await apiClient.store.notifications.markAsRead({ notificationId });

      const updatedNotifications = notifications.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      );

      await AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(updatedNotifications));
      setNotifications(updatedNotifications);

      return updatedNotifications;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      // TODO: Replace with actual backend API call
      // await apiClient.store.notifications.markAllAsRead();

      const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }));
      await AsyncStorage.setItem(NOTIFICATIONS_CACHE_KEY, JSON.stringify(updatedNotifications));
      setNotifications(updatedNotifications);

      return updatedNotifications;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'campaign':
        return { name: 'tago' as const, color: '#8e6cef' };
      case 'shipping':
        return { name: 'car' as const, color: '#3b82f6' };
      case 'order':
        return { name: 'shoppingcart' as const, color: '#10b981' };
      default:
        return { name: 'bell' as const, color: '#6b7280' };
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    return `${diffDays} gün önce`;
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => {
    const iconConfig = getNotificationIcon(item.type);

    return (
      <TouchableOpacity
        onPress={() => {
          if (!item.read) {
            markAsReadMutation.mutate(item.id);
          }
          // Navigate based on notification type
          if (item.metadata?.orderId) {
            navigation.navigate('OrderDetail', { id: item.metadata.orderId });
          }
        }}
        className={`mx-4 mb-3 rounded-2xl p-4 flex-row ${
          item.read ? 'bg-gray-50' : 'bg-white'
        }`}
        style={{ elevation: item.read ? 1 : 3, shadowColor: '#000', shadowOpacity: 0.1 }}
      >
        {/* Icon */}
        <View
          className="w-12 h-12 rounded-full items-center justify-center mr-4"
          style={{ backgroundColor: `${iconConfig.color}20` }}
        >
          <Icon name={iconConfig.name} size={24} color={iconConfig.color} />
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Text className={`text-base font-content-bold ${item.read ? 'text-gray-600' : 'text-gray-900'}`}>
              {item.title}
            </Text>
            {!item.read && (
              <View className="w-2 h-2 bg-red-500 rounded-full ml-2" />
            )}
          </View>
          <Text className={`text-sm mb-2 ${item.read ? 'text-gray-500' : 'text-gray-700'}`}>
            {item.message}
          </Text>
          <Text className="text-xs text-gray-400">
            {formatTime(item.createdAt)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View className="flex-1 bg-gray-50 p-safe">
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View className="px-4 pt-6 pb-4 bg-white flex-row items-center justify-between" style={{ elevation: 2 }}>
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mr-4 w-10 h-10 items-center justify-center"
          >
            <Icon name="left" size={24} color="#000" />
          </TouchableOpacity>
          <View>
            <Text className="text-2xl font-content-bold text-gray-900">
              Bildirimler
            </Text>
            {unreadCount > 0 && (
              <Text className="text-sm text-gray-500 mt-1">
                {unreadCount} okunmamış bildirim
              </Text>
            )}
          </View>
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            onPress={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
          >
            <Text className="text-sm font-content-bold" style={{ color: '#8e6cef' }}>
              Tümünü Okundu İşaretle
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Loading State */}
      {isLoading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8e6cef" />
        </View>
      )}

      {/* Empty State */}
      {!isLoading && notifications.length === 0 && (
        <View className="flex-1 items-center justify-center px-8">
          <Icon name="bell" size={64} color="#d1d5db" />
          <Text className="text-lg text-gray-500 mt-4 font-content text-center">
            Henüz bildirim yok
          </Text>
          <Text className="text-sm text-gray-400 mt-2 text-center">
            Yeni kampanyalar ve sipariş güncellemeleri burada görünecek
          </Text>
        </View>
      )}

      {/* Notifications List */}
      {!isLoading && notifications.length > 0 && (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
        >
          <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default Notifications;
