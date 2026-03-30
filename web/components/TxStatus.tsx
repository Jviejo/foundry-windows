"use client";

export type TxState = "idle" | "pending" | "confirmed" | "error";

interface TxStatusProps {
  state: TxState;
  txHash?: string | null;
  errorMessage?: string | null;
}

export default function TxStatus({ state, txHash, errorMessage }: TxStatusProps) {
  if (state === "idle") return null;

  return (
    <div
      className={`mt-4 rounded-xl border p-4 text-sm ${
        state === "pending"
          ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
          : state === "confirmed"
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-red-500/30 bg-red-500/10 text-red-300"
      }`}
    >
      {state === "pending" && (
        <div className="flex items-center gap-3">
          <svg
            className="h-4 w-4 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          Esperando confirmación...
        </div>
      )}
      {state === "confirmed" && (
        <div className="flex items-start gap-3">
          <svg className="h-4 w-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium">Transacción confirmada</p>
            {txHash && (
              <p className="mt-1 font-mono text-xs opacity-70 break-all">
                {txHash}
              </p>
            )}
          </div>
        </div>
      )}
      {state === "error" && (
        <div className="flex items-start gap-3">
          <svg className="h-4 w-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <p>{errorMessage ?? "Error en la transacción"}</p>
        </div>
      )}
    </div>
  );
}
