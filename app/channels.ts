export type Channel = {
  title: string;
  /** Path under /public (e.g. "/videos/intro.mp4") or a full URL. Empty shows "NO SIGNAL". */
  video?: string;
};

// Channel 1 is the intro video; every other channel is a project.
// Add a project by adding one entry here.
export const channels: Channel[] = [
  { title: "Hi, I'm Sushant" },
  { title: "Project two" },
  { title: "Project three" },
];
