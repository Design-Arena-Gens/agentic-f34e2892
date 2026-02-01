'use client'

import { useState } from 'react'

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const [generatedImage, setGeneratedImage] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
      setError('')
      setGeneratedImage('')
    }
  }

  const handleGenerate = async () => {
    if (!selectedImage) return

    setLoading(true)
    setError('')
    setGeneratedImage('')

    try {
      const formData = new FormData()
      formData.append('image', selectedImage)

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image')
      }

      setGeneratedImage(data.imageUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!generatedImage) return

    try {
      const response = await fetch(generatedImage)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'football-celebration.png'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError('Failed to download image')
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h1>⚽ Football Celebration Generator</h1>
        <p>Create ultra-realistic celebration photos with Ronaldo</p>
      </div>

      <div className="upload-section">
        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Upload Your Photo</h2>
        <div className="upload-area" onClick={() => document.getElementById('file-input')?.click()}>
          <input
            id="file-input"
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
          />
          <label htmlFor="file-input" className="upload-label">
            <span className="upload-icon">📸</span>
            <span style={{ fontSize: '1.1rem' }}>
              {selectedImage ? selectedImage.name : 'Click to upload your photo'}
            </span>
            <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>
              PNG, JPG up to 10MB
            </span>
          </label>
        </div>

        {previewUrl && (
          <div style={{ marginTop: '1.5rem' }}>
            <img src={previewUrl} alt="Preview" className="preview-image" />
          </div>
        )}

        <button
          className="generate-btn"
          onClick={handleGenerate}
          disabled={!selectedImage || loading}
        >
          {loading ? 'Generating...' : '🎨 Generate Celebration Photo'}
        </button>

        {error && (
          <div className="error">
            ⚠️ {error}
          </div>
        )}
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p style={{ fontSize: '1.1rem' }}>Creating your celebration photo...</p>
          <p style={{ fontSize: '0.9rem', opacity: 0.8, marginTop: '0.5rem' }}>
            This may take 30-60 seconds
          </p>
        </div>
      )}

      {generatedImage && (
        <div className="result-section">
          <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Your Celebration Photo</h2>
          <img src={generatedImage} alt="Generated" className="result-image" />
          <button className="download-btn" onClick={handleDownload}>
            ⬇️ Download Image
          </button>
        </div>
      )}
    </div>
  )
}
