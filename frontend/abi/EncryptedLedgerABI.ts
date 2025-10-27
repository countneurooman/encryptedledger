export const EncryptedLedgerABI = {
  abi: [
    {
      "inputs": [
        { "internalType": "address", "name": "user", "type": "address" }
      ],
      "name": "getEntryCount",
      "outputs": [
        { "internalType": "euint32", "name": "", "type": "bytes32" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "getMyTotals",
      "outputs": [
        { "internalType": "euint64", "name": "incomeTotal", "type": "bytes32" },
        { "internalType": "euint64", "name": "expenseTotal", "type": "bytes32" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "address", "name": "user", "type": "address" },
        { "internalType": "uint256", "name": "index", "type": "uint256" }
      ],
      "name": "getEntry",
      "outputs": [
        { "internalType": "ebool", "name": "isIncome", "type": "bytes32" },
        { "internalType": "euint64", "name": "amount", "type": "bytes32" },
        { "internalType": "uint64", "name": "timestamp", "type": "uint64" }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        { "internalType": "externalEuint32", "name": "externalIsIncome", "type": "bytes32" },
        { "internalType": "externalEuint64", "name": "externalAmount", "type": "bytes32" },
        { "internalType": "bytes", "name": "inputProof", "type": "bytes" }
      ],
      "name": "addEntry",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ]
};


