'use client'

import React, { useState, useRef } from 'react'
import { useFontAPI } from '../hooks/useFontAPI'
import { useUnifiedFontLoader, FontDefinition } from '../hooks/useUnifiedFontLoader'

interface FontUploaderProps {
    tenantId?: string
    onFontUploaded?: (font: FontDefinition) => void
    className?: string
}

const FontUploader: React.FC<FontUploaderProps> = ({
    tenantId,
    onFontUploaded,
    className = ''
}) => {
    const [uploading, setUploading] = useState(false)
    const [dragActive, setDragActive] = useState(false)
    const [uploadError, setUploadError] = useState<string | null>(null)
    const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const { uploadFont } = useFontAPI(tenantId)
    const { loadFont } = useUnifiedFontLoader()

    const supportedTypes = [
        'font/woff2',
        'font/woff',
        'font/ttf',
        'font/otf',
        'application/font-woff2',
        'application/font-woff',
        'application/x-font-ttf',
        'application/x-font-otf'
    ]

    const validateFile = (file: File): string | null => {
        if (!supportedTypes.includes(file.type)) {
            return 'Unsupported file type. Please upload .woff2, .woff, .ttf, or .otf files.'
        }

        if (file.size > 10 * 1024 * 1024) { // 10MB
            return 'File too large. Maximum size is 10MB.'
        }

        return null
    }

    const extractFontFamily = (fileName: string): string => {
        return fileName
            .replace(/\.(woff2|woff|ttf|otf)$/i, '')
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase())
    }

    const handleFileUpload = async (file: File) => {
        const validationError = validateFile(file)
        if (validationError) {
            setUploadError(validationError)
            return
        }

        setUploading(true)
        setUploadError(null)
        setUploadSuccess(null)

        try {
            const family = extractFontFamily(file.name)

            const uploadedFont = await uploadFont(file, {
                family,
                displayName: family,
                category: 'sans-serif',
                variants: ['400'],
                tenantId
            })

            // Immediately load the font for preview
            await loadFont(uploadedFont)

            setUploadSuccess(`Font "${uploadedFont.family}" uploaded successfully!`)
            onFontUploaded?.(uploadedFont)

            // Clear success message after 3 seconds
            setTimeout(() => setUploadSuccess(null), 3000)

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Upload failed'
            setUploadError(errorMessage)
        } finally {
            setUploading(false)
        }
    }

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0])
        }
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0])
        }
    }

    const openFileDialog = () => {
        fileInputRef.current?.click()
    }

    return (
        <div className={`font-uploader ${className}`}>
            <div
                className={`upload-area ${dragActive ? 'drag-active' : ''} ${uploading ? 'uploading' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={openFileDialog}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".woff2,.woff,.ttf,.otf"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                />

                <div className="upload-content">
                    {uploading ? (
                        <>
                            <div className="upload-spinner" />
                            <p>Uploading font...</p>
                        </>
                    ) : (
                        <>
                            <div className="upload-icon">📁</div>
                            <p className="upload-text">
                                Drop font files here or <span className="upload-link">click to browse</span>
                            </p>
                            <p className="upload-hint">
                                Supports .woff2, .woff, .ttf, .otf (max 10MB)
                            </p>
                        </>
                    )}
                </div>
            </div>

            {uploadError && (
                <div className="upload-message error">
                    ❌ {uploadError}
                </div>
            )}

            {uploadSuccess && (
                <div className="upload-message success">
                    ✅ {uploadSuccess}
                </div>
            )}

            <style jsx>{`
        .font-uploader {
          width: 100%;
        }

        .upload-area {
          border: 2px dashed #e0e0e0;
          border-radius: 12px;
          padding: 40px 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #fafafa;
        }

        .upload-area:hover {
          border-color: #007acc;
          background: #f0f8ff;
        }

        .upload-area.drag-active {
          border-color: #007acc;
          background: #e6f3ff;
          transform: scale(1.02);
        }

        .upload-area.uploading {
          cursor: not-allowed;
          opacity: 0.7;
        }

        .upload-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .upload-icon {
          font-size: 48px;
          opacity: 0.6;
        }

        .upload-text {
          font-size: 16px;
          color: #333;
          margin: 0;
        }

        .upload-link {
          color: #007acc;
          text-decoration: underline;
        }

        .upload-hint {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .upload-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid #f3f3f3;
          border-top: 3px solid #007acc;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .upload-message {
          margin-top: 16px;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
        }

        .upload-message.success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .upload-message.error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

        @media (max-width: 768px) {
          .upload-area {
            padding: 30px 15px;
          }
          
          .upload-icon {
            font-size: 36px;
          }
          
          .upload-text {
            font-size: 14px;
          }
        }
      `}</style>
        </div>
    )
}

export default FontUploader