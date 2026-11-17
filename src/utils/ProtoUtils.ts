import { BinaryReader, WireType } from '@bufbuild/protobuf/wire';
import { base64ToU8, u8ToBase64 } from './Utils.js';
import { NextParams, PeformCommentActionParams, VisitorData } from '../../protos/generated/misc/params.js';

export type CommentActionParamsArgs = {
  comment_id?: string,
  video_id?: string,
  text?: string,
  target_language?: string
}

export function encodeVisitorData(id: string, timestamp: number): string {
  const writer = VisitorData.encode({ id, timestamp });
  return encodeURIComponent(u8ToBase64(writer.finish()).replace(/\+/g, '-').replace(/\//g, '_'));
}

export function decodeVisitorData(visitor_data: string): VisitorData {
  return VisitorData.decode(base64ToU8(decodeURIComponent(visitor_data).replace(/-/g, '+').replace(/_/g, '/')));
}

export function encodeCommentActionParams(type: number, args: CommentActionParamsArgs = {}): string {
  const data: PeformCommentActionParams = {
    type,
    commentId: args.comment_id || ' ',
    videoId: args.video_id || ' ',
    channelId: ' ',
    unkNum: 2
  };

  if (args.hasOwnProperty('text')) {
    if (typeof args.target_language !== 'string')
      throw new Error('target_language must be a string');

    if (args.comment_id)
      delete data.unkNum;

    data.translateCommentParams = {
      params: {
        comment: {
          text: args.text as string
        }
      },
      commentId: args.comment_id || ' ',
      targetLanguage: args.target_language
    };
  }

  const writer = PeformCommentActionParams.encode(data);
  return encodeURIComponent(u8ToBase64(writer.finish()));
}

export function encodeNextParams(video_ids: string[], playlist_title?: string): string {
  const writer = NextParams.encode({ videoId: video_ids, playlistTitle: playlist_title });
  return encodeURIComponent(u8ToBase64(writer.finish()).replace(/\+/g, '-').replace(/\//g, '_'));
}

/**
 * Reads the channel id from the `params` of a channel tab on the TV subscriptions page
 * (`FEsubscriptions`). Shape: `{ 49: { 1: channel_id } }`.
 *
 * Decoded by hand rather than through a generated message, so that adding it does not
 * require regenerating the existing protos.
 * @param params - The tab's (URL-encoded) browse endpoint params.
 */
export function decodeSubscriptionsChannelParams(params: string): string | undefined {
  try {
    const outer = new BinaryReader(base64ToU8(decodeURIComponent(params)));
    while (outer.pos < outer.len) {
      const [ field, wire_type ] = outer.tag();
      if (field !== 49 || wire_type !== WireType.LengthDelimited) {
        outer.skip(wire_type);
        continue;
      }
      const inner = new BinaryReader(outer.bytes());
      while (inner.pos < inner.len) {
        const [ inner_field, inner_wire_type ] = inner.tag();
        if (inner_field === 1 && inner_wire_type === WireType.LengthDelimited)
          return inner.string();
        inner.skip(inner_wire_type);
      }
    }
  } catch {
    // Unknown or malformed params; the caller falls back to the endpoint.
  }
  return undefined;
}
