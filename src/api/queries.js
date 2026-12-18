import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { lookupsApi, priceRangesApi, productRequestsApi, productsApi, reportsApi, usersApi } from './endpoints';

export const keys = {
  products: ['products'],
  lookups: ['lookups'],
  priceRanges: ['price-ranges'],
  users: ['users'],
  productRequests: ['product-requests'],
  reports: ['reports'],
};

export const useLookups = () =>
  useQuery({ queryKey: keys.lookups, queryFn: lookupsApi.get, staleTime: 5 * 60_000 });

export const useProducts = (params) =>
  useQuery({
    queryKey: [...keys.products, params],
    queryFn: ({ signal }) => productsApi.list(params, signal),
    placeholderData: keepPreviousData, // la tabla no parpadea al paginar o filtrar
  });

/** Crea una mutación que refresca las listas de productos al terminar. */
function useProductMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.products }),
  });
}

export const useCreateProduct = () => useProductMutation((data) => productsApi.create(data));
export const useUpdateProduct = () => useProductMutation(({ id, data }) => productsApi.update(id, data));
export const useToggleProduct = () => useProductMutation((id) => productsApi.toggle(id));

/** Todos los productos (para selectores). */
export const useProductOptions = () =>
  useQuery({
    queryKey: [...keys.products, 'options'],
    queryFn: ({ signal }) => productsApi.list({ per_page: 100 }, signal),
    staleTime: 60_000,
    select: (res) => res.data,
  });

export const usePriceRanges = (params) =>
  useQuery({
    queryKey: [...keys.priceRanges, params],
    queryFn: ({ signal }) => priceRangesApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

/** Rangos de un producto, para avisar de solapamientos antes de guardar. */
export const useProductRanges = (productId) =>
  useQuery({
    queryKey: [...keys.priceRanges, 'product', productId],
    queryFn: ({ signal }) => priceRangesApi.list({ product_id: productId, per_page: 100 }, signal),
    enabled: Boolean(productId),
    select: (res) => res.data,
  });

function usePriceRangeMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.priceRanges }),
  });
}

export const useCreatePriceRange = () => usePriceRangeMutation((data) => priceRangesApi.create(data));
export const useUpdatePriceRange = () => usePriceRangeMutation(({ id, data }) => priceRangesApi.update(id, data));
export const useDeletePriceRange = () => usePriceRangeMutation((id) => priceRangesApi.remove(id));

export const useUsers = (params) =>
  useQuery({
    queryKey: [...keys.users, params],
    queryFn: ({ signal }) => usersApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

function useUserMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.users }),
  });
}

export const useBlockUser = () => useUserMutation(({ id, reason }) => usersApi.block(id, reason));
export const useUnblockUser = () => useUserMutation((id) => usersApi.unblock(id));

export const useProductRequests = (params) =>
  useQuery({
    queryKey: [...keys.productRequests, params],
    queryFn: ({ signal }) => productRequestsApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const useProductRequestUsers = (id, page) =>
  useQuery({
    queryKey: [...keys.productRequests, 'users', id, page],
    queryFn: ({ signal }) => productRequestsApi.users(id, { page }, signal),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });

export const useChangeRequestStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, estado }) => productRequestsApi.changeStatus(id, estado),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.productRequests }),
  });
};

export const useReports = (params) =>
  useQuery({
    queryKey: [...keys.reports, params],
    queryFn: ({ signal }) => reportsApi.list(params, signal),
    placeholderData: keepPreviousData,
  });

export const useModerateReport = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }) => reportsApi.moderate(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.reports }),
  });
};
