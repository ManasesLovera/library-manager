import { useMutation, useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/apiClient'
import { useAuthStore } from '@/store/authStore'
import type { User } from '@/types/api'

interface AuthResponse {
  token: string
  user: User
}

interface LoginInput {
  email: string
  password: string
}

interface RegisterInput {
  name: string
  email: string
  password: string
}

export function useLogin() {
  const login = useAuthStore((s) => s.login)
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', input)
      return data
    },
    onSuccess: (data) => login(data.token, data.user),
  })
}

export function useRegister() {
  const login = useAuthStore((s) => s.login)
  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/register', input)
      return data
    },
    onSuccess: (data) => login(data.token, data.user),
  })
}

export function useMe() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { data } = await apiClient.get<User>('/auth/me')
      return data
    },
    enabled: isAuthenticated,
  })
}
