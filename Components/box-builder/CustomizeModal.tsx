"use client";

import { Button, Modal, type UseOverlayStateReturn } from "@heroui/react";
import { X } from "lucide-react";

interface CustomizeModalProps {
  state: UseOverlayStateReturn;
  trigger: string;
  children: React.ReactNode;
}

/** Popup with a live preview on the left and the options on the right. */
export function ModalLayout({
  label,
  preview,
  children,
}: {
  label: string;
  preview: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Modal.Dialog
      aria-label={label}
      className="relative flex max-h-[95vh] w-[95vw] max-w-[850px] flex-col overflow-y-auto rounded-[24px] border-none bg-white p-0 shadow-2xl outline-none md:w-full md:flex-row md:rounded-[32px]"
    >
      <Modal.CloseTrigger className="absolute top-4 right-4 z-50 cursor-pointer rounded-full p-2 text-gray-400 outline-none transition-colors hover:bg-gray-100 hover:text-gray-600">
        <X className="h-4 w-4" />
      </Modal.CloseTrigger>
      <div className="relative flex h-[280px] shrink-0 items-center justify-center overflow-hidden md:h-auto md:min-h-[520px] md:w-[45%]">
        {preview}
      </div>
      <div className="flex w-full flex-col gap-5 p-6 md:w-[55%] md:p-8">{children}</div>
    </Modal.Dialog>
  );
}

export default function CustomizeModal({
  state,
  trigger,
  children,
}: CustomizeModalProps) {
  return (
    <Modal state={state}>
      <Button
        variant="secondary"
        className="rounded-xl bg-[#e4deda] px-4 py-2 text-sm font-medium text-[#2c2420] transition-colors hover:bg-[#d5ceca]"
      >
        {trigger}
      </Button>
      <Modal.Backdrop variant="blur">
        <Modal.Container>{children}</Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
