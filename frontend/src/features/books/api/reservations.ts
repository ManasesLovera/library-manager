import { useMutation } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'

/** Local mutation hook — intentionally not imported from src/features/reservations (owned by another module). */
export function useReserveBook() {
  return useMutation({
    mutationFn: async (bookId: string) => {
      await apiClient.post('/reservations', { bookId })
    },
  })
}
