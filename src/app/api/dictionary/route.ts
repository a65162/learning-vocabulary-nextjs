import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { word } = await request.json();

  if (!word) {
    return NextResponse.json({ error: 'Word is required' }, { status: 400 });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'API Key not configured' }, { status: 500 });
  }

  const prompt = `
    You are a professional English dictionary. Provide details for the word: "${word}".
    Return the response in the following JSON format:
    {
      "word": "${word}",
      "phonetic": "IPA phonetic transcription",
      "meanings": [
        { "partOfSpeech": "noun/verb/etc", "definition": "clear and concise definition" }
      ],
      "collocations": ["common collocation 1", "common collocation 2"],
      "examples": ["example sentence 1", "example sentence 2"]
    }
    Ensure the response is valid JSON and only contains the JSON object.
  `;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that provides dictionary definitions in JSON format.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' }
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    const dictionaryData = JSON.parse(content);

    return NextResponse.json(dictionaryData);
  } catch (error) {
    console.error('OpenRouter API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch word details' }, { status: 500 });
  }
}
