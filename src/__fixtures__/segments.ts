import type { Segment } from '../core/types'
import { type SegmentOptions, segmentStyledText } from '../text/segment'

/** Segments plain, unstyled text, the way most tests want to write their input. */
export function segmentText(text: string, options?: SegmentOptions): Segment[] {
  return segmentStyledText([{ value: text }], options)
}
