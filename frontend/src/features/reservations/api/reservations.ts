import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { PaginatedResponse, Reservation, ReservationWithBook } from '@/types/api'

export interface ReservationListParams {
  page?: number
  limit?: number
}

const reservationKeys = {
  all: ['reservations'] as const,
  list: (params: ReservationListParams) => ['reservations', params] as const,
}

export function useReservations(params: ReservationListParams) {
  return useQuery({
    queryKey: reservationKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<ReservationWithBook>>('/reservations', {
        params,
      })
      return data
    },
    placeholderData: (prev) => prev,
  })
}

export function useCancelReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (reservationId: string) => {
      // Quirk: this endpoint returns 200 with the updated reservation body, not 204.
      const { data } = await apiClient.delete<Reservation>(`/reservations/${reservationId}`)
      return data
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: reservationKeys.all })
    },
  })
}
