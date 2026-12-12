import { CircleAlert, CircleCheck, Clock } from "lucide-react";

const ICONS = { success: CircleCheck, error: CircleAlert, info: Clock };

export default function Message({ type = "info", children }) {
  const Icon = ICONS[type];
  return (
    <p
      className={`message ${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <Icon size={16} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}