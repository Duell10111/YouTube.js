import { describe, expect, test } from 'vitest';

import { YTTV, ProtoUtils } from '../dist/src/platform/node.js';
import type { Actions, ApiResponse } from '../dist/src/platform/node.js';

const actions = {} as Actions;

function response(tabs: unknown[]): ApiResponse {
  return {
    success: true,
    status_code: 200,
    data: {
      contents: {
        tvBrowseRenderer: {
          content: {
            tvSecondaryNavRenderer: {
              sections: [ { tvSecondaryNavSectionRenderer: { tabs } } ]
            }
          }
        }
      }
    }
  };
}

/**
 * Tabs taken from a live TV `/browse` response for `FEsubscriptions` on 2026-11-17
 * (tracking params and the feed contents trimmed).
 */
const all_tab = {
  tabRenderer: {
    endpoint: { browseEndpoint: { browseId: 'FEsubscriptions' } },
    title: 'Alle',
    selected: true,
    content: {
      tvSurfaceContentRenderer: {
        content: { sectionListRenderer: { contents: [] } }
      }
    },
    tabIdentifier: 'FEsubscriptions'
  }
};

const channel_tab = {
  tabRenderer: {
    endpoint: {
      browseEndpoint: {
        browseId: 'FEsubscriptions',
        params: 'igMaChhVQ3o2YXhmTzVzQXVESzZiaEdLblZyR0E%3D'
      }
    },
    title: 'Marvel HeadQuarter Deutschland',
    selected: false,
    content: {
      tvSurfaceContentRenderer: {
        continuation: { reloadContinuationData: { continuation: '4qmFsgI9Eg9GRXN1YnNjcmlwdGlvbnMaKmlnTWFDaGhWUTNvMllYaG1UelZ6UVhWRVN6WmlhRWRMYmxaeVIwRSUzRA%3D%3D' } }
      }
    },
    presentationStyle: { style: 'NEW_CONTENT' },
    tabIdentifier: 'FEsubscriptions',
    thumbnail: {
      thumbnails: [
        { url: '//yt3.googleusercontent.com/2ijPujE17llEa_qSCFhCv1fy38LpJOLi8v8W8UDTsgWL4XFzQkN3UgDlcgD_ta3Ft3GUZKXZQw=s48-c-k-c0x00ffffff-no-rj-mo', width: 48, height: 48 },
        { url: '//yt3.googleusercontent.com/2ijPujE17llEa_qSCFhCv1fy38LpJOLi8v8W8UDTsgWL4XFzQkN3UgDlcgD_ta3Ft3GUZKXZQw=s176-c-k-c0x00ffffff-no-rj-mo', width: 176, height: 176 }
      ]
    }
  }
};

const divider_tab = {
  tabRenderer: {
    title: 'A–Z',
    selected: false,
    tabIdentifier: 'FEsubscriptions',
    unselectable: true
  }
};

const seen_channel_tab = {
  tabRenderer: {
    ...channel_tab.tabRenderer,
    endpoint: {
      browseEndpoint: {
        browseId: 'FEsubscriptions',
        params: 'igMaChhVQzZ5elZfeGdLbjhyNzdGa2NtWnlNU2c%3D'
      }
    },
    title: 'PlayStation Access',
    presentationStyle: undefined
  }
};

describe('YTTV SubscriptionsFeed', () => {
  test('lists the subscribed channels from the secondary navigation', () => {
    const feed = new YTTV.SubscriptionsFeed(response([ all_tab, channel_tab, divider_tab, seen_channel_tab ]), actions);

    expect(feed.channels.map((channel) => channel.title)).toEqual([ 'Marvel HeadQuarter Deutschland', 'PlayStation Access' ]);

    const [ channel, seen_channel ] = feed.channels;
    expect(channel.id).toBe('UCz6axfO5sAuDK6bhGKnVrGA');
    expect(channel.has_new_content).toBe(true);
    // Largest first, as everywhere in the parser.
    expect(channel.thumbnails.map((thumbnail) => thumbnail.url)).toEqual([
      'https://yt3.googleusercontent.com/2ijPujE17llEa_qSCFhCv1fy38LpJOLi8v8W8UDTsgWL4XFzQkN3UgDlcgD_ta3Ft3GUZKXZQw=s176-c-k-c0x00ffffff-no-rj-mo',
      'https://yt3.googleusercontent.com/2ijPujE17llEa_qSCFhCv1fy38LpJOLi8v8W8UDTsgWL4XFzQkN3UgDlcgD_ta3Ft3GUZKXZQw=s48-c-k-c0x00ffffff-no-rj-mo'
    ]);
    expect(channel.endpoint.payload).toEqual({
      browseId: 'FEsubscriptions',
      params: 'igMaChhVQ3o2YXhmTzVzQXVESzZiaEdLblZyR0E%3D'
    });

    expect(seen_channel.id).toBe('UC6yzV_xgKn8r77FkcmZyMSg');
    expect(seen_channel.has_new_content).toBe(false);
  });

  test('still reads the feed from the first tab', () => {
    const feed = new YTTV.SubscriptionsFeed(response([ all_tab, channel_tab ]), actions);

    expect(feed.contents).toBeDefined();
    expect(feed.has_continuation).toBe(false);
  });

  test('has no channels when the response has no tabs', () => {
    const feed = new YTTV.SubscriptionsFeed({ success: true, status_code: 200, data: {} }, actions);

    expect(feed.channels).toEqual([]);
    expect(feed.items).toEqual([]);
  });
});

describe('ProtoUtils.decodeSubscriptionsChannelParams', () => {
  test('returns undefined for params of another shape', () => {
    expect(ProtoUtils.decodeSubscriptionsChannelParams('EgZ2aWRlb3PyBgQKAjoA')).toBeUndefined();
    expect(ProtoUtils.decodeSubscriptionsChannelParams('not base64!')).toBeUndefined();
  });
});
