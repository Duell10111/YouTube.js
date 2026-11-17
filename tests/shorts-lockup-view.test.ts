import { describe, expect, test } from 'vitest';

import { YTNodes } from '../dist/src/platform/node.js';

describe('ShortsLockupView', () => {
  /** Shape of a channel home tab's Shorts shelf, web client, 2026-11-17 (trimmed). */
  const lockup = {
    entityId: 'shorts-shelf-item-abc',
    onTap: { innertubeCommand: { reelWatchEndpoint: { videoId: 'abc' } } },
    thumbnailViewModel: {
      thumbnailViewModel: {
        image: { sources: [ { url: 'https://i.ytimg.com/vi/abc/frame0.jpg', width: 405, height: 720 } ] }
      }
    },
    overlayMetadata: { primaryText: { content: 'A short' } }
  };

  test('falls back to the thumbnail view model image', () => {
    const node = new YTNodes.ShortsLockupView(lockup);

    expect(node.thumbnail.map((thumbnail) => thumbnail.url)).toEqual([ 'https://i.ytimg.com/vi/abc/frame0.jpg' ]);
  });

  test('prefers a plain thumbnail when there is one', () => {
    const node = new YTNodes.ShortsLockupView({
      ...lockup,
      thumbnail: { thumbnails: [ { url: 'https://i.ytimg.com/vi/abc/plain.jpg', width: 405, height: 720 } ] }
    });

    expect(node.thumbnail[0].url).toBe('https://i.ytimg.com/vi/abc/plain.jpg');
  });
});
