// Copyright © 2025 Halit Altun
// Licensed under the Business Source License 1.1 (see LICENSE for details)

import { Config } from '../utils/Config';
import type { TechnicalDomain } from '../utils/Types';

/**
 * Applies technical formatting (LaTeX, code fences, science notation) to raw transcript text via the configured chat model.
 */
export class TranscriptFormatter {
  constructor(private readonly config: Config) {}

  async formatTechnicalContent(
    text: string,
    domain: TechnicalDomain | string
  ): Promise<string> {
    if (!this.config.get('formatTechnicalContent') || !text.trim()) {
      return text;
    }

    const apiKey = this.config.get('openaiApiKey');
    if (!apiKey?.trim()) {
      throw new Error('OpenAI API key not configured');
    }

    const systemPrompt = this.buildTechnicalSystemPrompt(domain as TechnicalDomain);
    const userMessage = `Format the following transcript for Obsidian Markdown. Return ONLY the formatted text, no preamble.\n\n${text}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.get('gptModel'),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(`Technical format API error: ${response.status} - ${JSON.stringify(err)}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || text;
  }

  private buildTechnicalSystemPrompt(domain: TechnicalDomain): string {
    const inline = this.config.get('enableInlineLaTeX');
    const display = this.config.get('enableDisplayLaTeX');
    const code = this.config.get('enableCodeBlocks');

    let focus =
      'Auto-detect whether the content is primarily math, code, or scientific notation and format accordingly.';
    if (domain === 'math') {
      focus = 'Focus on mathematical notation using LaTeX.';
    } else if (domain === 'code') {
      focus = 'Focus on programming content: use fenced code blocks with correct language tags.';
    } else if (domain === 'science') {
      focus = 'Focus on science notation: units, subscripts/superscripts, chemical formulas where appropriate.';
    }

    const parts = [
      'You are a technical formatting assistant for Obsidian.',
      focus,
      'Preserve the speaker meaning; improve structure and notation only.',
      'Use valid Obsidian-flavored Markdown.',
    ];
    if (inline) {
      parts.push('Use inline LaTeX with $...$ where it clarifies math.');
    }
    if (display) {
      parts.push('Use display math with $$...$$ on their own lines for important equations.');
    }
    if (code) {
      parts.push('Wrap code in fenced blocks with a language identifier when the language is clear.');
    }
    parts.push('Do not add commentary before or after the formatted transcript.');

    return parts.join('\n');
  }
}
