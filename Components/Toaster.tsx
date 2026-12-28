"use client";

import { ToastProvider } from "@heroui/react";
import { toastQueue } from "@/lib/notify";

/** Shows the messages sent with lib/notify. At the top, clear of the gift box bar. */
export default function Toaster() {
  return <ToastProvider queue={toastQueue} placement="top" width={420} />;
}
