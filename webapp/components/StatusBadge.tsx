import React from "react";
import {
  RiCheckboxCircleFill,
  RiLoader4Line,
  RiCloseCircleFill,
  RiTimeLine,
} from "react-icons/ri";
import { JobStatus, StepStatus } from "@/types";

interface StatusBadgeProps {
  status: JobStatus | StepStatus;
  size?: "xs" | "sm" | "md";
}

const CONFIG = {
  SUCCESS:  { label: "Hoàn thành", icon: RiCheckboxCircleFill,  bg: "#f0fdf4", border: "#bbf7d0", text: "#15803d", icon_c: "#16a34a", spin: false },
  RUNNING:  { label: "Đang chạy",  icon: RiLoader4Line,         bg: "#eff6ff", border: "#bfdbfe", text: "#1d4ed8", icon_c: "#2563eb", spin: true  },
  FAILED:   { label: "Thất bại",   icon: RiCloseCircleFill,     bg: "#fef2f2", border: "#fecaca", text: "#b91c1c", icon_c: "#dc2626", spin: false },
  PENDING:  { label: "Chờ xử lý", icon: RiTimeLine,            bg: "#fafafa", border: "#e4e4e7", text: "#52525b", icon_c: "#a1a1aa", spin: false },
  CANCELLED:{ label: "Hủy bỏ",    icon: RiCloseCircleFill,     bg: "#fafafa", border: "#e4e4e7", text: "#52525b", icon_c: "#a1a1aa", spin: false },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = "md" }) => {
  const c = CONFIG[status as keyof typeof CONFIG] ?? CONFIG.PENDING;
  const Icon = c.icon;
  const isXs = size === "xs";
  const isSm = size === "sm";

  const fontSize = isXs ? "10px" : isSm ? "11px" : "12px";
  const padding = isXs ? "1px 6px" : isSm ? "2px 8px" : "3px 10px";
  const iconSize = isXs ? 10 : isSm ? 11 : 13;

  return (
    <span
      className="inline-flex items-center gap-1 font-medium rounded-full border whitespace-nowrap"
      style={{
        background: c.bg,
        borderColor: c.border,
        color: c.text,
        fontSize,
        padding,
        lineHeight: 1.4,
      }}
    >
      <Icon
        style={{ width: iconSize, height: iconSize, color: c.icon_c, flexShrink: 0 }}
        className={c.spin ? "animate-spin" : ""}
      />
      {c.label}
    </span>
  );
};
