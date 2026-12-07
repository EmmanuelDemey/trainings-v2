// One attachment of a post, as the reader sees it.
import { assertNever, type Attachment } from './attachments.ts';

/**
 * TODO 2: a `switch` on `attachment.kind`, ending on `assertNever` —
 *   <img src alt width height />
 *   <video src poster controls />   (`autoPlay` and `muted` when it autoplays)
 *   <audio src controls />
 */
export function AttachmentView({ attachment }: { attachment: Attachment }) {
  switch (attachment.kind) {
    case 'image':
      return <img src={attachment.url} alt={attachment.altText} width={attachment.width} height={attachment.height} />;
    case 'gif':
      return <img src={attachment.url} alt={attachment.altText} width={attachment.width} height={attachment.height} />;

    case 'video':
      return (
        <video
          src={attachment.url}
          poster={attachment.thumbnailUrl}
          autoPlay={attachment.autoplay}
          muted={attachment.autoplay}
          controls
        />
      );
    case 'audio':
      return <audio src={attachment.url} controls />;
    default:
      return assertNever(attachment);
  }
}
