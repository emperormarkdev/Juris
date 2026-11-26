import { AlertTriangle, Check } from "lucide-react";

export function FlashMessage({
  error,
  notice,
}: {
  error?: string | null;
  notice?: string | null;
}) {
  if (!error && !notice) return null;

  return (
    <div
      role={error ? "alert" : "status"}
      className={
        error
          ? "border-notfound-border bg-notfound-soft text-notfound flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm"
          : "border-verified-border bg-verified-soft text-verified flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm"
      }
    >
      {error ? (
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      ) : (
        <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      )}
      <p className="leading-relaxed">{error ?? notice}</p>
    </div>
  );
}
