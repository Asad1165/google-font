'use client'

import { useState, useEffect, useCallback } from 'react'
import { FontDefinition } from './useUnifiedFontLoader'

interface UseFontAPIReturn {
  fonts: FontDefinition[]
  loading: boolean
  error: string | null
  uploadFont: (file: File, metadata?: FontUploadMetadata) => Promise<FontDefinition>
  deleteFont: (fontId: string) => Promise<void>
  refreshFonts: () => Promise<void>
}

interface FontUploadMetadata {
  family?: string
  displayName?: string
  category?: string
  variants?: string[]
  tenantId?: string
  userId?: string
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const useFontAPI = (tenantId?: string): UseFontAPIReturn => {
  const [fonts, setFonts] = useState<FontDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const getHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    }
    
    if (tenantId) {
      headers['x-tenant-id'] = tenantId
    }
    
    return headers
  }, [tenantId])

  const fetchFonts = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (tenantId) {
        params.append('tenantId', tenantId)
      }

      const response = await fetch(`${API_BASE_URL}/api/fonts?${params}`, {
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.success) {
        setFonts(data.fonts)
      } else {
        throw new Error(data.error || 'Failed to fetch fonts')
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch fonts'
      setError(errorMessage)
      console.error('Font fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [tenantId, getHeaders])

  const uploadFont = useCallback(async (
    file: File, 
    metadata: FontUploadMetadata = {}
  ): Promise<FontDefinition> => {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      // Add metadata fields
      if (metadata.family) formData.append('family', metadata.family)
      if (metadata.displayName) formData.append('displayName', metadata.displayName)
      if (metadata.category) formData.append('category', metadata.category)
      if (metadata.variants) formData.append('variants', metadata.variants.join(','))
      if (metadata.tenantId) formData.append('tenantId', metadata.tenantId)
      if (metadata.userId) formData.append('userId', metadata.userId)

      const headers: Record<string, string> = {}
      if (tenantId) {
        headers['x-tenant-id'] = tenantId
      }

      const response = await fetch(`${API_BASE_URL}/api/fonts/upload`, {
        method: 'POST',
        headers,
        body: formData
      })

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.success) {
        // Add to local state
        setFonts(prev => [...prev, data.font])
        return data.font
      } else {
        throw new Error(data.error || 'Upload failed')
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed'
      throw new Error(errorMessage)
    }
  }, [tenantId])

  const deleteFont = useCallback(async (fontId: string): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/fonts/${fontId}`, {
        method: 'DELETE',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(`Delete failed: ${response.status}`)
      }

      const data = await response.json()
      
      if (data.success) {
        // Remove from local state
        setFonts(prev => prev.filter(font => font.id !== fontId))
      } else {
        throw new Error(data.error || 'Delete failed')
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Delete failed'
      throw new Error(errorMessage)
    }
  }, [getHeaders])

  const refreshFonts = useCallback(async () => {
    await fetchFonts()
  }, [fetchFonts])

  // Initial load
  useEffect(() => {
    fetchFonts()
  }, [fetchFonts])

  return {
    fonts,
    loading,
    error,
    uploadFont,
    deleteFont,
    refreshFonts
  }
}