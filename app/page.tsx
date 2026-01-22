'use client'

import React, { useState } from 'react'
import FontPicker from '../components/FontPicker'

const SAMPLE_TEXT = `The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet and is perfect for testing fonts. 

Typography is the art and technique of arranging type to make written language legible, readable, and appealing when displayed. The arrangement of type involves selecting typefaces, point sizes, line lengths, line-spacing, and letter-spacing, and adjusting the space between pairs of letters.

1234567890 !@#$%^&*()_+-=[]{}|;:'",./<>?`

export default function Home() {
    const [selectedFont, setSelectedFont] = useState('Inter')
    const [fontSize, setFontSize] = useState(18)
    const [fontWeight, setFontWeight] = useState('400')

    return (
        <div className="demo-container">
            <div className="demo-section">
                <h1 className="demo-title">Figma-Style Font Picker Demo</h1>

                <div className="demo-controls">
                    <div className="control-group">
                        <label className="control-label">Font Family</label>
                        <FontPicker
                            selectedFont={selectedFont}
                            onFontSelect={setSelectedFont}
                            placeholder="Choose a font..."
                        />
                    </div>

                    <div className="control-group">
                        <label className="control-label">Font Size</label>
                        <input
                            type="range"
                            min="12"
                            max="48"
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                        <span style={{ fontSize: '12px', color: '#666' }}>{fontSize}px</span>
                    </div>

                    <div className="control-group">
                        <label className="control-label">Font Weight</label>
                        <select
                            value={fontWeight}
                            onChange={(e) => setFontWeight(e.target.value)}
                            style={{
                                padding: '8px 12px',
                                border: '1px solid #e0e0e0',
                                borderRadius: '6px',
                                fontSize: '14px'
                            }}
                        >
                            <option value="300">Light (300)</option>
                            <option value="400">Regular (400)</option>
                            <option value="500">Medium (500)</option>
                            <option value="600">Semi Bold (600)</option>
                            <option value="700">Bold (700)</option>
                        </select>
                    </div>
                </div>

                <div
                    className="demo-text"
                    style={{
                        fontFamily: selectedFont,
                        fontSize: `${fontSize}px`,
                        fontWeight: fontWeight
                    }}
                >
                    {SAMPLE_TEXT}
                </div>
            </div>

            <div className="demo-section">
                <h2 className="demo-title">Features</h2>
                <ul style={{ lineHeight: 1.8, color: '#666' }}>
                    <li>✅ Fetches 1000+ Google Fonts (with fallback for demo)</li>
                    <li>✅ Virtualized list for optimal performance</li>
                    <li>✅ Real-time search with debouncing</li>
                    <li>✅ Dynamic font loading only when selected</li>
                    <li>✅ Font preview in dropdown (styled with actual font)</li>
                    <li>✅ Keyboard navigation (Arrow keys, Enter, Escape)</li>
                    <li>✅ Font caching to prevent reloading</li>
                    <li>✅ Next.js App Router compatible</li>
                    <li>✅ TypeScript support</li>
                    <li>✅ Responsive design</li>
                </ul>
            </div>

            <div className="demo-section">
                <h2 className="demo-title">Usage</h2>
                <pre style={{
                    background: '#f8f9fa',
                    padding: '16px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    overflow: 'auto'
                }}>
                    {`import FontPicker from './components/FontPicker'

function MyComponent() {
  const [selectedFont, setSelectedFont] = useState('Inter')

  return (
    <FontPicker
      selectedFont={selectedFont}
      onFontSelect={setSelectedFont}
      placeholder="Choose a font..."
    />
  )
}`}
                </pre>
            </div>


        </div>
    )
}