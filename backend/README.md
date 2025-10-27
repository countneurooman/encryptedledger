EncryptedLedger Backend
=======================

Hardhat project using FHEVM:
- Inherits `SepoliaConfig`
- Uses `@fhevm/solidity` types and APIs (`FHE.fromExternal`, `FHE.add`, `FHE.allow`)
- Deploys via `hardhat-deploy`

Commands
--------
```
pnpm i
pnpm build
pnpm deploy:localhost
```

On Sepolia, set vars:
```
npx hardhat vars set MNEMONIC
npx hardhat vars set INFURA_API_KEY
```


