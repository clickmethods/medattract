import { glp1Profile } from "./glp1";
import { ivProfile } from "./iv";
import { medspaProfile } from "./medspa";
import type { InboxThread, VerticalId, VerticalProfile } from "./types";

export type * from "./types";

/** Business types with their own sample data so far (priority order).
 * Cosmetic derm/plastics, TRT/hormone, cash-pay PT/chiro and DPC are not built yet
 * and fall back to the IV therapy sample data. */
export const verticalProfiles: VerticalProfile[] = [medspaProfile, glp1Profile, ivProfile];

export const defaultVertical = ivProfile;

export function getVertical(businessType: string | undefined): VerticalProfile {
  return verticalProfiles.find((profile) => profile.businessType === businessType) ?? defaultVertical;
}

export function getVerticalById(id: string | undefined): VerticalProfile {
  return verticalProfiles.find((profile) => profile.id === (id as VerticalId)) ?? defaultVertical;
}

export function findInboxThread(threadId: string): InboxThread | undefined {
  for (const profile of verticalProfiles) {
    const thread = profile.inbox.threads.find((item) => item.id === threadId);
    if (thread) return thread;
  }
  return undefined;
}
