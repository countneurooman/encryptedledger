import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

// Simple generator copying backend deployments to frontend abi maps
// Assumes Hardhat Deploy JSON at ../../backend/deployments/<network>/EncryptedLedger.json

const ROOT = process.cwd();
const FRONT_ABI_DIR = join(ROOT, "abi");
const BACKEND_DEPLOYMENTS_DIR = join(ROOT, "..", "backend", "deployments");

function loadDeployment(network) {
  try {
    const p = join(BACKEND_DEPLOYMENTS_DIR, network, "EncryptedLedger.json");
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}

const networks = ["localhost", "hardhat", "sepolia"]; // adjust as needed

const addresses = {};
for (const n of networks) {
  const d = loadDeployment(n);
  if (!d) continue;
  const chainId = d.network?.chainId || (n === "sepolia" ? 11155111 : 31337);
  addresses[chainId.toString()] = {
    chainId,
    chainName: n,
    address: d.address,
  };
}

const addressesTs = `export const EncryptedLedgerAddresses: Record<string, { chainId: number; chainName: string; address: string }> = ${JSON.stringify(addresses, null, 2)};\n`;
writeFileSync(join(FRONT_ABI_DIR, "EncryptedLedgerAddresses.ts"), addressesTs);

console.log("Generated EncryptedLedgerAddresses.ts");


