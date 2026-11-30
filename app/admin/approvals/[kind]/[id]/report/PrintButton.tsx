"use client";
import { Download } from "lucide-react";

/** Opens the browser's print dialog, where "Save as PDF" gives the document as a file. */
export function PrintButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.print()} className="btn-primary !min-h-[44px]" data-testid="report-pdf"><Download size={16} aria-hidden="true" />{label}</button>;
}
