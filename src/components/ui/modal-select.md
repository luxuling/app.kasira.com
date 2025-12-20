# ModalSelect Component

A reusable modal select component with search, infinite scroll, and customizable options rendering.

## Features

- **Modal Dialog**: Opens in a modal instead of dropdown
- **Search**: Real-time search through options
- **Infinite Scroll**: Load more options as user scrolls
- **Custom Rendering**: Support for custom option rendering
- **TypeScript**: Full type safety
- **Accessibility**: Built with Radix UI primitives

## Usage

```tsx
import { ModalSelect } from '@/components/ui/modal-select'

// Basic usage
<ModalSelect
  value={selectedId}
  onValueChange={setSelectedId}
  options={[
    { id: '1', name: 'Option 1' },
    { id: '2', name: 'Option 2' }
  ]}
  placeholder="Select an option"
/>

// With search and pagination
<ModalSelect
  value={selectedSupplier}
  onValueChange={setSelectedSupplier}
  options={suppliers}
  placeholder="Select supplier"
  searchPlaceholder="Search suppliers..."
  loading={loading}
  onLoadMore={loadMore}
  hasNextPage={hasMore}
/>

// Custom option rendering
<ModalSelect
  value={selectedId}
  onValueChange={setSelectedId}
  options={options}
  renderOption={(option, isSelected) => (
    <div className={`p-3 ${isSelected ? 'bg-blue-50' : ''}`}>
      <div className="font-medium">{option.name}</div>
      {option.description && (
        <div className="text-sm text-gray-500">{option.description}</div>
      )}
    </div>
  )}
/>
```

## Props

### Required Props

- **`value: string`** - Currently selected option ID
- **`onValueChange: (value: string) => void`** - Change handler
- **`options: SelectOption[]`** - Array of options to display

### SelectOption Interface

```tsx
interface SelectOption {
  id: string
  name: string
  label?: string      // Override display name
  description?: string // Additional info
}
```

### Optional Props

- **`placeholder?: string`** - Trigger button placeholder text
- **`searchPlaceholder?: string`** - Search input placeholder
- **`emptyMessage?: string`** - Message when no options found
- **`loading?: boolean`** - Show loading state
- **`onLoadMore?: () => void`** - Load more options callback
- **`hasNextPage?: boolean`** - Whether more pages exist
- **`disabled?: boolean`** - Disable the component
- **`allowClear?: boolean`** - Show clear button (default: true)
- **`triggerClassName?: string`** - Additional CSS for trigger button
- **`renderOption?: (option: SelectOption, isSelected: boolean) => React.ReactNode`** - Custom option rendering

## Implementation Notes

### Infinite Scroll

The component uses `react-intersection-observer` to detect when the last option is visible and triggers `onLoadMore`:

```tsx
const { ref, inView } = useInView({
  threshold: 0,
  triggerOnce: false,
})

// Auto-load more when last item is visible
React.useEffect(() => {
  if (inView && hasNextPage && !loading && onLoadMore) {
    onLoadMore()
  }
}, [inView, hasNextPage, loading, onLoadMore])
```

### Search Integration

Options are filtered client-side for immediate feedback:

```tsx
const filteredOptions = React.useMemo(() => {
  if (!searchQuery.trim()) return options
  
  const query = searchQuery.toLowerCase()
  return options.filter(option => 
    option.name.toLowerCase().includes(query) ||
    option.label?.toLowerCase().includes(query) ||
    option.description?.toLowerCase().includes(query)
  )
}, [options, searchQuery])
```

### Server-side Integration

For large datasets, implement server-side search and pagination:

```tsx
const [suppliers, setSuppliers] = useState<SelectOption[]>([])
const [loading, setLoading] = useState(false)
const [hasMore, setHasMore] = useState(true)
const [page, setPage] = useState(1)

const fetchSuppliers = async (pageNum: number = 1, append: boolean = false) => {
  setLoading(true)
  const { data, hasMore: more } = await supplierActions.fetchSuppliers(pageNum)
  
  if (append) {
    setSuppliers(prev => [...prev, ...data])
  } else {
    setSuppliers(data)
  }
  
  setHasMore(more)
  setLoading(false)
}

const loadMore = () => {
  if (loading || !hasMore) return
  const nextPage = page + 1
  setPage(nextPage)
  fetchSuppliers(nextPage, true)
}
```

## Styling

The component uses Tailwind CSS classes and can be customized with:

- **`triggerClassName`** - Additional classes for trigger button
- **Custom option rendering** via `renderOption` prop
- **Default styles** follow your design system patterns

## Accessibility

- Built with Radix UI `Dialog` component
- Proper ARIA attributes
- Keyboard navigation support
- Screen reader friendly