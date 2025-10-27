EncryptedLedger Frontend
========================

This is the Next.js app for the EncryptedLedger DApp. It mirrors the Zama template's FHEVM integration:
- Creates FHEVM instance via Relayer SDK (or @fhevm/mock-utils on Hardhat dev node)
- Uses EIP-6963 to detect MetaMask
- Encrypts inputs client-side, sends to contract with inputProof
- Decrypts returned FHE handles using user-signed EIP712 session

Dev
---

1. Install deps:
```
pnpm i
```
2. Generate ABI/addresses from backend deployments (after backend deploy):
```
pnpm run genabi
```
3. Start dev:
```
pnpm dev
```


