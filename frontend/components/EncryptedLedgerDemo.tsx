"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useInMemoryStorage } from "../hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "../hooks/metamask/useMetaMaskEthersSigner";
import { useEncryptedLedger } from "../hooks/useEncryptedLedger";
import { useState } from "react";

export const EncryptedLedgerDemo = () => {
  const [showStatus, setShowStatus] = useState(false);
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance: fhevmInstance, status: fhevmStatus, error: fhevmError } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const ledger = useEncryptedLedger({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const buttonClass =
    "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-6 py-3 font-semibold text-white shadow-lg " +
    "transition-all duration-300 hover:from-purple-700 hover:to-blue-700 hover:shadow-xl hover:scale-105 active:scale-95 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-yellow-50 " +
    "disabled:opacity-40 disabled:pointer-events-none disabled:hover:scale-100";

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-yellow-50">
        <div className="text-center space-y-6">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-8">
            Encrypted Ledger
          </h1>
          <button className={buttonClass} disabled={isConnected} onClick={connect}>
            <span className="text-2xl px-8 py-4">Connect to MetaMask</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-yellow-50 text-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4 pb-8 border-b border-yellow-200">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600">
            Encrypted Ledger
          </h1>
          <p className="text-gray-600 font-mono text-sm">EncryptedLedger.sol</p>
          <button 
            onClick={() => setShowStatus(!showStatus)}
            className="text-sm text-purple-600 hover:text-purple-700 underline transition-colors font-medium"
          >
            {showStatus ? "Hide System Status" : "Show System Status"}
          </button>
        </div>

        {/* Status Panel - Collapsible */}
        {showStatus && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6 space-y-6">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-4">
              System Status
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Chain & Account Info */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-purple-600 border-b border-gray-200 pb-2">Chain & Account</h3>
                {printProperty("Chain ID", chainId)}
                {printProperty(
                  "MetaMask Accounts",
                  accounts
                    ? accounts.length === 0
                      ? "No accounts"
                      : `${accounts.length} account(s) - ${accounts[0]?.slice(0, 10)}...`
                    : "undefined"
                )}
                {printProperty("Signer", ethersSigner ? `${ethersSigner.address.slice(0, 10)}...${ethersSigner.address.slice(-8)}` : "No signer")}
              </div>

              {/* Contract Info */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-blue-600 border-b border-gray-200 pb-2">Contract</h3>
                {printProperty("Address", ledger.contractAddress ? `${ledger.contractAddress.slice(0, 10)}...${ledger.contractAddress.slice(-8)}` : "Not deployed")}
                {printProperty("Deployed", ledger.isDeployed)}
              </div>

              {/* FHEVM Status */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-cyan-600 border-b border-gray-200 pb-2">FHEVM Instance</h3>
                {printProperty("Instance", fhevmInstance ? "Initialized" : "Not initialized")}
                {printProperty("Status", fhevmStatus)}
                {printProperty("Error", fhevmError ?? "No errors")}
              </div>

              {/* Operation Status */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-pink-600 border-b border-gray-200 pb-2">Operations</h3>
                {printProperty("Refreshing", ledger.isRefreshing)}
                {printProperty("Decrypting", ledger.isDecrypting)}
                {printProperty("Adding Entry", ledger.isAdding)}
                {printProperty("Can Query", ledger.canQuery)}
                {printProperty("Can Decrypt", ledger.canDecrypt)}
                {printProperty("Can Add", ledger.canAdd)}
              </div>
            </div>

            {/* Handles Info */}
            <div className="bg-yellow-100 rounded-xl p-4 border border-yellow-300">
              <h3 className="text-lg font-semibold text-yellow-800 mb-3">Encrypted Handles</h3>
              <div className="space-y-2">
                {printPropertyYellow("Entry Count", ledger.entryCountHandle ?? "Not loaded")}
                {printPropertyYellow("Income Total", ledger.incomeTotalHandle ?? "Not loaded")}
                {printPropertyYellow("Expense Total", ledger.expenseTotalHandle ?? "Not loaded")}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Decrypted Values Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-purple-200 p-6">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-6">
              Decrypted Values
            </h2>
            
            <div className="space-y-4 mb-6">
              {ledger.incomeTotalHandle && ledger.clearTotals?.[ledger.incomeTotalHandle]?.clear !== undefined ? (
                <div className="bg-green-50 border border-green-300 rounded-xl p-4">
                  <p className="text-green-700 text-sm font-medium mb-1">Total Income</p>
                  <p className="text-3xl font-bold text-green-600 font-mono">
                    {String(ledger.clearTotals?.[ledger.incomeTotalHandle!]?.clear)}
                  </p>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-4">
                  <p className="text-gray-600 text-sm">Total Income: Not decrypted</p>
                </div>
              )}

              {ledger.expenseTotalHandle && ledger.clearTotals?.[ledger.expenseTotalHandle]?.clear !== undefined ? (
                <div className="bg-red-50 border border-red-300 rounded-xl p-4">
                  <p className="text-red-700 text-sm font-medium mb-1">Total Expense</p>
                  <p className="text-3xl font-bold text-red-600 font-mono">
                    {String(ledger.clearTotals?.[ledger.expenseTotalHandle!]?.clear)}
                  </p>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-4">
                  <p className="text-gray-600 text-sm">Total Expense: Not decrypted</p>
                </div>
              )}

              {ledger.entryCountHandle && ledger.clearTotals?.[ledger.entryCountHandle]?.clear !== undefined ? (
                <div className="bg-blue-50 border border-blue-300 rounded-xl p-4">
                  <p className="text-blue-700 text-sm font-medium mb-1">Entry Count</p>
                  <p className="text-3xl font-bold text-blue-600 font-mono">
                    {String(ledger.clearTotals?.[ledger.entryCountHandle!]?.clear)}
                  </p>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-300 rounded-xl p-4">
                  <p className="text-gray-600 text-sm">Entry Count: Not decrypted</p>
                </div>
              )}
            </div>

            <button 
              className={buttonClass + " w-full"} 
              disabled={!ledger.canDecrypt} 
              onClick={ledger.decryptHandles}
            >
              {ledger.canDecrypt
                ? "🔓 Decrypt Values"
                : ledger.isDecrypting
                ? "⏳ Decrypting..."
                : "Nothing to decrypt"}
            </button>
          </div>

          {/* Add Entry Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-pink-200 p-6">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600 mb-6">
              Add Entry
            </h2>
            
            <AddForm onAdd={(isIncome, amount) => ledger.addEntry(isIncome, amount)} disabled={!ledger.canAdd} />
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <button 
                className={buttonClass + " w-full"} 
                disabled={!ledger.canQuery} 
                onClick={ledger.refreshHandles}
              >
                {ledger.canQuery ? "🔄 Refresh Handles" : "Contract not available"}
              </button>
            </div>
          </div>
        </div>

        {/* Message Display */}
        {ledger.message && (
          <div className="bg-white rounded-2xl shadow-xl border border-cyan-200 p-6">
            <h3 className="text-lg font-semibold text-cyan-600 mb-3">Status Message</h3>
            <p className="text-gray-700 font-mono text-sm break-all">{ledger.message}</p>
          </div>
        )}
      </div>
    </div>
  );
};

function AddForm({ onAdd, disabled }: { onAdd: (isIncome: boolean, amount: number) => void; disabled: boolean }) {
  const submit = () => {
    const income = (document.getElementById("isIncome") as HTMLInputElement).checked;
    const amount = Number((document.getElementById("amount") as HTMLInputElement).value || 0);
    if (!Number.isFinite(amount) || amount <= 0) return;
    onAdd(income, amount);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3 bg-gray-50 rounded-xl p-4 border border-gray-200">
        <input 
          id="isIncome" 
          type="checkbox" 
          className="w-5 h-5 rounded border-gray-300 bg-white text-purple-600 focus:ring-2 focus:ring-purple-500 focus:ring-offset-white cursor-pointer"
        />
        <label className="text-gray-700 font-medium cursor-pointer" htmlFor="isIncome">
          Income (uncheck for expense)
        </label>
      </div>
      
      <div className="space-y-2">
        <label className="text-gray-700 text-sm font-medium">Amount</label>
        <input 
          id="amount" 
          type="number" 
          placeholder="Enter amount..."
          className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
        />
      </div>
      
      <button 
        className="w-full inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:from-pink-700 hover:to-purple-700 hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none" 
        onClick={submit} 
        disabled={disabled}
      >
        ➕ Add Entry
      </button>
    </div>
  );
}

function printProperty(name: string, value: unknown) {
  let displayValue: string;
  if (typeof value === "boolean") {
    return printBooleanProperty(name, value);
  } else if (typeof value === "string" || typeof value === "number") {
    displayValue = String(value);
  } else if (typeof value === "bigint") {
    displayValue = String(value);
  } else if (value === null) {
    displayValue = "null";
  } else if (value === undefined) {
    displayValue = "undefined";
  } else if (value instanceof Error) {
    displayValue = value.message;
  } else {
    displayValue = JSON.stringify(value);
  }
  return (
    <p className="text-gray-700 text-sm">
      <span className="text-gray-600">{name}:</span>{" "}
      <span className="font-mono font-semibold text-gray-900">{displayValue}</span>
    </p>
  );
}

function printBooleanProperty(name: string, value: boolean) {
  if (value) {
    return (
      <p className="text-gray-700 text-sm">
        <span className="text-gray-600">{name}:</span>{" "}
        <span className="font-mono font-semibold text-green-600">✓ true</span>
      </p>
    );
  }
  return (
    <p className="text-gray-700 text-sm">
      <span className="text-gray-600">{name}:</span>{" "}
      <span className="font-mono font-semibold text-red-600">✗ false</span>
    </p>
  );
}

function printPropertyYellow(name: string, value: unknown) {
  let displayValue: string;
  if (typeof value === "string" || typeof value === "number") {
    displayValue = String(value);
  } else if (typeof value === "bigint") {
    displayValue = String(value);
  } else if (value === null) {
    displayValue = "null";
  } else if (value === undefined) {
    displayValue = "undefined";
  } else if (value instanceof Error) {
    displayValue = value.message;
  } else {
    displayValue = JSON.stringify(value);
  }
  return (
    <p className="text-gray-800 text-sm">
      <span className="text-gray-600">{name}:</span>{" "}
      <span className="font-mono font-semibold text-gray-900">{displayValue}</span>
    </p>
  );
}


