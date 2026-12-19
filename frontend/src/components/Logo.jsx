import { Link } from "react-router-dom";
import { APP_SHORT } from "../config/app";

export default function Logo({ to = "/" }) {
  return (
    <Link to={to} className="flex items-center gap-2 text-ink no-underline" aria-label={APP_SHORT}>
      <img src="/logo.png" alt="" className="h-9 w-9 shrink-0 object-contain" />
      <span className="text-sm font-semibold leading-tight">{APP_SHORT}</span>
    </Link>
  );
}