"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="bg-blue text-white rounded-lg px-4 py-2 text-sm font-semibold"
    >
      Print invoice
    </button>
  );
}
