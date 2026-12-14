// The site's "programs": one entry per page. Drives the desktop icons, the
// start menu and the taskbar, so all three stay in sync.
export interface NavProgram {
  label: string;
  /** file-ish name shown under desktop icons / in window titles */
  file: string;
  to: string;
  icon: string;
  /** colour of the desktop icon glyph */
  tint: string;
}

export const PROGRAMS: NavProgram[] = [
  { label: "Projects", file: "Projects", to: "/projects", icon: "i-pixelarticons-folder", tint: "#ffd84a" },
  { label: "Research", file: "Research.doc", to: "/research", icon: "i-pixelarticons-notes", tint: "#ffffff" },
  { label: "Skills", file: "Skills.exe", to: "/skills", icon: "i-pixelarticons-sliders", tint: "#7fd7ff" },
  { label: "Career", file: "Career.log", to: "/career", icon: "i-pixelarticons-briefcase", tint: "#e8b27a" },
  { label: "Contact", file: "Contact", to: "/contact", icon: "i-pixelarticons-mail", tint: "#ffffff" },
];
