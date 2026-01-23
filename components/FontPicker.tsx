'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import { FixedSizeList as List } from 'react-window'
import { useFontAPI } from '../hooks/useFontAPI'
import { useUnifiedFontLoader, FontDefinition } from '../hooks/useUnifiedFontLoader'

interface FontPickerProps {
  selectedFont?: string
  onFontSelect: (fontFamily: string) => void
  placeholder?: string
  tenantId?: string
  showUploadedOnly?: boolean
}

const FontPicker: React.FC<FontPickerProps> = ({
  selectedFont = 'Inter',
  onFontSelect,
  placeholder = 'Select a font...',
  tenantId,
  showUploadedOnly = false
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(-1)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<List>(null)

  // API and font loading hooks
  const { fonts, loading: fontsLoading } = useFontAPI(tenantId)
  const { loadFont, isLoading: fontLoading, loadedFonts } = useUnifiedFontLoader()

  // Simple debounce with setTimeout
  const [debouncedSearch, setDebouncedSearch] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  // Filter fonts based on search and preferences
  const filteredFonts = useMemo(() => {
    let availableFonts = fonts

    // Filter by uploaded only if requested
    if (showUploadedOnly) {
      availableFonts = fonts.filter(font => font.source === 'custom')
    }

    // Filter by search term
    if (debouncedSearch) {
      availableFonts = availableFonts.filter(font =>
        font.family.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        font.displayName?.toLowerCase().includes(debouncedSearch.toLowerCase())
      )
    }

    // Sort: custom fonts first, then by family name
    return availableFonts.sort((a, b) => {
      if (a.source === 'custom' && b.source !== 'custom') return -1
      if (a.source !== 'custom' && b.source === 'custom') return 1
      return a.family.localeCompare(b.family)
    })
  }, [fonts, debouncedSearch, showUploadedOnly])

  // Handle font selection
  const handleFontSelect = async (font: FontDefinition) => {
    try {
      await loadFont(font)
      onFontSelect(font.family)
      setIsOpen(false)
      setSearchTerm('')
      setSelectedIndex(-1)
    } catch (error) {
      console.error('Failed to load font:', error)
    }
  }

  // Click outside to close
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

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault()
          setSelectedIndex(prev => Math.min(prev + 1, filteredFonts.length - 1))
          break
        case 'ArrowUp':
          event.preventDefault()
          setSelectedIndex(prev => Math.max(prev - 1, 0))
          break
        case 'Enter':
          event.preventDefault()
          if (selectedIndex >= 0 && filteredFonts[selectedIndex]) {
            handleFontSelect(filteredFonts[selectedIndex])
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

  // Focus search when opened
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen])

  // Scroll to selected item
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      listRef.current.scrollToItem(selectedIndex, 'smart')
    }
  }, [selectedIndex])

  return (
    <div className="font-picker-container" ref={containerRef}>
      <div
        className="font-picker-input"
        onClick={() => setIsOpen(!isOpen)}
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
            {fontsLoading ? (
              <div className="loading-item">Loading fonts...</div>
            ) : filteredFonts.length === 0 ? (
              <div className="loading-item">
                {showUploadedOnly ? 'No custom fonts found' : 'No fonts found'}
              </div>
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
                  loadedFonts,
                  fontLoading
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
    fonts: FontDefinition[]
    selectedFont: string
    selectedIndex: number
    onFontSelect: (font: FontDefinition) => void
    loadedFonts: Set<string>
    fontLoading: boolean
  }
}

const FontItem: React.FC<FontItemProps> = ({ index, style, data }) => {
  const { fonts, selectedFont, selectedIndex, onFontSelect, loadedFonts, fontLoading } = data
  const font = fonts[index]
  const isSelected = selectedFont === font.family
  const isHighlighted = selectedIndex === index
  const isLoaded = loadedFonts.has(`${font.family}:400`)

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'custom': return '📁'
      case 'google': return '🌐'
      case 'system': return '💻'
      default: return '📝'
    }
  }

  return (
    <div
      style={style}
      className={`font-item ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
      onClick={() => onFontSelect(font)}
    >
      <div className="font-item-content">
        <span className="font-source-icon">
          {getSourceIcon(font.source)}
        </span>
        <span
          className="font-name"
          style={{
            fontFamily: isLoaded ? font.family : 'inherit',
            opacity: isLoaded ? 1 : 0.7
          }}
        >
          {font.displayName || font.family}
        </span>
        {font.source === 'custom' && (
          <span className="font-badge">Custom</span>
        )}
      </div>
      {fontLoading && isHighlighted && (
        <span className="loading-indicator">Loading...</span>
      )}
    </div>
  )
}

export default FontPicker