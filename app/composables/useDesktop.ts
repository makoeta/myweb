// Window manager for the retro desktop. Every route except "/" is an "app"
// that opens in its own floating window; several can be open at once. The URL
// always names the focused window, so links, reloads and the back button keep
// working: navigating to a path opens (or raises) its window, and focusing a
// window pushes its path.
import type { Component } from "vue";
import ProjectsApp from "~/components/apps/ProjectsApp.vue";
import ProjectFolderApp from "~/components/apps/ProjectFolderApp.vue";
import ProjectDetailApp from "~/components/apps/ProjectDetailApp.vue";
import ResearchApp from "~/components/apps/ResearchApp.vue";
import SkillsApp from "~/components/apps/SkillsApp.vue";
import CareerApp from "~/components/apps/CareerApp.vue";
import ContactApp from "~/components/apps/ContactApp.vue";
import ImpressumApp from "~/components/apps/ImpressumApp.vue";

export interface DesktopWindow {
  path: string;
  z: number;
  minimized: boolean;
  /** cascade slot, fixes where the window first appears */
  slot: number;
}

export interface AppInfo {
  component: Component;
  props: Record<string, unknown>;
  /** window width on wide screens, px */
  width: number;
  label: string;
  icon: string;
}

export function resolveApp(path: string): AppInfo | null {
  if (path === "/projects") {
    return { component: ProjectsApp, props: {}, width: 900, label: "C:\\Projects", icon: "i-pixelarticons-folder" };
  }
  const folder = path.match(/^\/projects\/(student|personal)$/);
  if (folder) {
    return {
      component: ProjectFolderApp,
      props: { kind: folder[1] },
      width: 880,
      label: folder[1] === "student" ? "Student projects" : "Personal projects",
      icon: "i-pixelarticons-folder",
    };
  }
  if (path.startsWith("/projects/")) {
    return {
      component: ProjectDetailApp,
      props: { path },
      width: 820,
      label: path.split("/").pop() ?? "project",
      icon: "i-pixelarticons-script",
    };
  }
  const simple: Record<string, Omit<AppInfo, "props">> = {
    "/research": { component: ResearchApp, width: 720, label: "Research", icon: "i-pixelarticons-notes" },
    "/skills": { component: SkillsApp, width: 640, label: "Skills", icon: "i-pixelarticons-sliders" },
    "/career": { component: CareerApp, width: 760, label: "Career", icon: "i-pixelarticons-briefcase" },
    "/contact": { component: ContactApp, width: 440, label: "Contact", icon: "i-pixelarticons-mail" },
    "/impressum": { component: ImpressumApp, width: 620, label: "Impressum", icon: "i-pixelarticons-info-box" },
  };
  const app = simple[path];
  return app ? { ...app, props: {} } : null;
}

export function useDesktop() {
  const router = useRouter();
  const route = useRoute();
  const windows = useState<DesktopWindow[]>("desktop-windows", () => []);
  // shared with RetroWindow, so desktop widgets and app windows stack together
  const topZ = useState("retro-window-z", () => 10);
  const nextSlot = useState("desktop-slot", () => 0);

  const find = (path: string) => windows.value.find((w) => w.path === path);

  function raise(w: DesktopWindow) {
    topZ.value += 1;
    w.z = topZ.value;
    w.minimized = false;
  }

  /** open or raise the window for `path` (called on every route change) */
  function show(path: string) {
    if (!resolveApp(path)) return;
    const w = find(path);
    if (w) raise(w);
    else {
      topZ.value += 1;
      windows.value.push({ path, z: topZ.value, minimized: false, slot: nextSlot.value++ });
    }
  }

  /** topmost visible window other than `except`, or "/" for the bare desktop */
  function nextPath(except: string) {
    const rest = windows.value
      .filter((w) => w.path !== except && !w.minimized)
      .sort((a, b) => b.z - a.z);
    return rest[0]?.path ?? "/";
  }

  function focus(path: string) {
    const w = find(path);
    if (w) raise(w);
    if (route.path !== path) router.push(path);
  }

  function close(path: string) {
    const wasFocused = route.path === path;
    const target = nextPath(path);
    windows.value = windows.value.filter((w) => w.path !== path);
    if (wasFocused) router.push(target);
  }

  function minimize(path: string) {
    const w = find(path);
    if (!w) return;
    w.minimized = true;
    if (route.path === path) router.push(nextPath(path));
  }

  /** taskbar button: minimize the focused window, otherwise bring it up */
  function toggle(path: string) {
    const w = find(path);
    if (w && route.path === path && !w.minimized) minimize(path);
    else focus(path);
  }

  return { windows, show, focus, close, minimize, toggle };
}
