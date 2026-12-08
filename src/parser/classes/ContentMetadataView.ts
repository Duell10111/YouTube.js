import type { ObservedArray } from '../helpers.js';
import { YTNode } from '../helpers.js';
import type { RawNode } from '../index.js';
import { Text } from '../misc.js';
import { Parser } from '../index.js';
import AvatarStackView from './AvatarStackView.js';
import BadgeView from './BadgeView.js';

export type MetadataRow = {
  metadata_parts?: {
    text: Text | null;
    avatar_stack: AvatarStackView | null;
    enable_truncation?: boolean;
    /**
     * Icon drawn before the text, e.g. `YTICON_OUTLINE_PERSON2_S24` in front of
     * a channel's subscriber count. Some layouts use it instead of a unit.
     */
    leading_icon_name?: string;
    /** Spoken form of the part, e.g. "1.44 million subscribers, 907 videos". */
    accessibility_label?: string;
  }[];
  badges: ObservedArray<BadgeView>
};

/** Reads the icon name of an image whose first source is a YouTube icon. */
function getIconName(image?: RawNode): string | undefined {
  const source = image?.sources?.[0];
  return source?.customImageSource?.youtubeIconSource?.clientResource?.icon ??
    source?.clientResource?.imageName;
}

export default class ContentMetadataView extends YTNode {
  static type = 'ContentMetadataView';

  public metadata_rows: MetadataRow[];
  public delimiter: string;

  constructor(data: RawNode) {
    super();

    this.metadata_rows = data.metadataRows?.map((row: RawNode) => ({
      metadata_parts: row.metadataParts?.map((part: RawNode) => ({
        text: part.text ? Text.fromAttributed(part.text) : null,
        avatar_stack: Parser.parseItem(part.avatarStack, AvatarStackView),
        enable_truncation: part.enableTruncation,
        leading_icon_name: getIconName(part.leadingIcon?.ytIcon),
        accessibility_label: part.accessibilityLabel
      })),
      badges: Parser.parseArray(row.badges, BadgeView)
    })) || [];

    this.delimiter = data.delimiter;
  }
}
