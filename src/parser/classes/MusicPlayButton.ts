import NavigationEndpoint from './NavigationEndpoint.js';
import { YTNode } from '../helpers.js';
import type { RawNode } from '../index.js';
import AccessibilityData, { type AccessibilitySupportedDatas } from './misc/AccessibilityData.js';

export default class MusicPlayButton extends YTNode {
  static type = 'MusicPlayButton';

  /**
   * Missing when YouTube Music only sends `onTapCommandEntityKey` (seen for
   * signed-in users on curated playlists). The command then lives in an entity
   * store this node cannot reach, so there is nothing callable to expose.
   */
  public endpoint?: NavigationEndpoint;
  public on_tap_command_entity_key?: string;
  public play_icon_type: string;
  public pause_icon_type: string;
  public icon_color: string;
  public accessibility_play_data?: AccessibilitySupportedDatas;
  public accessibility_pause_data?: AccessibilitySupportedDatas;

  constructor(data: RawNode) {
    super();
    if ('playNavigationEndpoint' in data) {
      this.endpoint = new NavigationEndpoint(data.playNavigationEndpoint);
    }

    if ('onTapCommandEntityKey' in data) {
      this.on_tap_command_entity_key = data.onTapCommandEntityKey;
    }

    this.play_icon_type = data.playIcon.iconType;
    this.pause_icon_type = data.pauseIcon.iconType;

    if ('accessibilityPlayData' in data
      && 'accessibilityData' in data.accessibilityPlayData) {
      this.accessibility_play_data = {
        accessibility_data: new AccessibilityData(data.accessibilityPlayData.accessibilityData)
      };
    }

    if ('accessibilityPauseData' in data
      && 'accessibilityData' in data.accessibilityPauseData) {
      this.accessibility_pause_data = {
        accessibility_data: new AccessibilityData(data.accessibilityPauseData.accessibilityData)
      };
    }

    this.icon_color = data.iconColor;
  }
  
  get play_label(): string | undefined {
    return this.accessibility_play_data?.accessibility_data?.label;
  }
  
  get pause_label(): string | undefined {
    return this.accessibility_pause_data?.accessibility_data?.label;
  }
}