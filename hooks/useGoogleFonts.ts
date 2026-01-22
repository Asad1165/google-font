'use client'

import { useState, useEffect } from 'react'
import { GoogleFont } from '../components/FontPicker'

const GOOGLE_FONTS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_FONTS_API_KEY || 'demo'
const GOOGLE_FONTS_API_URL = `https://www.googleapis.com/webfonts/v1/webfonts?key=${GOOGLE_FONTS_API_KEY}&sort=popularity`

// Fallback popular fonts list for demo purposes
const FALLBACK_FONTS: GoogleFont[] = [
  { family: 'Inter', variants: ['400', '500', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Roboto', variants: ['300', '400', '500', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Open Sans', variants: ['300', '400', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Lato', variants: ['300', '400', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Montserrat', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Source Sans Pro', variants: ['300', '400', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Raleway', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Ubuntu', variants: ['300', '400', '500', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Nunito', variants: ['300', '400', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Poppins', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'sans-serif' },
  { family: 'Playfair Display', variants: ['400', '500', '600', '700'], subsets: ['latin'], category: 'serif' },
  { family: 'Merriweather', variants: ['300', '400', '700'], subsets: ['latin'], category: 'serif' },
  { family: 'Lora', variants: ['400', '500', '600', '700'], subsets: ['latin'], category: 'serif' },
  { family: 'PT Serif', variants: ['400', '700'], subsets: ['latin'], category: 'serif' },
  { family: 'Crimson Text', variants: ['400', '600', '700'], subsets: ['latin'], category: 'serif' },
  { family: 'Fira Code', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'monospace' },
  { family: 'Source Code Pro', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'monospace' },
  { family: 'JetBrains Mono', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'monospace' },
  { family: 'Inconsolata', variants: ['300', '400', '500', '600', '700'], subsets: ['latin'], category: 'monospace' },
  { family: 'Space Mono', variants: ['400', '700'], subsets: ['latin'], category: 'monospace' }
]

interface UseGoogleFontsReturn {
  fonts: GoogleFont[] | null
  loading: boolean
  error: string | null
}

export const useGoogleFonts = (): UseGoogleFontsReturn => {
  const [fonts, setFonts] = useState<GoogleFont[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchFonts = async () => {
      try {
        setLoading(true)
        setError(null)

        // If no API key is provided, use fallback fonts
        if (GOOGLE_FONTS_API_KEY === 'demo') {
          console.warn('Using fallback fonts. Set NEXT_PUBLIC_GOOGLE_FONTS_API_KEY for full Google Fonts access.')
          setFonts(FALLBACK_FONTS)
          setLoading(false)
          return
        }

        const response = await fetch(GOOGLE_FONTS_API_URL)
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()
        
        if (data.items && Array.isArray(data.items)) {
          const formattedFonts: GoogleFont[] = data.items.map((font: any) => ({
            family: font.family,
            variants: font.variants || ['400'],
            subsets: font.subsets || ['latin'],
            category: font.category || 'sans-serif'
          }))
          
          setFonts(formattedFonts)
        } else {
          throw new Error('Invalid response format')
        }
      } catch (err) {
        console.error('Error fetching Google Fonts:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch fonts')
        // Fallback to demo fonts on error
        setFonts(FALLBACK_FONTS)
      } finally {
        setLoading(false)
      }
    }

    fetchFonts()
  }, [])

  return { fonts, loading, error }
}