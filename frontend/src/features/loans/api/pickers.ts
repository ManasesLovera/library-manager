import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { BookDetail, BookListItem, PaginatedResponse, User } from '@/types/api'

export function useLoanBookSearch(search: string) {
  return useQuery({
    queryKey: ['loans', 'book-search', search],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<BookListItem>>('/books', {
        params: { search, limit: 10 },
      })
      return data
    },
    enabled: search.trim().length > 0,
  })
}

export function useLoanBookDetail(bookId: string | undefined) {
  return useQuery({
    queryKey: ['loans', 'book-detail', bookId],
    queryFn: async () => {
      const { data } = await apiClient.get<BookDetail>(`/books/${bookId}`)
      return data
    },
    enabled: Boolean(bookId),
  })
}

export function useLoanReaderCandidates() {
  return useQuery({
    queryKey: ['loans', 'reader-candidates'],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<User>>('/users', {
        params: { limit: 100 },
      })
      return data.items.filter((user) => user.role === 'READER')
    },
  })
}
