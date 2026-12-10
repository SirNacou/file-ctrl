import { useAtom } from '@tanstack/react-store'
import type { RowSelectionState } from '@tanstack/react-table'

import type { DirectoryEntry } from '#/client/gen/index.ts'
import { Checkbox } from '#/components/ui/checkbox.tsx'

import { formatBytes, getFileIcon } from '../types'
import { rowSelectionAtom } from './file-table'
import { FileTableContextMenu } from './file-table-context-menu'

type FileGridProps = {
  storagePath: string
  subpath?: string
  data: DirectoryEntry[]
  itemSelected?: (item: DirectoryEntry) => void
}

export const FileGrid = ({ storagePath, subpath, data, itemSelected }: FileGridProps) => {
  const [rowSelection, setRowSelection] = useAtom(rowSelectionAtom)

  function toggleItem(item: DirectoryEntry, selected: boolean) {
    const nextSelection: RowSelectionState = { ...rowSelection }
    if (selected) {
      nextSelection[item.path] = true
    } else {
      delete nextSelection[item.path]
    }
    setRowSelection(nextSelection)
  }

  function toggleAll(selected: boolean) {
    const nextSelection = data.reduce<RowSelectionState>((selection, item) => {
      if (selected) selection[item.path] = true
      return selection
    }, {})
    setRowSelection(nextSelection)
  }

  const selectedCount = data.filter((item) => rowSelection[item.path]).length
  const allSelected = data.length > 0 && selectedCount === data.length
  const someSelected = selectedCount > 0 && !allSelected

  if (data.length === 0) {
    return (
      <div className="bg-card grid min-h-64 place-items-center rounded-xl border-2 shadow">
        <span className="text-muted-foreground">This folder is empty.</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1 text-sm">
        <Checkbox
          className="size-5"
          checked={allSelected}
          indeterminate={someSelected}
          onCheckedChange={toggleAll}
          aria-label="Select all files"
        />
        <span className="text-muted-foreground">
          {selectedCount > 0 ? `${selectedCount} selected` : 'Select all'}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data.map((item) => {
          const Icon = getFileIcon(item.name, item.is_dir)
          const selected = Boolean(rowSelection[item.path])
          const date = new Date(item.mod_time)

          return (
            <FileTableContextMenu
              key={item.path}
              entry={item}
              storagePath={storagePath}
              subpath={subpath}
            >
              <div
                role="button"
                tabIndex={0}
                data-state={selected ? 'selected' : undefined}
                aria-label={`Open ${item.name}`}
                aria-pressed={selected}
                className="bg-card hover:bg-accent/40 focus-visible:ring-ring/50 data-[state=selected]:border-primary data-[state=selected]:bg-primary/5 relative flex min-h-44 cursor-pointer flex-col rounded-xl border-2 p-4 shadow transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
                onClick={() => itemSelected?.(item)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    itemSelected?.(item)
                  }
                }}
              >
                <Checkbox
                  className="absolute top-3 right-3 size-5"
                  checked={selected}
                  onCheckedChange={(checked) => toggleItem(item, checked)}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={`Select ${item.name}`}
                />
                <Icon
                  className={`mb-auto size-10 ${
                    item.is_dir ? 'fill-amber-500/20 text-amber-500' : 'text-muted-foreground'
                  }`}
                />
                <span className="mt-5 truncate font-medium" title={item.name}>
                  {item.name}
                </span>
                <span className="text-muted-foreground mt-1 text-xs">
                  {item.is_dir
                    ? 'Folder'
                    : `${formatBytes(item.size)} · ${date.toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}`}
                </span>
              </div>
            </FileTableContextMenu>
          )
        })}
      </div>
    </div>
  )
}
