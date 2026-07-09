import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { BookListItem } from '@/types/api'

export function BookCard({ book }: { book: BookListItem }) {
  const count = book._count.copies
  return (
    <Link to={`/books/${book.id}`}>
      <Card className="flex h-full flex-col gap-2 p-4 hover:shadow-md">
        <h3 className="text-body-strong text-ink">{book.title}</h3>
        <p className="text-small text-ink-muted">{book.author}</p>
        <div className="mt-auto pt-2">
          <Badge tone="teal">
            {count} {count === 1 ? 'copy' : 'copies'}
          </Badge>
        </div>
      </Card>
    </Link>
  )
}
