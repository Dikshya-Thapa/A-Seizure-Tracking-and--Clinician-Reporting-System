import { useState } from "react";
import { hasDemo, seedDemo, clearDemo } from "../api/demoSeed";

// Doctor and admin data is demo data on this device until the backend exists
export default function DemoNotice({ onChange }) {
  const [loaded, setLoaded] = useState(hasDemo());
  const toggle = () => {
    if (loaded) clearDemo(); else seedDemo();
    setLoaded(!loaded);
    onChange?.();
  };
  return (
    <div className="ui-card flex flex-wrap items-center justify-between gap-3 border-brand-200 bg-brand-50 p-4 text-sm text-brand-700">
      <p className="m-0">{loaded ? "Showing demo data stored on this device. It is not real patient information." : "No data yet. Load demo data to preview this page. It stays on this device only."}</p>
      <button type="button" className="btn-secondary px-3 py-1.5 text-xs" onClick={toggle}>{loaded ? "Remove demo data" : "Load demo data"}</button>
    </div>
  );
}