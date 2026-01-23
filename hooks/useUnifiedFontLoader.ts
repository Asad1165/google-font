'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

export interface FontDefinition {
  id?: string
  family: string
  displayName?: string
  category: string
  source: 'google' | 'custom' | 'system'
  variants: string[]
  subsets?: string[]
  url?: string // S3 URL for custom fonts
}

interface FontLoadResult {
  success: boolean
  family: string
  error?: string
}

interface UseUnifiedFontLoaderReturn {
  loadFont: (font: FontDefinition, variants?: string[]) => Promise<FontLoadResult>
  preloadFont: (font: FontDefinition, variants?: string[]) => Promise<FontLoadResult>
  isLoading: boolean
  loadedFonts: Set<string>
  loadingFonts: Set<string>
  clearCache: () => void
}

// Global cache to persist across component remounts
const globalFontCache = new Set<string>()
const globalLoadingPromises = new Map<string, Promise<FontLoadResult>>()

export const useUnifiedFontLoader = (): UseUnifiedFontLoaderReturn => {
  const [isLoading, setIsLoading] = useState(false)
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set(globalFontCache))
  const [loadingFonts, setLoadingFonts] = useState<Set<string>>(new Set())
  
  const loadingPromisesRef = useRef<Map<string, Promise<FontLoadResult>>>(globalLoadingPromises)

  // Sync with global cache
  useEffect(() => {
    setLoadedFonts(new Set(globalFontCache))
  }, [])

  const createFontKey = useCallback((family: string, variants: string[] = ['400']) => {
    return `${family}:${variants.sort().join(',')}`
  }, [])

  const createGoogleFontUrl = useCallback((family: string, variants: string[] = ['400']) => {
    const weights = variants.filter(v => !v.includes('italic')).join(';')
    const italicWeights = variants.filter(v => v.includes('italic')).map(v => v.replace('italic', '')).join(';')
    
    let fontSpec = `${family.replace(/\s+/g, '+')}:wght@${weights}`
    if (italicWeights) {
      fontSpec += `;ital,wght@1,${italicWeights}`
    }
    
    return `https://fonts.googleapis.com/css2?family=${fontSpec}&display=swap`
  }, [])

  const loadFontViaCSS = useCallback(async (url: string, family: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      // Check if link already exists
      const existingLink = document.querySelector(`link[href="${url}"]`)
      if (existingLink) {
        resolve()
        return
      }

      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = url
      link.crossOrigin = 'anonymous'
      
      link.onload = () => resolve()
      link.onerror = () => reject(new Error(`Failed to load CSS for ${family}`))
      
      document.head.appendChild(link)
    })
  }, [])

  const loadFontViaFontFace = useCallback(async (
    fontUrl: string, 
    family: string, 
    variants: string[] = ['400']
  ): Promise<void> => {
    if (!('fonts' in document)) {
      throw new Error('FontFace API not supported')
    }

    const loadPromises = variants.map(async (variant) => {
      const isItalic = variant.includes('italic')
      const weight = variant.replace('italic', '') || '400'
      
      const fontFace = new FontFace(family, `url(${fontUrl})`, {
        weight,
        style: isItalic ? 'italic' : 'normal',
        display: 'swap'
      })

      try {
        const loadedFontFace = await fontFace.load()
        document.fonts.add(loadedFontFace)
        return loadedFontFace
      } catch (error) {
        console.warn(`Failed to load ${family} ${variant}:`, error)
        throw error
      }
    })

    await Promise.all(loadPromises)
  }, [])

  const loadFont = useCallback(async (
    font: FontDefinition, 
    variants: string[] = font.variants || ['400']
  ): Promise<FontLoadResult> => {
    const fontKey = createFontKey(font.family, variants)
    
    // Return if already loaded
    if (globalFontCache.has(fontKey)) {
      return { success: true, family: font.family }
    }

    // Return existing promise if currently loading
    const existingPromise = loadingPromisesRef.current.get(fontKey)
    if (existingPromise) {
      return existingPromise
    }

    // Create new loading promise
    const loadPromise = (async (): Promise<FontLoadResult> => {
      try {
        setIsLoading(true)
        setLoadingFonts(prev => new Set([...prev, fontKey]))

        switch (font.source) {
          case 'google': {
            const googleUrl = createGoogleFontUrl(font.family, variants)
            await loadFontViaCSS(googleUrl, font.family)
            break
          }
          
          case 'custom': {
            if (!font.url) {
              throw new Error(`Custom font ${font.family} missing URL`)
            }
            await loadFontViaFontFace(font.url, font.family, variants)
            break
          }
          
          case 'system': {
            // System fonts don't need loading, just verify availability
            const testElement = document.createElement('div')
            testElement.style.fontFamily = `"${font.family}", monospace`
            testElement.style.position = 'absolute'
            testElement.style.visibility = 'hidden'
            testElement.textContent = 'Test'
            document.body.appendChild(testElement)
            
            // Simple check - in production you might want more sophisticated detection
            const isAvailable = testElement.offsetWidth > 0
            document.body.removeChild(testElement)
            
            if (!isAvailable) {
              throw new Error(`System font ${font.family} not available`)
            }
            break
          }
          
          default:
            throw new Error(`Unsupported font source: ${font.source}`)
        }

        // Mark as loaded
        globalFontCache.add(fontKey)
        setLoadedFonts(new Set(globalFontCache))
        
        return { success: true, family: font.family }

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        console.error(`Font loading failed for ${font.family}:`, error)
        return { success: false, family: font.family, error: errorMessage }
        
      } finally {
        setIsLoading(false)
        setLoadingFonts(prev => {
          const newSet = new Set(prev)
          newSet.delete(fontKey)
          return newSet
        })
        loadingPromisesRef.current.delete(fontKey)
      }
    })()

    loadingPromisesRef.current.set(fontKey, loadPromise)
    return loadPromise

  }, [createFontKey, createGoogleFontUrl, loadFontViaCSS, loadFontViaFontFace])

  const preloadFont = useCallback(async (
    font: FontDefinition, 
    variants: string[] = font.variants || ['400']
  ): Promise<FontLoadResult> => {
    // Preload works the same as load but with lower priority
    return loadFont(font, variants)
  }, [loadFont])

  const clearCache = useCallback(() => {
    globalFontCache.clear()
    globalLoadingPromises.clear()
    setLoadedFonts(new Set())
    setLoadingFonts(new Set())
    
    // Remove font stylesheets (optional - might cause FOUC)
    const fontLinks = document.querySelectorAll('link[href*="fonts.googleapis.com"]')
    fontLinks.forEach(link => link.remove())
    
    // Clear FontFace fonts
    if ('fonts' in document) {
      document.fonts.clear()
    }
  }, [])

  return {
    loadFont,
    preloadFont,
    isLoading,
    loadedFonts,
    loadingFonts,
    clearCache
  }
}