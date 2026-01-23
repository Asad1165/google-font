'use client'

import React, { useState, useEffect } from 'react'
import FontPicker from '../components/FontPicker'
import FontUploader from '../components/FontUploader'
import { useUnifiedFontLoader, FontDefinition } from '../hooks/useUnifiedFontLoader'

const SAMPLE_TEXT = `The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet and is perfect for testing fonts. 

Typography is the art and technique of arranging type to make written language legible, readable, and appealing when displayed. Custom fonts uploaded to S3 are loaded dynamically using the FontFace API.

1234567890 !@#$%^&*()_+-=[]{}|;:'",./<>?`

export default function Home() {
    const [selectedFont, setSelectedFont] = useState('Inter')
    const [fontSize, setFontSize] = useState(18)
    const [showUploader, setShowUploader] = useState(false)
    const [showCustomOnly, setShowCustomOnly] = useState(false)
    const [fontLoaded, setFontLoaded] = useState(false)

    const { loadFont, preloadFont } = useUnifiedFontLoader()

    // Preload Inter font on mount to prevent FOUC
    useEffect(() => {
        const preloadDefaultFont = async () => {
            try {
                await preloadFont({
                    family: 'Inter',
                    category: 'sans-serif',
                    source: 'google',
                    variants: ['400', '500', '600']
                })
                setFontLoaded(true)
            } catch (error) {
                console.error('Failed to preload default font:', error)
                setFontLoaded(true) // Show content anyway
            }
        }

        preloadDefaultFont()
    }, [preloadFont])

    const handleFontSelect = async (fontFamily: string) => {
        setSelectedFont(fontFamily)
    }

    const handleFontUploaded = (font: FontDefinition) => {
        console.log('Font uploaded:', font)
        // Optionally auto-select the uploaded font
        setSelectedFont(font.family)
    }

    return (
        <div className="demo-container">
            <div className="demo-section">
                <h1 className="demo-title">Figma-Style Font System</h1>
                <p style={{ color: '#666', marginBottom: '24px' }}>
                    Complete font management with Google Fonts + Custom S3 uploads
                </p>

                <div className="demo-controls">
                    <div className="control-group">
                        <label className="control-label">Font Family</label>
                        <FontPicker
                            selectedFont={selectedFont}
                            onFontSelect={handleFontSelect}
                            placeholder="Choose a font..."
                            showUploadedOnly={showCustomOnly}
                        />
                        <label style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                            <input
                                type="checkbox"
                                checked={showCustomOnly}
                                onChange={(e) => setShowCustomOnly(e.target.checked)}
                            />
                            Show custom fonts only
                        </label>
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
                        <label className="control-label">Upload Fonts</label>
                        <button
                            className={`upload-toggle ${showUploader ? 'active' : ''}`}
                            onClick={() => setShowUploader(!showUploader)}
                        >
                            {showUploader ? '✓ Uploader Open' : '📁 Open Uploader'}
                        </button>
                    </div>
                </div>

                {showUploader && (
                    <div className="upload-section">
                        <FontUploader
                            onFontUploaded={handleFontUploaded}
                        />
                    </div>
                )}

                <div
                    className={`demo-text ${fontLoaded ? 'font-loaded' : 'font-loading'}`}
                    style={{
                        fontFamily: selectedFont,
                        fontSize: `${fontSize}px`
                    }}
                >
                    {SAMPLE_TEXT}
                </div>
            </div>

            <div className="demo-section">
                <h2 className="demo-title">System Architecture</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>

                    <div>
                        <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#007acc' }}>Backend (Fastify)</h3>
                        <ul style={{ lineHeight: 1.6, color: '#666', fontSize: '14px' }}>
                            <li>✅ Font upload to AWS S3</li>
                            <li>✅ PostgreSQL metadata storage</li>
                            <li>✅ Multi-tenant support</li>
                            <li>✅ Signed URL generation</li>
                            <li>✅ CORS configuration</li>
                            <li>✅ File validation & processing</li>
                        </ul>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#007acc' }}>Frontend (Next.js)</h3>
                        <ul style={{ lineHeight: 1.6, color: '#666', fontSize: '14px' }}>
                            <li>✅ Unified font loader (Google + S3)</li>
                            <li>✅ FontFace API integration</li>
                            <li>✅ Virtualized font picker</li>
                            <li>✅ Drag & drop upload</li>
                            <li>✅ FOUC prevention</li>
                            <li>✅ Font caching & optimization</li>
                        </ul>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '18px', marginBottom: '12px', color: '#007acc' }}>Features</h3>
                        <ul style={{ lineHeight: 1.6, color: '#666', fontSize: '14px' }}>
                            <li>✅ Real-time font preview</li>
                            <li>✅ Search & keyboard navigation</li>
                            <li>✅ Custom + Google fonts</li>
                            <li>✅ Production-ready scaling</li>
                            <li>✅ TypeScript support</li>
                            <li>✅ Responsive design</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="demo-section">
                <h2 className="demo-title">API Endpoints</h2>
                <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', fontSize: '14px', fontFamily: 'monospace' }}>
                    <div style={{ marginBottom: '8px' }}><strong>POST</strong> /api/fonts/upload - Upload custom font</div>
                    <div style={{ marginBottom: '8px' }}><strong>GET</strong> /api/fonts - List all fonts (Google + Custom)</div>
                    <div style={{ marginBottom: '8px' }}><strong>GET</strong> /api/fonts/:id/signed-url - Get signed S3 URL</div>
                    <div><strong>DELETE</strong> /api/fonts/:id - Delete custom font</div>
                </div>
            </div>

            <div className="demo-section">
                <h2 className="demo-title">Setup Instructions</h2>
                <div style={{ lineHeight: 1.8, color: '#666' }}>
                    <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>Backend Setup:</h3>
                    <pre style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', fontSize: '12px', marginBottom: '16px', overflow: 'auto' }}>
                        {`cd backend
npm install
cp .env.example .env
# Configure AWS S3 credentials in .env
npx prisma migrate dev
npm run dev`}
                    </pre>

                    <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>Frontend Setup:</h3>
                    <pre style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', fontSize: '12px', marginBottom: '16px', overflow: 'auto' }}>
                        {`# In project root
pnpm install
# Set NEXT_PUBLIC_API_URL=http://localhost:3001 in .env.local
pnpm dev`}
                    </pre>

                    <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>S3 CORS Configuration:</h3>
                    <pre style={{ background: '#f8f9fa', padding: '12px', borderRadius: '6px', fontSize: '12px', overflow: 'auto' }}>
                        {`[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]`}
                    </pre>
                </div>
            </div>
        </div>
    )
}