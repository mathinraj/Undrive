export type ChangeKind = "new" | "improved" | "fixed";

export interface Release {
  version: string;
  date: string;
  summary: string;
  changes: { kind: ChangeKind; title: string; desc: string }[];
}

// Newest first. The first entry is treated as the current version.
export const CHANGELOG: Release[] = [
  {
    version: "0.4.0",
    date: "2026-12-06",
    summary: "A new home for Undrive, plus places to see what changed and tell us what to change next.",
    changes: [
      {
        kind: "new",
        title: "A brand new homepage",
        desc: "Bigger words, fewer boxes, and a torch you can point at the files Google Drive doesn't show.",
      },
      {
        kind: "new",
        title: "What's new",
        desc: "This page. Every release, written for humans.",
      },
      {
        kind: "new",
        title: "Feedback tracker",
        desc: "Send a bug report or a feature idea straight from the site, and follow what happens to it.",
      },
      {
        kind: "new",
        title: "A proper goodbye",
        desc: "Signing out now confirms your files are still hidden, and asks (optionally) how we could do better.",
      },
    ],
  },
  {
    version: "0.3.1",
    date: "2026-05-22",
    summary: "A fresh coat of blue.",
    changes: [
      {
        kind: "improved",
        title: "New colour scheme",
        desc: "The logo and the vault now share one deep blue palette.",
      },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-05-02",
    summary: "Real folders, a trash can that forgives, and a logo to call our own.",
    changes: [
      {
        kind: "new",
        title: "Folders you can organise",
        desc: "Nest folders, then move, copy and rename files and folders inside your vault.",
      },
      {
        kind: "new",
        title: "Trash with a 7-day undo",
        desc: "Deleted files wait in the trash for 7 days. Restore them with one click, or empty it early.",
      },
      {
        kind: "new",
        title: "Bulk actions",
        desc: "Select several files at once to move, restore or delete them together.",
      },
      {
        kind: "improved",
        title: "Better previews",
        desc: "A reworked preview window for images and PDFs.",
      },
      {
        kind: "new",
        title: "The Undrive logo",
        desc: "A folder with its eye shut, now in the browser tab and across the app.",
      },
      {
        kind: "fixed",
        title: "Unexpected reloads",
        desc: "The vault no longer reloads itself when you switch back to the tab.",
      },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-04-30",
    summary: "A lock for the vault and a quicker way to add files.",
    changes: [
      {
        kind: "new",
        title: "PIN lock with auto-lock",
        desc: "Set a PIN and the vault locks itself on this device after a period of inactivity.",
      },
      {
        kind: "improved",
        title: "New upload menu",
        desc: "A floating button for uploading files and creating folders from anywhere in the vault.",
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-04-30",
    summary: "The first hidden vault inside your own Google Drive.",
    changes: [
      {
        kind: "new",
        title: "Hidden storage in your Drive",
        desc: "Files live in Google Drive's appDataFolder, invisible in Drive's web UI, search, mobile apps and desktop sync.",
      },
      {
        kind: "new",
        title: "Sign in with Google, one narrow permission",
        desc: "Undrive only asks for drive.appdata, so it can't see your regular Drive files.",
      },
      {
        kind: "new",
        title: "Upload, browse and preview",
        desc: "Drag and drop with progress, grid and list views, search, and image and PDF previews.",
      },
      {
        kind: "new",
        title: "Export everything as a ZIP",
        desc: "Download your whole vault in one file from Settings.",
      },
      {
        kind: "new",
        title: "Storage at a glance, in your theme",
        desc: "See your Google Drive quota, and switch between light, dark and system themes.",
      },
    ],
  },
];

export const CURRENT_VERSION = CHANGELOG[0].version;
