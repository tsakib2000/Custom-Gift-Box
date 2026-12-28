import { ToastQueue } from "@heroui/react";

// HeroUI's own queue animates the whole page for each message, one after another,
// so quick clicks pile up. This one updates at once; globals.css adds the animation.
export const toastQueue = new ToastQueue({ wrapUpdate: (update) => update() });

/** Shows one message at a time, so an old one never outlives the problem it was about. */
function show(variant: "warning" | "danger", title: string) {
  toastQueue.clear();
  toastQueue.add({ title, variant }, { timeout: 6000 });
}

/** Something the visitor needs to do or know. */
export const notifyWarning = (message: string) => show("warning", message);

/** Something that failed. */
export const notifyError = (message: string) => show("danger", message);
