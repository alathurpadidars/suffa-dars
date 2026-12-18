import type { MediaType } from '@suffa/contracts/media';
import { AudioLines, Lock, Play } from 'lucide-react';
import type { ReactNode } from 'react';
import { FlowWaves } from '@/components/brand/flow-waves';

/**
 * The lesson player's frame. Playback itself needs a signed Cloudflare Stream URL from
 * the API (docs/05), so until then the frame shows a message and, optionally, an action
 * such as "Sign in to watch". TODO(media): play `url` with hls.js, audio mode and speed.
 */
export function MediaPlayer(props: {
  mediaType: MediaType;
  locked?: boolean;
  message: ReactNode;
  action?: ReactNode;
}) {
  const Icon = props.locked ? Lock : props.mediaType === 'audio' ? AudioLines : Play;
  return (
    <div className="surface-sig surface-dark relative isolate flex aspect-video w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[24px] px-6 text-center shadow-[0_24px_48px_-30px_var(--suffa-navy-shadow)]">
      <FlowWaves className="opacity-60" />
      <span
        aria-hidden="true"
        className="flex size-16 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur"
      >
        <Icon className="size-7" />
      </span>
      <p className="max-w-md text-[15px] text-on-dark">{props.message}</p>
      {props.action}
    </div>
  );
}
