import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUsers } from '@/features/users/api/users'
import { RoleBadge } from '@/features/users/components/RoleBadge'
import { Table, Thead, Tbody, Tr, Th, Td } from '@/components/ui/Table'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'

const LIMIT = 20

export function UsersListPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, isPending, isError } = useUsers({ page, limit: LIMIT })

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">Users</h1>

      {isPending && <PageSpinner />}

      {isError && (
        <EmptyState title="Something went wrong" description="Could not load users. Please try again." />
      )}

      {data && data.items.length === 0 && (
        <EmptyState title="No users found" description="There are no registered users yet." />
      )}

      {data && data.items.length > 0 && (
        <>
          <Table>
            <Thead>
              <Tr>
                <Th>Name</Th>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Joined</Th>
              </Tr>
            </Thead>
            <Tbody>
              {data.items.map((user) => (
                <Tr
                  key={user.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/users/${user.id}`)}
                >
                  <Td className="text-body-strong">{user.name}</Td>
                  <Td>{user.email}</Td>
                  <Td>
                    <RoleBadge role={user.role} />
                  </Td>
                  <Td>{new Date(user.createdAt).toLocaleDateString()}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={data.page} limit={data.limit} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
