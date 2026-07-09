import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { Copy, CopyStatus } from '@/types/api'

function invalidateBook(queryClient: ReturnType<typeof useQueryClient>, bookId: string) {
  queryClient.invalidateQueries({ queryKey: ['books', 'detail', bookId] })
  queryClient.invalidateQueries({ queryKey: ['books', 'list'] })
}

export function useAddCopy(bookId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<Copy>(`/books/${bookId}/copies`)
      return data
    },
    onSuccess: () => invalidateBook(queryClient, bookId),
  })
}

export function useUpdateCopyStatus(bookId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ copyId, status }: { copyId: string; status: CopyStatus }) => {
      const { data } = await apiClient.patch<Copy>(`/copies/${copyId}`, { status })
      return data
    },
    onSuccess: () => invalidateBook(queryClient, bookId),
  })
}

export function useDeleteCopy(bookId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (copyId: string) => {
      await apiClient.delete(`/copies/${copyId}`)
    },
    onSuccess: () => invalidateBook(queryClient, bookId),
  })
}
