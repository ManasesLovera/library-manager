import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBooks } from '@/features/books/api/books'
import { BookCard } from '@/features/books/components/BookCard'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageSpinner } from '@/components/ui/Spinner'
import { useAuthStore } from '@/store/authStore'

const LIMIT = 20

export function BookListPage() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch])

  const { data, isPending, isError } = useBooks({
    page,
    limit: LIMIT,
    search: debouncedSearch || undefined,
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 text-ink">{user?.role === 'LIBRARIAN' ? 'Books' : 'Browse'}</h1>
        {user?.role === 'LIBRARIAN' && (
          <Button type="button" onClick={() => navigate('/books/new')}>
            Add Book
          </Button>
        )}
      </div>

      <Input
        type="search"
        placeholder="Search by title, author, or ISBN..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md rounded-pill"
      />

      {isPending && <PageSpinner />}

      {isError && (
        <EmptyState title="Something went wrong" description="Could not load the catalog. Please try again." />
      )}

      {data && data.items.length === 0 && (
        <EmptyState
          title="No books found"
          description={debouncedSearch ? 'Try a different search term.' : 'The catalog is empty.'}
        />
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {data.items.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          <Pagination page={data.page} limit={data.limit} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
