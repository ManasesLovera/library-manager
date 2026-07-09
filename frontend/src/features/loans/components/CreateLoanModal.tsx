import { useMemo, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label, FieldError } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Spinner } from '@/components/ui/Spinner'
import { ApiError } from '@/types/api'
import type { BookListItem } from '@/types/api'
import { useCreateLoan } from '../api/loans'
import { useLoanBookDetail, useLoanBookSearch, useLoanReaderCandidates } from '../api/pickers'

interface CreateLoanModalProps {
  open: boolean
  onClose: () => void
}

export function CreateLoanModal({ open, onClose }: CreateLoanModalProps) {
  const [bookSearch, setBookSearch] = useState('')
  const [selectedBook, setSelectedBook] = useState<BookListItem | null>(null)
  const [copyId, setCopyId] = useState('')
  const [readerSearch, setReaderSearch] = useState('')
  const [userId, setUserId] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const bookSearchQuery = useLoanBookSearch(bookSearch)
  const bookDetailQuery = useLoanBookDetail(selectedBook?.id)
  const readerCandidatesQuery = useLoanReaderCandidates()
  const createLoan = useCreateLoan()

  const availableCopies = useMemo(
    () => (bookDetailQuery.data?.copies ?? []).filter((copy) => copy.status === 'AVAILABLE'),
    [bookDetailQuery.data],
  )

  const filteredReaders = useMemo(() => {
    const readers = readerCandidatesQuery.data ?? []
    const term = readerSearch.trim().toLowerCase()
    if (!term) return readers
    return readers.filter(
      (reader) =>
        reader.name.toLowerCase().includes(term) || reader.email.toLowerCase().includes(term),
    )
  }, [readerCandidatesQuery.data, readerSearch])

  function reset() {
    setBookSearch('')
    setSelectedBook(null)
    setCopyId('')
    setReaderSearch('')
    setUserId('')
    setFormError(null)
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleSelectBook(book: BookListItem) {
    setSelectedBook(book)
    setCopyId('')
    setFormError(null)
  }

  async function handleSubmit() {
    setFormError(null)
    if (!copyId || !userId) {
      setFormError('Pick a copy and a reader before creating the loan.')
      return
    }
    try {
      await createLoan.mutateAsync({ copyId, userId })
      handleClose()
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message)
      } else {
        setFormError('Something went wrong creating the loan.')
      }
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="New Loan"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={handleClose} disabled={createLoan.isPending}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={createLoan.isPending || !copyId || !userId}
          >
            {createLoan.isPending ? 'Creating…' : 'Create Loan'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <Label htmlFor="loan-book-search">Book</Label>
          <Input
            id="loan-book-search"
            placeholder="Search by title, author, or ISBN"
            value={selectedBook ? selectedBook.title : bookSearch}
            onChange={(e) => {
              setSelectedBook(null)
              setCopyId('')
              setBookSearch(e.target.value)
            }}
          />
          {!selectedBook && bookSearch.trim() && (
            <div className="mt-2 max-h-40 overflow-y-auto rounded-sm border border-ink-faint">
              {bookSearchQuery.isLoading && (
                <div className="flex justify-center p-3">
                  <Spinner />
                </div>
              )}
              {bookSearchQuery.data?.items.length === 0 && (
                <p className="p-3 text-sm text-ink-muted">No books found.</p>
              )}
              {bookSearchQuery.data?.items.map((book) => (
                <button
                  type="button"
                  key={book.id}
                  onClick={() => handleSelectBook(book)}
                  className="block w-full px-3.5 py-2.5 text-left text-sm hover:bg-teal-tint"
                >
                  <span className="font-bold text-ink">{book.title}</span>{' '}
                  <span className="text-ink-muted">by {book.author}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {selectedBook && (
          <div>
            <Label htmlFor="loan-copy">Copy</Label>
            {bookDetailQuery.isLoading ? (
              <div className="flex justify-center p-3">
                <Spinner />
              </div>
            ) : availableCopies.length === 0 ? (
              <p className="text-sm text-ink-muted">No available copies of this book.</p>
            ) : (
              <Select id="loan-copy" value={copyId} onChange={(e) => setCopyId(e.target.value)}>
                <option value="">Select a copy…</option>
                {availableCopies.map((copy) => (
                  <option key={copy.id} value={copy.id}>
                    {copy.id.slice(0, 8)}
                  </option>
                ))}
              </Select>
            )}
          </div>
        )}

        <div>
          <Label htmlFor="loan-reader-search">Reader</Label>
          <Input
            id="loan-reader-search"
            placeholder="Search readers by name or email"
            value={readerSearch}
            onChange={(e) => setReaderSearch(e.target.value)}
          />
          {readerCandidatesQuery.isLoading ? (
            <div className="flex justify-center p-3">
              <Spinner />
            </div>
          ) : (
            <Select
              id="loan-reader"
              className="mt-2"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            >
              <option value="">Select a reader…</option>
              {filteredReaders.map((reader) => (
                <option key={reader.id} value={reader.id}>
                  {reader.name} ({reader.email})
                </option>
              ))}
            </Select>
          )}
        </div>

        <FieldError>{formError ?? undefined}</FieldError>
      </div>
    </Modal>
  )
}
