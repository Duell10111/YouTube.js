import { describe, expect, test } from 'vitest';

import { YT } from '../dist/src/platform/node.js';
import type { Actions, ApiResponse } from '../dist/src/platform/node.js';

const actions = {} as Actions;

const full_description = 'A team of experts who aim to educate and entertain.\n\nSponsorship Inquiries: partners@example.com\n';
const seo_description = 'A team of experts who aim to educate and entertain. Sponso...';

/** Metadata of a web channel `/browse` response, 2026-12-09 (trimmed). */
function response(description?: string): ApiResponse {
  return {
    success: true,
    status_code: 200,
    data: {
      metadata: {
        channelMetadataRenderer: {
          title: 'Creator',
          description,
          externalId: 'UC123',
          channelUrl: 'https://www.youtube.com/channel/UC123'
        }
      },
      microformat: {
        microformatDataRenderer: {
          title: 'Creator',
          description: seo_description,
          urlCanonical: 'https://www.youtube.com/channel/UC123'
        }
      }
    }
  };
}

describe('Channel', () => {
  test('keeps the full description instead of the cut microformat text', () => {
    const channel = new YT.Channel(actions, response(full_description));

    expect(channel.metadata.description).toBe(full_description);
    expect(channel.metadata.url_canonical).toBe('https://www.youtube.com/channel/UC123');
  });

  test('falls back to the microformat description', () => {
    const channel = new YT.Channel(actions, response(''));

    expect(channel.metadata.description).toBe(seo_description);
  });
});
