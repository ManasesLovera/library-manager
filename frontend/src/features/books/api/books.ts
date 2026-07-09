import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { Book, BookDetail, PaginatedResponse } from '@/types/api'

export interface BookListParams {
  page?: number
  limit?: number
  search?: string
}

export interface BookInput {
  title: string
  author: string
  isbn: string
  description?: string
  publishedYear?: number
}

const bookKeys = {
  all: ['books'] as const,
  list: (params: BookListParams) => ['books', 'list', params] as const,
  detail: (id: string) => ['books', 'detail', id] as const,
}

export function useBooks(params: BookListParams) {
  return useQuery({
    queryKey: bookKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<import('@/types/api').BookListItem>>(
        '/books',
        { params },
      )
      return data
    },
    placeholderData: (prev) => prev,
  })
}

export function useBook(id: string | undefined) {
  return useQuery({
    queryKey: bookKeys.detail(id ?? ''),
    queryFn: async () => {
      const { data } = await apiClient.get<BookDetail>(`/books/${id}`)
      return data
    },
    enabled: Boolean(id),
  })
}

export function useCreateBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: BookInput) => {
      const { data } = await apiClient.post<Book>('/books', input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookKeys.all })
    },
  })
}

export function useUpdateBook(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Partial<BookInput>) => {
      const { data } = await apiClient.patch<Book>(`/books/${id}`, input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookKeys.all })
      queryClient.invalidateQueries({ queryKey: bookKeys.detail(id) })
    },
  })
}

export function useDeleteBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/books/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookKeys.all })
    },
  })
}
