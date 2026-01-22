'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { FixedSizeList as List } from 'react-window'
import { useGoogleFonts } from '../hooks/useGoogleFonts'
import { useFontLoader } from '../hooks/useFontLoader'
import { useDebounce } from '../hooks/useDebounce'

export interface GoogleFont {
  family: string
  variants: string[]
  subsets: string[]
  category: string
}

interface FontPickerProps {
  selectedFont?: string
  onFontSelect: (fontFamily: string) => void
  placeholder?: string
  className?: string
}

const FontPicker: React.FC<FontPickerProps> = ({
  selectedFont = 'Inter',
  onFontSelect,
  placeholder = 'Select a font...',
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<List>(null)

  const debouncedSearchTerm = useDebounce(searchTerm, 300)
  const { fonts, loading, error } = useGoogleFonts()
  const { loadFont, isLoading: isFontLoading } = useFontLoader()

  // Filter fonts based on search term
  const filteredFonts = useMemo(() => {
    if (!fonts) return []
    if (!debouncedSearchTerm) return fonts

    return fonts.filter(font =>
      font.family.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    )
  }, [fonts, debouncedSearchTerm])

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchTerm('')
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen])

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setSelectedIndex(prev =>
            prev < filteredFonts.length - 1 ? prev + 1 : prev
          )
          break
        case 'ArrowUp':
          event.preventDefault()
          setSelectedIndex(prev => prev > 0 ? prev - 1 : prev)
          break
        case 'Enter':
          event.preventDefault()
          if (selectedIndex >= 0 && filteredFonts[selectedIndex]) {
            handleFontSelect(filteredFonts[selectedIndex].family)
          }
          break
        case 'Escape':
          setIsOpen(false)
          setSearchTerm('')
          setSelectedIndex(-1)
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, selectedIndex, filteredFonts])

  // Scroll to selected item
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      listRef.current.scrollToItem(selectedIndex, 'smart')
    }
  }, [selectedIndex])

  const handleFontSelect = async (fontFamily: string) => {
    try {
      await loadFont(fontFamily)
      onFontSelect(fontFamily)
      setIsOpen(false)
      setSearchTerm('')
      setSelectedIndex(-1)
    } catch (error) {
      console.error('Failed to load font:', error)
    }
  }

  const toggleDropdown = () => {
    setIsOpen(!isOpen)
    if (!isOpen) {
      setSearchTerm('')
      setSelectedIndex(-1)
    }
  }

  if (error) {
    return (
      <div className={`font-picker-container ${className}`}>
        <div className="font-picker-input" style={{ color: '#e74c3c' }}>
          Error loading fonts
        </div>
      </div>
    )
  }

  return (
    <div className={`font-picker-container ${className}`} ref={containerRef}>
      <div
        className="font-picker-input"
        onClick={toggleDropdown}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && toggleDropdown()}
      >
        <span style={{ fontFamily: selectedFont }}>
          {selectedFont || placeholder}
        </span>
        <div className={`chevron ${isOpen ? 'open' : ''}`} />
      </div>

      {isOpen && (
        <div className="font-picker-dropdown">
          <input
            ref={searchInputRef}
            type="text"
            className="font-picker-search"
            placeholder="Search fonts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="font-list-container">
            {loading ? (
              <div className="loading-item">Loading fonts...</div>
            ) : filteredFonts.length === 0 ? (
              <div className="loading-item">No fonts found</div>
            ) : (
              <List
                ref={listRef}
                height={300}
                itemCount={filteredFonts.length}
                itemSize={50}
                itemData={{
                  fonts: filteredFonts,
                  selectedFont,
                  selectedIndex,
                  onFontSelect: handleFontSelect,
                  isFontLoading
                }}
              >
                {FontItem}
              </List>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

interface FontItemProps {
  index: number
  style: React.CSSProperties
  data: {
    fonts: GoogleFont[]
    selectedFont: string
    selectedIndex: number
    onFontSelect: (fontFamily: string) => void
    isFontLoading: boolean
  }
}

const FontItem: React.FC<FontItemProps> = ({ index, style, data }) => {
  const { fonts, selectedFont, selectedIndex, onFontSelect, isFontLoading } = data
  const font = fonts[index]
  const isSelected = selectedFont === font.family
  const isHighlighted = selectedIndex === index

  return (
    <div
      style={style}
      className={`font-item ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
      onClick={() => onFontSelect(font.family)}
    >
      <span
        className="font-name"
        style={{ fontFamily: font.family }}
      >
        {font.family}
      </span>
      {isFontLoading && isHighlighted && (
        <span style={{ marginLeft: 'auto', fontSize: '12px', opacity: 0.7 }}>
          Loading...
        </span>
      )}
    </div>
  )
}

export default FontPicker