import { Parser, type RawNode } from '../index.js';
import NavigationEndpoint from './NavigationEndpoint.js';
import SectionList from './SectionList.js';
import MusicQueue from './MusicQueue.js';
import RichGrid from './RichGrid.js';
import Message from './Message.js';
import { YTNode } from '../helpers.js';
import TvSurfaceContent from './tv/TvSurfaceContent.js';
import Thumbnail from './misc/Thumbnail.js';

export default class Tab extends YTNode {
  static type = 'Tab';

  public title: string;
  public selected: boolean;
  public endpoint: NavigationEndpoint;
  public content: SectionList | MusicQueue | TvSurfaceContent | RichGrid | Message | null;
  public thumbnails?: Thumbnail[];
  public presentation_style?: string;
  public unselectable: boolean;

  constructor(data: RawNode) {
    super();
    this.title = data.title || 'N/A';
    this.selected = !!data.selected;
    this.endpoint = new NavigationEndpoint(data.endpoint);
    this.content = Parser.parseItem(data.content, [ SectionList, MusicQueue, TvSurfaceContent, RichGrid, Message ]);
    this.unselectable = !!data.unselectable;

    // The TV client puts e.g. a channel avatar on tabs of its secondary navigation.
    if (Reflect.has(data, 'thumbnail'))
      this.thumbnails = Thumbnail.fromResponse(data.thumbnail);

    if (Reflect.has(data, 'presentationStyle'))
      this.presentation_style = data.presentationStyle?.style;
  }
}