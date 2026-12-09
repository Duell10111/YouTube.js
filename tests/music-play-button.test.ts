import { describe, expect, test } from 'vitest';

import { YTNodes } from '../dist/src/platform/node.js';

describe('MusicPlayButton', () => {
  /** Shared fields of the play button, YouTube Music web client, 2026-12-09 (trimmed). */
  const base = {
    playIcon: { iconType: 'PLAY_ARROW' },
    pauseIcon: { iconType: 'PAUSE' },
    iconColor: 4278387459,
    accessibilityPlayData: { accessibilityData: { label: 'Play \'80s Pop' } }
  };

  test('exposes the play endpoint when there is one', () => {
    const node = new YTNodes.MusicPlayButton({
      ...base,
      playNavigationEndpoint: { watchEndpoint: { videoId: 'abc', playlistId: 'RDCLAK5uy_x' } }
    });

    expect(node.endpoint?.metadata.api_url).toBe('/player');
    expect(node.endpoint?.payload).toMatchObject({ videoId: 'abc', playlistId: 'RDCLAK5uy_x' });
    expect(node.on_tap_command_entity_key).toBeUndefined();
  });

  test('leaves the endpoint undefined when only an entity key is sent', () => {
    // Signed-in shape for a curated playlist: no playNavigationEndpoint at all.
    // An empty NavigationEndpoint would throw "Expected an api_url" when called.
    const node = new YTNodes.MusicPlayButton({ ...base, onTapCommandEntityKey: 'ElBtdXNpY19wbGF5' });

    expect(node.endpoint).toBeUndefined();
    expect(node.on_tap_command_entity_key).toBe('ElBtdXNpY19wbGF5');
    expect(node.play_label).toBe('Play \'80s Pop');
  });
});
