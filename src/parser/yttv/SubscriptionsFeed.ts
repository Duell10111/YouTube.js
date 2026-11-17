import { GridContinuation, Parser, SectionListContinuation } from '../index.js';

import type { IBrowseResponse } from '../types/index.js';
import type { Actions, ApiResponse } from '../../core/index.js';
import type { ObservedArray, YTNode } from '../helpers.js';
import { observe } from '../helpers.js';
import { InnertubeError } from '../../utils/Utils.js';
import Tab from '../classes/Tab.js';
import TvSurfaceContent from '../classes/tv/TvSurfaceContent.js';
import Grid from '../classes/Grid.js';
import SectionList from '../classes/SectionList.js';
import type NavigationEndpoint from '../classes/NavigationEndpoint.js';
import Thumbnail from '../classes/misc/Thumbnail.js';
import { decodeSubscriptionsChannelParams } from '../../utils/ProtoUtils.js';

export interface SubscribedChannel {
  /** The `UC…` channel id, when it could be read from the tab's params. */
  id?: string;
  title: string;
  thumbnails: Thumbnail[];
  /** Opens this channel's uploads inside the subscriptions page. */
  endpoint: NavigationEndpoint;
  /** Whether YouTube flags the channel as having uploads the user has not seen yet. */
  has_new_content: boolean;
}

export default class SubscriptionsFeed {
  readonly #page: IBrowseResponse;
  readonly #actions: Actions;
  readonly #continuation: string | undefined;

  public contents?: ObservedArray<YTNode>;
  public channels: SubscribedChannel[] = [];

  constructor(response: ApiResponse, actions: Actions) {
    this.#actions = actions;
    this.#page = Parser.parseResponse<IBrowseResponse>(response.data);

    const tabs = this.#page.contents_memo?.getType(Tab) ?? [];

    // The first tab ("All") holds the feed. Every further tab is one subscribed channel,
    // apart from unselectable dividers such as "A–Z".
    this.channels = tabs.slice(1)
      .filter((tab) => !tab.unselectable)
      .map((tab) => SubscriptionsFeed.#parseChannel(tab));

    const surfaceContent = tabs[0]?.content?.as(TvSurfaceContent)?.content;
    if (surfaceContent?.is(Grid, SectionList)) {
      this.contents = surfaceContent.contents;
      this.#continuation = surfaceContent.continuation ?? undefined;
    }

    if (this.#page.continuation_contents) {
      if (this.#page.continuation_contents?.is(GridContinuation, SectionListContinuation)) {
        const data = this.#page.continuation_contents?.as(GridContinuation, SectionListContinuation);
        if (!data.contents) {
          throw new InnertubeError('No contents found in the response');
        }
        this.contents = data.contents;
        this.#continuation = data.continuation ?? undefined;
      }
    }
  }

  static #parseChannel(tab: Tab): SubscribedChannel {
    const params = tab.endpoint.payload?.params;
    return {
      id: typeof params === 'string' ? decodeSubscriptionsChannelParams(params) : undefined,
      title: tab.title,
      // Avatar URLs come without a scheme.
      thumbnails: (tab.thumbnails ?? []).map((thumbnail) => new Thumbnail({
        ...thumbnail,
        url: thumbnail.url?.startsWith('//') ? `https:${thumbnail.url}` : thumbnail.url
      })),
      endpoint: tab.endpoint,
      has_new_content: tab.presentation_style === 'NEW_CONTENT'
    };
  }

  /**
   * Retrieves subscription items continuation.
   */
  async getContinuation(): Promise<SubscriptionsFeed> {
    if (!this.#continuation)
      throw new InnertubeError('Continuation not found.');

    const response = await this.#actions.execute('/browse', {
      client: 'TV',
      continuation: this.#continuation
    });

    return new SubscriptionsFeed(response, this.#actions);
  }

  get page(): IBrowseResponse {
    return this.#page;
  }

  get items(): ObservedArray<YTNode> {
    return this.contents || observe([]);
  }

  get has_continuation(): boolean {
    return !!this.#continuation;
  }
}