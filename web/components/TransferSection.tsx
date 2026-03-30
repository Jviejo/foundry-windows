"use client";

import { useState } from "react";
import WalletConnect from "./WalletConnect";
import TransferForm from "./TransferForm";

export default function TransferSection() {
  const [account, setAccount] = useState<string | null>(null);

  return (
    <div>
      <WalletConnect onAccountChange={setAccount} />
      <TransferForm account={account} />
    </div>
  );
}
