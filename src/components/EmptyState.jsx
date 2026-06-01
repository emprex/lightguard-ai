import { Inbox } from "lucide-react";

function EmptyState({
  title = "Nothing here yet",
  message = "When data is available, it will appear here.",
  action,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900">
        <Inbox className="h-6 w-6 text-slate-500" />
      </div>

      <p className="font-semibold text-slate-200">{title}</p>

      <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">
        {message}
      </p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
