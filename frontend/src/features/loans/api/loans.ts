import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import type { LoanWithCopy, Loan, PaginatedResponse } from '@/types/api'

export interface LoanListParams {
  page?: number
  limit?: number
}

export interface CreateLoanInput {
  copyId: string
  userId: string
}

const loanKeys = {
  all: ['loans'] as const,
  list: (params: LoanListParams) => ['loans', params] as const,
}

export function useLoans(params: LoanListParams) {
  return useQuery({
    queryKey: loanKeys.list(params),
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<LoanWithCopy>>('/loans', { params })
      return data
    },
    placeholderData: (prev) => prev,
  })
}

export function useCreateLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateLoanInput) => {
      // Response is the bare Loan, no nested copy/book — refetch the list instead of using this.
      const { data } = await apiClient.post<Loan>('/loans', input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: loanKeys.all })
    },
  })
}

export function useReturnLoan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (loanId: string) => {
      const { data } = await apiClient.patch<Loan>(`/loans/${loanId}/return`)
      return data
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: loanKeys.all })
    },
  })
}
