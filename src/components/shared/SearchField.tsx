import * as React from "react"
import { Search, SlidersHorizontal } from "lucide-react"
import { cn } from "cn"

interface SearchFieldProps extends Omit<React.ComponentProps<"input">, "type"> {
  onFilterClick?: React.MouseEventHandler<HTMLButtonElement>
  filterLabel?: string
  filterActive?: boolean
  containerClassName?: string
}

function SearchField({
  className,
  containerClassName,
  onFilterClick,
  filterLabel = "Open filters",
  filterActive = false,
  ...props
}: SearchFieldProps) {
  return (
    <div
      className={cn(
        "flex h-17 w-full items-center gap-3 rounded-xl border border-input bg-card px-4 text-foreground shadow-sm",
        "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        containerClassName
      )}
    >
      <Search
        aria-hidden="true"
        className="size-5 shrink-0 text-foreground"
        strokeWidth={2}
      />

      <input
        type="search"
        className={cn(
          "h-full min-w-0 flex-1 border-0 bg-transparent text-base text-foreground outline-none",
          "placeholder:text-muted-foreground md:text-base",
          className
        )}
        {...props}
      />

      {onFilterClick ? (
        <button
          type="button"
          aria-label={filterLabel}
          aria-pressed={filterActive}
          onClick={onFilterClick}
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-foreground",
            "hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            filterActive && "bg-muted"
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-5" strokeWidth={2} />
        </button>
      ) : (
        <SlidersHorizontal
          aria-hidden="true"
          className="size-5 shrink-0 text-foreground"
          strokeWidth={2}
        />
      )}
    </div>
  )
}

export { SearchField }
export type { SearchFieldProps }
export default SearchField