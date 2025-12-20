'use client'

import * as React from 'react'
import { useInView } from 'react-intersection-observer'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Search, X, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SelectOption {
  id: string
  name: string
  label?: string
  description?: string
}

interface ModalSelectProps {
  value?: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  loading?: boolean
  onLoadMore?: () => void
  hasNextPage?: boolean
  disabled?: boolean
  allowClear?: boolean
  triggerClassName?: string
  renderOption?: (option: SelectOption, isSelected: boolean) => React.ReactNode
}

export function ModalSelect({
  value,
  onValueChange,
  options,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  emptyMessage = 'No options found',
  loading = false,
  onLoadMore,
  hasNextPage = false,
  disabled = false,
  allowClear = true,
  triggerClassName,
  renderOption
}: ModalSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const { ref, inView } = useInView({
    threshold: 0,
    triggerOnce: false,
  })

  // Load more when last item is visible
  React.useEffect(() => {
    if (inView && hasNextPage && !loading && onLoadMore) {
      onLoadMore()
    }
  }, [inView, hasNextPage, loading, onLoadMore])

  // Filter options based on search query
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery.trim()) return options

    const query = searchQuery.toLowerCase()
    return options.filter(option =>
      option.name.toLowerCase().includes(query) ||
      option.label?.toLowerCase().includes(query) ||
      option.description?.toLowerCase().includes(query)
    )
  }, [options, searchQuery])

  // Get selected option
  const selectedOption = React.useMemo(() => {
    if (!value) return null
    return options.find(option => option.id === value)
  }, [value, options])

  // Handle option selection
  const handleSelect = (option: SelectOption) => {
    onValueChange(option.id)
    setOpen(false)
    setSearchQuery('')
  }

  // Handle clear selection
  const handleClear = () => {
    onValueChange('')
    setSearchQuery('')
  }

  // Reset search when dialog closes
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      setSearchQuery('')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn('w-full justify-between', triggerClassName)} disabled={disabled}>
          <span className="truncate">
            {selectedOption ? (
              <span className="flex items-center gap-2">
                {selectedOption.label || selectedOption.name}
                {selectedOption.description && (
                  <span className="text-muted-foreground text-xs">
                    {selectedOption.description}
                  </span>
                )}
              </span>
            ) : (
              placeholder
            )}
          </span>
          {allowClear && selectedOption && (
            <X className="h-4 w-4 ml-2 flex-shrink-0" onClick={(e) => {
              e.stopPropagation()
              handleClear()
            }}
            />
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Select an option</DialogTitle>
          <DialogDescription>
            Search and select from available options
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={searchPlaceholder} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto space-y-1">
            {loading && filteredOptions.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {emptyMessage}
              </div>
            ) : (
              <>
                {filteredOptions.map((option, index) => {
                  const isSelected = option.id === value
                  const isLast = index === filteredOptions.length - 1

                  if (renderOption) {
                    return (
                      <div key={option.id} ref={isLast && hasNextPage ? ref : undefined}>
                        {renderOption(option, isSelected)}
                      </div>
                    )
                  }

                  return (
                    <div key={option.id} ref={isLast && hasNextPage ? ref : undefined} className={` flex items-center
            justify-between p-3 rounded-lg cursor-pointer transition-colors hover:bg-muted ${isSelected
                        ? 'bg-primary/10 border border-primary/20' : ''} `} onClick={() => handleSelect(option)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{option.label || option.name}</div>
                        {option.description && (
                          <div className="text-sm text-muted-foreground truncate">
                            {option.description}
                          </div>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="h-4 w-4 text-primary flex-shrink-0 ml-2" />
                      )}
                    </div>
                  )
                })}

                {/* Loading indicator for infinite scroll */}
                {loading && hasNextPage && (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Selected Option Summary */}
          {selectedOption && (
            <div className="pt-3 border-t">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Selected:</span>
                <Badge variant="secondary">
                  {selectedOption.label || selectedOption.name}
                </Badge>
                {allowClear && (
                  <Button variant="ghost" size="sm" onClick={handleClear} className="h-6 px-2">
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
