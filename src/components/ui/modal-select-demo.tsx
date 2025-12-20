'use client'

import * as React from 'react'
import { ModalSelect } from '@/components/ui/modal-select'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

import type { SelectOption } from '@/components/ui/modal-select'

// Demo data
const demoOptions: SelectOption[] = [
  { id: '1', name: 'Premium Widgets', description: 'High-quality widgets for professional use' },
  { id: '2', name: 'Standard Widgets', description: 'Everyday widgets for general purpose' },
  { id: '3', name: 'Basic Widgets', description: 'Simple widgets for basic needs' },
  { id: '4', name: 'Custom Widgets', description: 'Tailored solutions for specific requirements' },
]

// Simulate infinite scroll loading
export function ModalSelectDemo() {
  const [selectedOption, setSelectedOption] = React.useState<string>('')
  const [loading, setLoading] = React.useState(false)
  const [hasMore, setHasMore] = React.useState(true)
  const [loadedOptions, setLoadedOptions] = React.useState<SelectOption[]>(demoOptions.slice(0, 2))

  const loadMore = React.useCallback(async () => {
    setLoading(true)
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Simulate loading more items
    const nextOptions = demoOptions.slice(loadedOptions.length, loadedOptions.length + 2)
    setLoadedOptions(prev => [...prev, ...nextOptions])
    setHasMore(loadedOptions.length + 2 < demoOptions.length)
    setLoading(false)
  }, [loadedOptions.length])

  // Custom option renderer example
  const renderOption = (option: SelectOption, isSelected: boolean) => (
    <div className={`
      p-4 border rounded-lg cursor-pointer transition-all
      ${isSelected ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50 border-gray-200'}
    `}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="font-medium text-gray-900">{option.name}</div>
          {option.description && (
            <div className="text-sm text-gray-500 mt-1">{option.description}</div>
          )}
        </div>
        <div className="ml-3">
          {isSelected ? (
            <Badge variant="default">Selected</Badge>
          ) : (
            <Badge variant="outline">Option</Badge>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Basic ModalSelect */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Usage</CardTitle>
          <CardDescription>
            Simple modal select with search functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ModalSelect
            value={selectedOption}
            onValueChange={setSelectedOption}
            options={demoOptions}
            placeholder="Select a widget type"
            searchPlaceholder="Search widget types..."
          />
          
          {selectedOption && (
            <div className="p-3 bg-muted rounded-lg">
              <strong>Selected:</strong> {demoOptions.find(opt => opt.id === selectedOption)?.name}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ModalSelect with infinite scroll */}
      <Card>
        <CardHeader>
          <CardTitle>Infinite Scroll</CardTitle>
          <CardDescription>
            Modal select with infinite scroll pagination
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ModalSelect
            value={selectedOption}
            onValueChange={setSelectedOption}
            options={loadedOptions}
            placeholder="Select widget with infinite scroll"
            searchPlaceholder="Search and scroll for more..."
            loading={loading}
            onLoadMore={loadMore}
            hasNextPage={hasMore}
          />
          
          <div className="text-sm text-muted-foreground">
            Loaded: {loadedOptions.length} of {demoOptions.length} options
          </div>
        </CardContent>
      </Card>

      {/* ModalSelect with custom rendering */}
      <Card>
        <CardHeader>
          <CardTitle>Custom Rendering</CardTitle>
          <CardDescription>
            Modal select with custom option styling
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ModalSelect
            value={selectedOption}
            onValueChange={setSelectedOption}
            options={demoOptions}
            placeholder="Select with custom rendering"
            searchPlaceholder="Search with custom display..."
            renderOption={renderOption}
          />
          
          {selectedOption && (
            <div className="p-3 bg-muted rounded-lg">
              <strong>Custom selected:</strong> {demoOptions.find(opt => opt.id === selectedOption)?.name}
            </div>
          )}
        </CardContent>
      </Card>

      {/* State management demo */}
      <Card>
        <CardHeader>
          <CardTitle>State Management</CardTitle>
          <CardDescription>
            Current component state for debugging
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div><strong>Selected ID:</strong> {selectedOption || 'None'}</div>
            <div><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</div>
            <div><strong>Has More:</strong> {hasMore ? 'Yes' : 'No'}</div>
            <div><strong>Loaded Options:</strong> {loadedOptions.length}</div>
          </div>
          <Button 
            variant="outline" 
            onClick={() => {
              setSelectedOption('')
              setLoadedOptions(demoOptions.slice(0, 2))
              setHasMore(true)
              setLoading(false)
            }}
            className="mt-4"
          >
            Reset State
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}