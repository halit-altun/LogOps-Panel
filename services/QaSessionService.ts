// Copyright © 2025 Halit Altun
// Licensed under the Business Source License 1.1 (see LICENSE for details)

import { Config } from '../utils/Config';
import { VaultRAGService } from './VaultRAGService';
import { WhisperService } from './WhisperService';
import { QASession, QAPair, Speaker } from '../utils/QaTypes';

/**
 * Orchestrates transcription (and light structuring) for Q&A recording mode.
 * Produces a single session with one primary Q/A pair from the full transcript; extend for diarization later.
 */
export class QASessionService {
  constructor(
    private readonly config: Config,
    private readonly vaultRAGService: VaultRAGService,
    private readonly whisperService: WhisperService
  ) {}

  async processQASession(
    audioBlob: Blob,
    speakers: Speaker[] | undefined,
    contextQuery: string
  ): Promise<QASession> {
    const audioChunk = {
      blob: audioBlob,
      timestamp: Date.now(),
      duration: 0,
    };

    const transcription = await this.whisperService.transcribe(audioChunk);
    const fullText = transcription.text?.trim() || '';

    let contextBlock = '';
    if (this.config.get('includeRAGContext') && contextQuery?.trim()) {
      try {
        const chunks = await this.vaultRAGService.retrieveContext(contextQuery);
        if (chunks?.length) {
          contextBlock = chunks.join('\n\n');
        }
      } catch {
        // RAG is best-effort for Q&A mode
      }
    }

    const participants: Speaker[] =
      speakers && speakers.length > 0
        ? speakers
        : [
            { label: this.config.get('defaultLecturerLabel') },
            { label: this.config.get('defaultStudentLabel') },
          ];

    const summarySource = fullText || contextQuery || 'Q&A session';
    const pair: QAPair = {
      summary: summarySource.slice(0, 120),
      question: {
        text: contextQuery || 'Recorded Q&A session',
      },
      answer: {
        text: contextBlock
          ? `${fullText}\n\n---\n**Vault context (RAG)**\n\n${contextBlock}`
          : fullText || '(empty transcription)',
      },
    };

    const title =
      fullText.length > 0
        ? fullText.split(/\s+/).slice(0, 8).join(' ').slice(0, 80)
        : 'Q&A Session';

    const session: QASession = {
      title,
      date: Date.now(),
      participants,
      pairs: [pair],
      metadata: {
        totalFollowUps: 0,
      },
    };

    return session;
  }
}
