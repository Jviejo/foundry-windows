"use client";

import { useEffect, useState } from "react";
import { ANVIL_NETWORK, CHAIN_ID_HEX } from "@/lib/contract";

interface WalletConnectProps {
  onAccountChange: (account: string | null) => void;
}

export default function WalletConnect({ onAccountChange }: WalletConnectProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: unknown) => {
      const list = accounts as string[];
      const next = list[0] ?? null;
      setAccount(next);
      onAccountChange(next);
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum?.removeListener("chainChanged", handleChainChanged);
    };
  }, [onAccountChange]);

  async function ensureAnvilNetwork() {
    const chainId = (await window.ethereum!.request({
      method: "eth_chainId",
    })) as string;
    if (chainId === CHAIN_ID_HEX) return;

    try {
      await window.ethereum!.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: CHAIN_ID_HEX }],
      });
    } catch (switchError: unknown) {
      const err = switchError as { code?: number };
      if (err.code === 4902) {
        await window.ethereum!.request({
          method: "wallet_addEthereumChain",
          params: [ANVIL_NETWORK],
        });
      } else {
        throw switchError;
      }
    }
  }

  async function connect() {
    if (!window.ethereum) {
      setError("MetaMask no está instalado. Instálalo en metamask.io");
      return;
    }
    setIsConnecting(true);
    setError(null);
    try {
      await ensureAnvilNetwork();
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];
      const addr = accounts[0] ?? null;
      setAccount(addr);
      onAccountChange(addr);
    } catch (e: unknown) {
      const err = e as { code?: number; message?: string };
      if (err.code === 4001) {
        setError("Conexión rechazada por el usuario.");
      } else {
        setError(err.message ?? "Error al conectar la wallet.");
      }
    } finally {
      setIsConnecting(false);
    }
  }

  function disconnect() {
    setAccount(null);
    onAccountChange(null);
  }

  function shortenAddress(addr: string) {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }

  if (account) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-mono text-sm text-zinc-300">
            {shortenAddress(account)}
          </span>
          <span className="text-xs text-zinc-500">Anvil Local</span>
        </div>
        <button
          onClick={disconnect}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Desconectar
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={connect}
        disabled={isConnecting}
        className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors px-4 py-3 font-semibold text-white"
      >
        {isConnecting ? "Conectando..." : "Conectar Wallet"}
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
