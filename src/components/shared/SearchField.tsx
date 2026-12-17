import * as React from "react"
import { Search, SlidersHorizontal } from "lucide-react"
import { cn } from "cn"

interface SearchFieldProps extends Omit<React.ComponentProps<"input">, "type"> {
  onFilterClick?: React.MouseEventHandler<HTMLButtonElement>
  filterLabel?: string
  filterActive?: boolean
  containerClassName?: string
  showFilterButton?: boolean
}

function SearchField({
  className,
  containerClassName,
  onFilterClick,
  filterLabel = "Open filters",
  filterActive = false,
  showFilterButton = true,
  placeholder = "Search station or location",
  ...props
}: SearchFieldProps) {
  return (
    <div
      className={cn(
        "flex h-[42px] w-full items-center gap-[10px] rounded-[24px] bg-[#FFFEFA] py-[2px] pl-4 pr-[2px]",
        "shadow-[0_4px_16px_rgba(61.2,51,40.8,0.13)]",
        "focus-within:ring-2 focus-within:ring-ring/50",
        containerClassName
      )}
    >
      <Search
        aria-hidden="true"
        className="size-[18px] shrink-0 text-[#24163D]"
        strokeWidth={1.65}
      />

      <input
        type="search"
        className={cn(
          "h-5 min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] font-medium text-[#536273] outline-none",
          "placeholder:text-[#536273]",
          className
        )}
        placeholder={placeholder}
        {...props}
      />

      {showFilterButton && (
        <button
          type="button"
          aria-label={filterLabel}
          aria-pressed={filterActive}
          onClick={onFilterClick}
          className={cn(
            "inline-flex h-[38px] w-[41px] shrink-0 items-center justify-center rounded-[22px] bg-[#DDECF5] text-[#245D87]",
            "hover:bg-[#D3E5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-5" strokeWidth={1.58} />
        </button>
      )}
    </div>
  )
}

export { SearchField }
export type { SearchFieldProps }
export default SearchField