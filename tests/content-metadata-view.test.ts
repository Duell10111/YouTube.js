import { describe, expect, test } from 'vitest';

import { YTNodes } from '../dist/src/platform/node.js';

function youtubeIcon(icon: string) {
  return { sources: [ { customImageSource: { youtubeIconSource: { clientResource: { icon } } } } ] };
}

describe('ContentMetadataView', () => {
  /**
   * Compact channel page header, web client (en), 2026-12-09 (trimmed). The two
   * counts are one text; only icons separate them.
   */
  const view = {
    metadataRows: [
      {
        metadataParts: [
          { text: { content: '@TerraXHistory' }, enableTruncation: true },
          {
            text: {
              content: '1.44M907',
              attachmentRuns: [
                {
                  startIndex: 5,
                  length: 0,
                  element: { type: { imageType: { image: youtubeIcon('YTICON_OUTLINE_VIDEO_S24') } } }
                }
              ]
            },
            accessibilityLabel: '1.44 million subscribers, 907 videos',
            leadingIcon: { height: 12, width: 12, ytIcon: youtubeIcon('YTICON_OUTLINE_PERSON2_S24') }
          }
        ],
        maxLines: 2
      }
    ]
  };

  test('keeps the leading icon and accessibility label of a part', () => {
    const node = new YTNodes.ContentMetadataView(view);
    const [ handle, counts ] = node.metadata_rows[0].metadata_parts ?? [];

    expect(counts.leading_icon_name).toBe('YTICON_OUTLINE_PERSON2_S24');
    expect(counts.accessibility_label).toBe('1.44 million subscribers, 907 videos');
    expect(handle.leading_icon_name).toBeUndefined();
    expect(handle.accessibility_label).toBeUndefined();
  });

  test('keeps the position of an inline icon on its run', () => {
    const node = new YTNodes.ContentMetadataView(view);
    const counts = node.metadata_rows[0].metadata_parts?.[1];

    expect(counts?.text?.toString()).toBe('1.44M907');
    expect(counts?.text?.runs?.[0]).toMatchObject({ attachment: { startIndex: 5, length: 0 } });
  });

  test('reads truncation per part', () => {
    const node = new YTNodes.ContentMetadataView(view);
    const [ handle, counts ] = node.metadata_rows[0].metadata_parts ?? [];

    expect(handle.enable_truncation).toBe(true);
    expect(counts.enable_truncation).toBeUndefined();
  });
});
