import Anthropic from '@anthropic-ai/sdk';

// Initialize with environment variable or fallback to empty (will fail if used without key)
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || 'dummy-key',
});

interface ImprovePromptOptions {
  prompt: string;
  temperature?: number;
  tone?: string;
  model?: string;
}

export async function improvePrompt(options: ImprovePromptOptions) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set. Please add it to your environment secrets.");
  }

  const { prompt, temperature = 0.7, tone = "professional", model = "claude-3-5-sonnet-20240620" } = options;

  const systemPrompt = `You are an expert AI prompt engineer. Your goal is to rewrite the given prompt to be more effective, clear, and precise. 
  Maintain a ${tone} tone. 
  Output ONLY the improved prompt, without explanation.`;

  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: 1024,
      temperature,
      system: systemPrompt,
      messages: [
        { role: 'user', content: prompt }
      ],
    });

    const content = response.content[0];
    if (content.type === 'text') {
        // Calculate cost (very rough estimate for demo)
        // Input tokens: response.usage.input_tokens
        // Output tokens: response.usage.output_tokens
        const inputCost = (response.usage.input_tokens / 1000000) * 3; // $3 per 1M input
        const outputCost = (response.usage.output_tokens / 1000000) * 15; // $15 per 1M output
        const totalCost = inputCost + outputCost;

        return {
            text: content.text,
            tokens: response.usage.input_tokens + response.usage.output_tokens,
            cost: totalCost
        };
    }
    
    throw new Error("Unexpected response type from Anthropic");

  } catch (error) {
    console.error("AI Service Error:", error);
    throw new Error("Failed to improve prompt: " + (error instanceof Error ? error.message : String(error)));
  }
}
