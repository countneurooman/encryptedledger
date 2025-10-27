"use client";

import { EncryptedLedgerDemo } from "../components/EncryptedLedgerDemo";
import { MetaMaskProvider } from "../hooks/metamask/useMetaMaskProvider";
import { MetaMaskEthersSignerProvider } from "../hooks/metamask/useMetaMaskEthersSigner";

const initialMockChains = { 31337: "http://localhost:8545" } as const;

export default function Page() {
  return (
    <MetaMaskProvider>
      <MetaMaskEthersSignerProvider initialMockChains={initialMockChains}>
        <EncryptedLedgerDemo />
      </MetaMaskEthersSignerProvider>
    </MetaMaskProvider>
  );
}


