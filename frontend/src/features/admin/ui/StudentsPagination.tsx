import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from '@ui-sdk/react/pagination';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type StudentsPaginationProps = {
  page: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

const STEP = cn(
  buttonVariants({ variant: 'outline', size: 'sm' }),
  'aria-disabled:pointer-events-none aria-disabled:opacity-50',
);
const PAGE = cn(
  buttonVariants({ variant: 'ghost', size: 'sm' }),
  'aria-[current=page]:bg-muted aria-[current=page]:font-semibold',
);

export function StudentsPagination({
  page,
  total,
  pageSize,
  onPageChange,
}: StudentsPaginationProps) {
  return (
    <Pagination
      aria-label="Pages of students"
      page={page}
      total={total}
      pageSize={pageSize}
      onPageChange={onPageChange}
    >
      <PaginationList className="flex flex-wrap items-center gap-1">
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious className={STEP}>Previous</PaginationPrevious>
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === 'number' ? (
                  <PaginationLink page={item} className={PAGE} />
                ) : (
                  <PaginationEllipsis className="px-1 text-muted-foreground" />
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext className={STEP}>Next</PaginationNext>
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Pagination>
  );
}
