// The site's "programs": one entry per page. Drives the desktop icons, the
// start menu and the taskbar, so all three stay in sync.
export interface NavProgram {
  label: string;
  /** file-ish name shown under desktop icons / in window titles */
  file: string;
  to: string;
  /** AppIcon name, see public/icons */
  icon: string;
}

export const PROGRAMS: NavProgram[] = [
  { label: "Projects", file: "Projects", to: "/projects", icon: "folder" },
  { label: "Research", file: "Research.doc", to: "/research", icon: "research" },
  { label: "Skills", file: "Skills.exe", to: "/skills", icon: "skills" },
  { label: "Career", file: "Career.log", to: "/career", icon: "career" },
  { label: "Contact", file: "Contact", to: "/contact", icon: "contact" },
];
