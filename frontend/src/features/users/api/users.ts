import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { PaginatedResponse, User } from '@/types/api'

interface UsersListParams {
  page: number
  limit: number
}

export function useUsers({ page, limit }: UsersListParams) {
  return useQuery({
    queryKey: ['users', { page, limit }],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<User>>('/users', {
        params: { page, limit },
      })
      return data
    },
  })
}

export function useUser(id: string) {
  return useQuery({
    queryKey: ['users', id],
    queryFn: async () => {
      const { data } = await apiClient.get<User>(`/users/${id}`)
      return data
    },
    enabled: Boolean(id),
  })
}
