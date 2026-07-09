import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useBook, useCreateBook, useUpdateBook, type BookInput } from '@/features/books/api/books'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input, Label, FieldError } from '@/components/ui/Input'
import { PageSpinner } from '@/components/ui/Spinner'
import { ApiError } from '@/types/api'

interface FormState {
  title: string
  author: string
  isbn: string
  description: string
  publishedYear: string
}

const EMPTY_FORM: FormState = {
  title: '',
  author: '',
  isbn: '',
  description: '',
  publishedYear: '',
}

export function BookFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const { data: existingBook, isPending: isLoadingBook } = useBook(isEdit ? id : undefined)
  const createBook = useCreateBook()
  const updateBook = useUpdateBook(id ?? '')

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (existingBook) {
      setForm({
        title: existingBook.title,
        author: existingBook.author,
        isbn: existingBook.isbn,
        description: existingBook.description ?? '',
        publishedYear: existingBook.publishedYear ? String(existingBook.publishedYear) : '',
      })
    }
  }, [existingBook])

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormState, string>> = {}
    if (!form.title.trim()) nextErrors.title = 'Title is required.'
    if (!form.author.trim()) nextErrors.author = 'Author is required.'
    if (!form.isbn.trim()) nextErrors.isbn = 'ISBN is required.'
    if (form.publishedYear && Number.isNaN(Number(form.publishedYear))) {
      nextErrors.publishedYear = 'Published year must be a number.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!validate()) return

    // Backend uses .strict() Zod schemas — omit optional fields entirely rather than sending "" or NaN.
    const payload: BookInput = {
      title: form.title.trim(),
      author: form.author.trim(),
      isbn: form.isbn.trim(),
      ...(form.description.trim() ? { description: form.description.trim() } : {}),
      ...(form.publishedYear ? { publishedYear: Number(form.publishedYear) } : {}),
    }

    const onError = (err: unknown) => {
      if (err instanceof ApiError && err.code === 'CONFLICT') {
        setErrors((prev) => ({ ...prev, isbn: err.message }))
        return
      }
      setFormError(err instanceof ApiError ? err.message : 'Failed to save book.')
    }

    if (isEdit && id) {
      updateBook.mutate(payload, {
        onSuccess: (book) => navigate(`/books/${book.id}`),
        onError,
      })
    } else {
      createBook.mutate(payload, {
        onSuccess: (book) => navigate(`/books/${book.id}`),
        onError,
      })
    }
  }

  if (isEdit && isLoadingBook) return <PageSpinner />

  const isSaving = createBook.isPending || updateBook.isPending

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h1 text-ink">{isEdit ? 'Edit Book' : 'Add Book'}</h1>

      <Card className="p-6">
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
            />
            <FieldError>{errors.title}</FieldError>
          </div>

          <div>
            <Label htmlFor="author">Author</Label>
            <Input
              id="author"
              value={form.author}
              onChange={(e) => setField('author', e.target.value)}
            />
            <FieldError>{errors.author}</FieldError>
          </div>

          <div>
            <Label htmlFor="isbn">ISBN</Label>
            <Input id="isbn" value={form.isbn} onChange={(e) => setField('isbn', e.target.value)} />
            <FieldError>{errors.isbn}</FieldError>
          </div>

          <div>
            <Label htmlFor="publishedYear">Published Year</Label>
            <Input
              id="publishedYear"
              type="number"
              value={form.publishedYear}
              onChange={(e) => setField('publishedYear', e.target.value)}
            />
            <FieldError>{errors.publishedYear}</FieldError>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={4}
              className="w-full rounded-sm border border-ink-faint bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted focus:border-teal focus:outline-none focus:ring-4 focus:ring-teal/15"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
            <FieldError>{errors.description}</FieldError>
          </div>

          {formError && <p className="text-sm text-danger">{formError}</p>}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isSaving}>
              {isEdit ? 'Save Changes' : 'Create Book'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)} disabled={isSaving}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
