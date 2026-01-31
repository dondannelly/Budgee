'use client'

import { useCallback, useState } from 'react'
import { parseImportFile } from '@/lib/utils/import-parser'
import type { BankImportResult, TemplateImportResult } from '@/lib/types/import'
import { ClientOnly } from '@/components/ClientOnly'

const MAX_SIZE_MB = 5
const ACCEPT = '.csv,.json,application/json,text/csv'

interface ImportUploaderProps {
  onParsed: (result: BankImportResult | TemplateImportResult) => void
  onError: (message: string) => void
}

export function ImportUploader({ onParsed, onError }: ImportUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) return
      const name = file.name.toLowerCase()
      if (!name.endsWith('.csv') && !name.endsWith('.json')) {
        onError('Please upload a CSV or JSON file')
        return
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        onError(`File is too large (max ${MAX_SIZE_MB}MB)`)
        return
      }
      setIsLoading(true)
      try {
        const result = await parseImportFile(file, { type: 'auto' })
        onParsed(result)
      } catch (e) {
        onError(e instanceof Error ? e.message : 'Failed to parse file')
      } finally {
        setIsLoading(false)
      }
    },
    [onParsed, onError]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
      e.target.value = ''
    },
    [handleFile]
  )

  return (
    <ClientOnly>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center transition-colors
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'}
        `}
      >
        <input
          type="file"
          accept={ACCEPT}
          onChange={onInputChange}
          className="hidden"
          id="import-file-input"
          disabled={isLoading}
        />
        <label htmlFor="import-file-input" className="cursor-pointer block">
          {isLoading ? (
            <p className="text-gray-600">Parsing file...</p>
          ) : (
            <>
              <p className="text-gray-700 font-medium">
                Drop your bank or budget file here, or click to browse
              </p>
              <p className="text-sm text-gray-500 mt-1">
                CSV or JSON, max {MAX_SIZE_MB}MB. Bank statements (e.g. Transaction Date, CAD$) are auto-detected.
              </p>
            </>
          )}
        </label>
      </div>
    </ClientOnly>
  )
}
