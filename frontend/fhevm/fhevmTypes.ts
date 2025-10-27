import { ethers } from "ethers";

export type EIP712Type = {
  domain: Record<string, unknown>;
  primaryType: string;
  types: Record<string, Array<{ name: string; type: string }>>;
  message: Record<string, unknown>;
};

export type FhevmInstance = {
  createEIP712: (
    publicKey: string,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ) => EIP712Type;
  generateKeypair: () => { publicKey: string; privateKey: string };
  userDecrypt: (
    items: { handle: string; contractAddress: string }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, string | bigint | boolean>>;
  createEncryptedInput: (contract: string, user: string) => {
    add32: (v: number) => void;
    add64: (v: number | bigint) => void;
    encrypt: () => Promise<{ handles: (string | Uint8Array)[]; inputProof: string | Uint8Array }>;
  };
  getPublicKey: () => ({ id: string; data: Uint8Array } | { publicKeyId: string; publicKey: Uint8Array } | null);
  getPublicParams: (bits: 2048) => { publicParamsId: string; publicParams: Uint8Array } | null;
};

export type FhevmInstanceConfig = {
  aclContractAddress: `0x${string}`;
  kmsContractAddress: `0x${string}`;
  inputVerifierContractAddress: `0x${string}`;
  gatewayChainId: number;
  chainId: number;
  network: string | ethers.Eip1193Provider;
  relayerUrl?: string;
  publicKey?: { id: string | null; data: Uint8Array | null };
  publicParams: null | { "2048": { publicParamsId: string; publicParams: Uint8Array } };
};


