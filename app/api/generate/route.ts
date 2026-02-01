import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

let openai: OpenAI | null = null

function getOpenAI() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    })
  }
  return openai
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.' },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const image = formData.get('image') as File

    if (!image) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      )
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64Image = buffer.toString('base64')

    const prompt = `Ultra-realistic football celebration photo in a crowded stadium at night. Two players celebrating: the front player is sprinting forward with arms spread wide, mouth fully open shouting in celebration. The second player is on his back/shoulders, hands gripping the front player's shoulders, also shouting in celebration. Both wearing pristine white Real Madrid home kits with black stripes, visible club badge and sponsor logos, the upper player wearing a captain's armband. White shorts, white socks, modern football boots. Background shows a packed stadium with blurred fans and stadium lights creating bokeh effect. Harsh stadium floodlights from above creating strong highlights on faces and jerseys, natural shadows, visible sweat drops and skin texture. Shot with telephoto sports camera lens (200mm+), tight vertical crop focusing on the celebrating players, sharp focus on subjects with motion blur in background, realistic photographic noise and grain. Professional sports photography quality, Canon/Nikon camera aesthetic, high ISO stadium lighting, 4K resolution, photorealistic rendering.`

    // Use DALL-E 3 for high-quality image generation
    const response = await getOpenAI().images.generate({
      model: 'dall-e-3',
      prompt: prompt,
      n: 1,
      size: '1024x1792', // Vertical/portrait format for celebration photo
      quality: 'hd',
      style: 'natural',
    })

    const imageUrl = response.data?.[0]?.url

    if (!imageUrl) {
      throw new Error('No image URL returned from API')
    }

    return NextResponse.json({ imageUrl })
  } catch (error) {
    console.error('Error generating image:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate image' },
      { status: 500 }
    )
  }
}
