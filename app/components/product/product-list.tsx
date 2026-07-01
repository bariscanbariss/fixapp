import React from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { HttpTypes } from '@medusajs/types';
import { useLocalization } from '@fluent/react';
import { useColors } from '@styles/hooks';
import Text from '@components/common/text';
import Loader from '@components/common/loader';
import ErrorUI from '@components/common/error-ui';
import apiClient from '@api/client';
import { useRegion } from '@data/region-context';
import ProductCard from './product-card';

const LIMIT = 10;

type ProductListRes = {
  products: HttpTypes.StoreProduct[];
  count: number;
  offset: number;
  limit: number;
};

type ProductsListProps = {
  queryKey?: string[];
  additionalParams?: Partial<HttpTypes.StoreProductListParams>;
  headerComponent?: React.ReactElement;
  name?: string;
  hideTitle?: boolean;
};

const ProductsList = ({
  queryKey,
  additionalParams = {},
  headerComponent,
  name,
  hideTitle = false,
}: ProductsListProps) => {
  const { l10n } = useLocalization();
  const colors = useColors();
  const { region } = useRegion();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useInfiniteQuery({
    queryKey: queryKey ?? ['products', region?.id],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      if (!region?.id) {
        console.warn('Product List - No region ID available');
        return { products: [], count: 0, offset: 0, limit: LIMIT };
      }

      const params: HttpTypes.StoreProductListParams = {
        limit: LIMIT,
        offset: pageParam,
        fields: '*variants.calculated_price',
        region_id: region.id,
        order: '-created_at',
        ...additionalParams,
      };
      return apiClient.store.product.list(params);
    },
    getNextPageParam: (lastPage: ProductListRes, pages) => {
      if (lastPage.products.length < LIMIT) {
        return undefined;
      }
      return pages.length * LIMIT;
    },
    enabled: !!region?.id,
  });

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return <ErrorUI />;
  }

  const products = data?.pages.flatMap(page => page.products) ?? [];

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const renderFooter = () => {
    if (!isFetchingNextPage) {
      return null;
    }
    return (
      <View className="py-4">
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  const renderHeader = () => {
    return (
      <View>
        {headerComponent}
        {!hideTitle && (
          <Text className="text-lg font-content-bold">
            {name ?? l10n.getString('latest-products')}
          </Text>
        )}
      </View>
    );
  };

  return (
    <FlatList
      contentContainerClassName="gap-4 px-5 pb-10"
      columnWrapperClassName="gap-4"
      data={products}
      numColumns={2}
      ListHeaderComponent={renderHeader}
      renderItem={({ item, index }) => (
        <View style={{ flex: 1, maxWidth: '50%' }}>
          <ProductCard product={item} isFeatured={index < 2} index={index} />
        </View>
      )}
      keyExtractor={item => item.id ?? ''}
      onEndReached={loadMore}
      onEndReachedThreshold={0.3}
      ListFooterComponent={renderFooter}
      refreshing={isRefetching}
      refreshControl={
        <RefreshControl
          colors={[colors.primary]}
          refreshing={isRefetching}
          onRefresh={refetch}
        />
      }
      onRefresh={refetch}
    />
  );
};

export default ProductsList;
