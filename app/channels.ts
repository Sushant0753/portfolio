export type Channel = {
  title: string;
  /** Path under /public (e.g. "/videos/intro.mp4") or a full URL. Empty shows "NO SIGNAL". */
  video?: string;
  /** Absolute URL, or a site path like "/resume". Empty hides the QR code. */
  link?: string;
  linkLabel: string;
};

// Channel 1 is the intro video; every other channel is a project.
// Add a project by adding one entry here.
export const channels: Channel[] = [
  { title: "Hi, I'm Sushant", link: "/resume", linkLabel: "Scan for my resume" },
  { title: "Project two", linkLabel: "Scan for GitHub / live link" },
  { title: "Project three", linkLabel: "Scan for GitHub / live link" },
];
