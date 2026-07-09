import { useState } from 'react'
import { Tr, Td } from '@/components/ui/Table'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { CopyStatusBadge } from '@/features/books/components/CopyStatusBadge'
import { useDeleteCopy, useUpdateCopyStatus } from '@/features/books/api/copies'
import { ApiError, type Copy, type CopyStatus } from '@/types/api'

const STATUS_OPTIONS: CopyStatus[] = ['AVAILABLE', 'LOANED', 'RESERVED', 'LOST', 'MAINTENANCE']

export function CopyRow({ copy, bookId }: { copy: Copy; bookId: string }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const updateStatus = useUpdateCopyStatus(bookId)
  const deleteCopy = useDeleteCopy(bookId)

  function handleStatusChange(status: CopyStatus) {
    setError(null)
    updateStatus.mutate(
      { copyId: copy.id, status },
      {
        onError: (err) => {
          setError(err instanceof ApiError ? err.message : 'Failed to update copy status.')
        },
      },
    )
  }

  function handleDelete() {
    setError(null)
    deleteCopy.mutate(copy.id, {
      onSuccess: () => setConfirmDelete(false),
      onError: (err) => {
        setError(err instanceof ApiError ? err.message : 'Failed to delete copy.')
        setConfirmDelete(false)
      },
    })
  }

  return (
    <Tr>
      <Td className="font-mono text-xs">{copy.id.slice(0, 8)}</Td>
      <Td>
        <CopyStatusBadge status={copy.status} />
      </Td>
      <Td>
        <div className="flex items-center gap-2">
          <Select
            value={copy.status}
            disabled={updateStatus.isPending}
            onChange={(e) => handleStatusChange(e.target.value as CopyStatus)}
            className="w-auto"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setConfirmDelete(true)}
            disabled={deleteCopy.isPending}
          >
            Delete
          </Button>
        </div>
        {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
      </Td>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete copy"
        description="Are you sure you want to delete this copy?"
        confirmLabel="Delete"
        destructive
        loading={deleteCopy.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </Tr>
  )
}
