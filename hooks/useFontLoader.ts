'use client'

import { useState, useCallback, useRef } from 'react'

interface UseFontLoaderReturn {
  loadFont: (fontFamily: string, variants?: string[]) => Promise<void>
  isLoading: boolean
  loadedFonts: Set<string>
}

// Cache for loaded fonts to avoid reloading
const loadedFontsCache = new Set<string>()

export const useFontLoader = (): UseFontLoaderReturn => {
  const [isLoading, setIsLoading] = useState(false)
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set(loadedFontsCache))
  const loadingPromises = useRef<Map<string, Promise<void>>>(new Map())

  const loadFont = useCallback(async (fontFamily: string, variants: string[] = ['400']) => {
    // Check if font is already loaded
    if (loadedFontsCache.has(fontFamily)) {
      return
    }

    // Check if font is currently being loaded
    const existingPromise = loadingPromises.current.get(fontFamily)
    if (existingPromise) {
      return existingPromise
    }

    setIsLoading(true)

    const loadPromise = new Promise<void>((resolve, reject) => {
      try {
        // Create Google Fonts URL
        const fontUrl = createGoogleFontUrl(fontFamily, variants)
        
        // Check if link already exists
        const existingLink = document.querySelector(`link[href*="${encodeURIComponent(fontFamily)}"]`)
        if (existingLink) {
          loadedFontsCache.add(fontFamily)
          setLoadedFonts(new Set(loadedFontsCache))
          resolve()
          return
        }

        // Create and append link element
        const link = document.createElement('link')
        link.rel = 'stylesheet'
        link.href = fontUrl
        
        link.onload = () => {
          loadedFontsCache.add(fontFamily)
          setLoadedFonts(new Set(loadedFontsCache))
          resolve()
        }
        
        link.onerror = () => {
          reject(new Error(`Failed to load font: ${fontFamily}`))
        }

        document.head.appendChild(link)

        // Alternative method using FontFace API for better control
        if ('fonts' in document) {
          const fontFace = new FontFace(
            fontFamily,
            `url(${fontUrl})`,
            { display: 'swap' }
          )

          fontFace.load().then(() => {
            document.fonts.add(fontFace)
            loadedFontsCache.add(fontFamily)
            setLoadedFonts(new Set(loadedFontsCache))
            resolve()
          }).catch(() => {
            // Fallback to link method if FontFace fails
            // The link element should still work
          })
        }

      } catch (error) {
        reject(error)
      }
    })

    loadingPromises.current.set(fontFamily, loadPromise)

    try {
      await loadPromise
    } catch (error) {
      console.error('Font loading error:', error)
      throw error
    } finally {
      setIsLoading(false)
      loadingPromises.current.delete(fontFamily)
    }
  }, [])

  return {
    loadFont,
    isLoading,
    loadedFonts
  }
}

// Helper function to create Google Fonts URL
function createGoogleFontUrl(fontFamily: string, variants: string[] = ['400']): string {
  const baseUrl = 'https://fonts.googleapis.com/css2'
  const family = `${fontFamily}:wght@${variants.join(';')}`
  const params = new URLSearchParams({
    family,
    display: 'swap'
  })
  
  return `${baseUrl}?${params.toString()}`
}

// Preload critical fonts
export const preloadFont = (fontFamily: string, variants: string[] = ['400']) => {
  const fontUrl = createGoogleFontUrl(fontFamily, variants)
  
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'style'
  link.href = fontUrl
  
  document.head.appendChild(link)
  
  // Also add the actual stylesheet
  const styleLink = document.createElement('link')
  styleLink.rel = 'stylesheet'
  styleLink.href = fontUrl
  
  document.head.appendChild(styleLink)
}