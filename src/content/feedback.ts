export type FeedbackType = "bug" | "feature" | "improvement";

// reported: received, not started · in-progress: being worked on · released: live on the site
export type FeedbackStatus = "reported" | "in-progress" | "released";

export interface FeedbackItem {
  type: FeedbackType;
  title: string;
  /** What the person asked for, in their words. */
  feedback: string;
  source: string;
  status: FeedbackStatus;
  /** What we did, or are doing, about it. */
  resolution?: string;
  /** Release that contains the fix, matching a version in the changelog. */
  version?: string;
  /** YYYY-MM-DD */
  reportedOn: string;
  /** YYYY-MM-DD */
  resolvedOn?: string;
}

// Newest first. Add new entries at the top.
export const FEEDBACK_ITEMS: FeedbackItem[] = [];
