"use client";

import { useCallback, useEffect, useState } from "react";
import { ethers } from "ethers";
import { getContract } from "@/lib/contract";
import TxStatus, { type TxState } from "./TxStatus";

interface TransferFormProps {
  account: string | null;
}

export default function TransferForm({ account }: TransferFormProps) {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState<string>("0");
  const [txState, setTxState] = useState<TxState>("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [txError, setTxError] = useState<string | null>(null);

  const loadBalance = useCallback(async () => {
    if (!account) return;
    try {
      const contract = await getContract(false);
      const raw = await contract.balanceOf(account);
      setBalance(ethers.formatUnits(raw, 18));
    } catch {
      setBalance("0");
    }
  }, [account]);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  const toIsValid = ethers.isAddress(to);
  const amountNum = parseFloat(amount);
  const balanceNum = parseFloat(balance);
  const amountIsValid =
    !isNaN(amountNum) && amountNum > 0 && amountNum <= balanceNum;
  const canSubmit = account && toIsValid && amountIsValid && txState !== "pending";

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setTxState("pending");
    setTxHash(null);
    setTxError(null);
    try {
      const contract = await getContract(true);
      const tx = await contract.transfer(to, ethers.parseUnits(amount, 18));
      await tx.wait();
      setTxHash(tx.hash);
      setTxState("confirmed");
      setTo("");
      setAmount("");
      await loadBalance();
    } catch (e: unknown) {
      const err = e as { code?: string; message?: string };
      let msg = "Error al enviar la transacción.";
      if (err.code === "ACTION_REJECTED") {
        msg = "Transacción rechazada por el usuario.";
      } else if (err.message?.toLowerCase().includes("insufficient")) {
        msg = "Saldo insuficiente.";
      }
      setTxError(msg);
      setTxState("error");
    }
  }

  if (!account) {
    return (
      <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center text-sm text-zinc-500">
        Conecta tu wallet para transferir tokens.
      </div>
    );
  }

  return (
    <form onSubmit={handleTransfer} className="mt-6 space-y-4">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white">Transferir MTK</h3>
          <span className="text-sm text-zinc-400">
            Balance:{" "}
            <span className="font-mono text-purple-400">
              {parseFloat(balance).toLocaleString("en-US", {
                maximumFractionDigits: 4,
              })}{" "}
              MTK
            </span>
          </span>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">
            Dirección destino
          </label>
          <input
            type="text"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="0x..."
            className={`w-full rounded-lg border bg-zinc-950 px-3 py-2.5 font-mono text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:ring-1 ${
              to && !toIsValid
                ? "border-red-500/60 focus:ring-red-500/40"
                : "border-zinc-700 focus:border-purple-500 focus:ring-purple-500/40"
            }`}
          />
          {to && !toIsValid && (
            <p className="mt-1 text-xs text-red-400">Dirección inválida</p>
          )}
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">
            Cantidad (MTK)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            min="0"
            step="any"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:border-purple-500 focus:ring-1 focus:ring-purple-500/40"
          />
          {amount && !amountIsValid && (
            <p className="mt-1 text-xs text-red-400">
              {amountNum > balanceNum
                ? "Saldo insuficiente"
                : "Cantidad inválida"}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors px-4 py-3 font-semibold text-white"
        >
          {txState === "pending" ? "Enviando..." : "Transferir"}
        </button>
      </div>

      <TxStatus state={txState} txHash={txHash} errorMessage={txError} />
    </form>
  );
}
