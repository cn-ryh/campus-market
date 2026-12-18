"use client";

import { Modal } from "antd";
import type { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Dialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  className,
}: DialogProps) {
  return (
    <Modal
      open={open}
      title={
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm font-normal text-slate-500">
              {description}
            </p>
          ) : null}
        </div>
      }
      onCancel={onClose}
      footer={footer}
      centered
      width={576}
      className={className}
      destroyOnHidden
    >
      <div className="max-h-[70vh] overflow-y-auto py-1">{children}</div>
    </Modal>
  );
}
