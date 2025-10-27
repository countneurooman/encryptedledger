import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { existsSync } from "node:fs";

const ROOT = process.cwd();
const BACKEND_DIR = ROOT;
const FRONTEND_DIR = join(ROOT, "..", "frontend");

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) {
    process.exit(r.status ?? 1);
  }
}

if (!process.env.SEPOLIA_RPC_URL) {
  console.error("SEPOLIA_RPC_URL env is required");
  process.exit(1);
}
if (!process.env.MNEMONIC) {
  console.error("MNEMONIC env is required");
  process.exit(1);
}

// 1) Deploy to sepolia
run("npx", ["hardhat", "deploy", "--network", "sepolia"], BACKEND_DIR);

// 2) Generate ABI/addresses for frontend
if (!existsSync(FRONTEND_DIR)) {
  console.error("frontend directory not found:", FRONTEND_DIR);
  process.exit(1);
}
run("npm", ["run", "genabi"], FRONTEND_DIR);
