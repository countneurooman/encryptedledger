"use client";

import { ethers } from "ethers";
import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FhevmInstance } from "../fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "../fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "../fhevm/GenericStringStorage";
import { EncryptedLedgerABI } from "../abi/EncryptedLedgerABI";
import { EncryptedLedgerAddresses } from "../abi/EncryptedLedgerAddresses";

export type ClearValueType = {
  handle: string;
  clear: string | bigint | boolean;
};

type EncryptedLedgerInfoType = {
  abi: typeof EncryptedLedgerABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getEncryptedLedgerByChainId(chainId: number | undefined): EncryptedLedgerInfoType {
  if (!chainId) {
    return { abi: EncryptedLedgerABI.abi };
  }
  const entry = EncryptedLedgerAddresses[chainId.toString() as keyof typeof EncryptedLedgerAddresses];
  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: EncryptedLedgerABI.abi, chainId };
  }
  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: EncryptedLedgerABI.abi,
  };
}

export const useEncryptedLedger = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  const [entryCountHandle, setEntryCountHandle] = useState<string | undefined>(undefined);
  const [incomeTotalHandle, setIncomeTotalHandle] = useState<string | undefined>(undefined);
  const [expenseTotalHandle, setExpenseTotalHandle] = useState<string | undefined>(undefined);
  const [clearTotals, setClearTotals] = useState<Record<string, ClearValueType> | undefined>(undefined);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  const ledgerRef = useRef<EncryptedLedgerInfoType | undefined>(undefined);
  const isRefreshingRef = useRef<boolean>(isRefreshing);
  const isDecryptingRef = useRef<boolean>(isDecrypting);
  const isAddingRef = useRef<boolean>(isAdding);

  const ledger = useMemo(() => {
    const c = getEncryptedLedgerByChainId(chainId);
    ledgerRef.current = c;
    if (typeof chainId === "number" && !c.address) {
      setMessage(`未检测到该网络的 EncryptedLedger 部署，chainId=${chainId}`);
    }
    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!ledger) return undefined;
    return Boolean(ledger.address) && ledger.address !== ethers.ZeroAddress;
  }, [ledger]);

  const canQuery = useMemo(() => {
    return ledger.address && ethersReadonlyProvider && !isRefreshing;
  }, [ledger.address, ethersReadonlyProvider, isRefreshing]);

  const refreshHandles = useCallback(() => {
    if (isRefreshingRef.current) return;
    if (!ledgerRef.current || !ledgerRef.current.address || !ethersReadonlyProvider || !ethersSigner) {
      setEntryCountHandle(undefined);
      setIncomeTotalHandle(undefined);
      setExpenseTotalHandle(undefined);
      return;
    }
    isRefreshingRef.current = true;
    setIsRefreshing(true);

    const thisLedgerAddress = ledgerRef.current.address;
    const thisEthersSigner = ethersSigner;
    const thisLedger = new ethers.Contract(
      thisLedgerAddress,
      ledgerRef.current.abi,
      ethersReadonlyProvider
    );
    const thisLedgerWithSigner = new ethers.Contract(
      thisLedgerAddress,
      ledgerRef.current.abi,
      thisEthersSigner
    );

    Promise.all([
      thisLedger.getEntryCount(thisEthersSigner.address),
      thisLedgerWithSigner.getMyTotals(),
    ])
      .then(([count, totals]: [string, [string, string]]) => {
        if (thisLedgerAddress === ledgerRef.current?.address) {
          setEntryCountHandle(count);
          setIncomeTotalHandle(totals[0]);
          setExpenseTotalHandle(totals[1]);
        }
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      })
      .catch((e) => {
        setMessage("EncryptedLedger.get* calls failed! error=" + e);
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      });
  }, [ethersReadonlyProvider, ethersSigner]);

  useEffect(() => {
    refreshHandles();
  }, [refreshHandles]);

  const canDecrypt = useMemo(() => {
    return (
      ledger.address && instance && ethersSigner && !isRefreshing && !isDecrypting &&
      ((incomeTotalHandle && incomeTotalHandle !== ethers.ZeroHash) ||
        (expenseTotalHandle && expenseTotalHandle !== ethers.ZeroHash) ||
        (entryCountHandle && entryCountHandle !== ethers.ZeroHash))
    );
  }, [ledger.address, instance, ethersSigner, isRefreshing, isDecrypting, incomeTotalHandle, expenseTotalHandle, entryCountHandle]);

  const decryptHandles = useCallback(() => {
    if (isRefreshingRef.current || isDecryptingRef.current) return;
    if (!ledger.address || !instance || !ethersSigner) return;

    const handleList = [incomeTotalHandle, expenseTotalHandle, entryCountHandle].filter(Boolean) as string[];
    if (handleList.length === 0) return;

    const thisChainId = chainId;
    const thisLedgerAddress = ledger.address as `0x${string}`;
    const thisEthersSigner = ethersSigner;

    isDecryptingRef.current = true;
    setIsDecrypting(true);
    setMessage("Start decrypt");

    const run = async () => {
      const isStale = () =>
        thisLedgerAddress !== ledgerRef.current?.address ||
        !sameChain.current(thisChainId) ||
        !sameSigner.current(thisEthersSigner);

      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(
          instance,
          [thisLedgerAddress],
          ethersSigner,
          fhevmDecryptionSignatureStorage
        );
        if (!sig) {
          setMessage("Unable to build FHEVM decryption signature");
          return;
        }
        if (isStale()) {
          setMessage("Ignore FHEVM decryption");
          return;
        }
        setMessage("Call FHEVM userDecrypt...");
        const res = await instance.userDecrypt(
          handleList.map((h) => ({ handle: h, contractAddress: thisLedgerAddress })),
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );
        setMessage("FHEVM userDecrypt completed!");
        if (isStale()) {
          setMessage("Ignore FHEVM decryption");
          return;
        }
        const cleared: Record<string, ClearValueType> = {};
        for (const h of handleList) {
          cleared[h] = { handle: h, clear: res[h] };
        }
        setClearTotals(cleared);
      } finally {
        isDecryptingRef.current = false;
        setIsDecrypting(false);
      }
    };
    run();
  }, [fhevmDecryptionSignatureStorage, ethersSigner, ledger.address, instance, incomeTotalHandle, expenseTotalHandle, entryCountHandle, chainId, sameChain, sameSigner]);

  const canAdd = useMemo(() => {
    return ledger.address && instance && ethersSigner && !isRefreshing && !isAdding;
  }, [ledger.address, instance, ethersSigner, isRefreshing, isAdding]);

  const addEntry = useCallback(
    (isIncome: boolean, amount: number) => {
      if (isRefreshingRef.current || isAddingRef.current) return;
      if (!ledger.address || !instance || !ethersSigner) return;
      const thisChainId = chainId;
      const thisLedgerAddress = ledger.address as `0x${string}`;
      const thisEthersSigner = ethersSigner;
      const thisLedgerContract = new ethers.Contract(
        thisLedgerAddress,
        ledger.abi,
        thisEthersSigner
      );

      isAddingRef.current = true;
      setIsAdding(true);
      setMessage("Start add entry...");

      const run = async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
        const isStale = () =>
          thisLedgerAddress !== ledgerRef.current?.address ||
          !sameChain.current(thisChainId) ||
          !sameSigner.current(thisEthersSigner);
        try {
          const input = instance.createEncryptedInput(
            thisLedgerAddress,
            thisEthersSigner.address
          );
          input.add32(isIncome ? 1 : 0);
          input.add64(amount);
          const enc = await input.encrypt();
          const handles = enc.handles.map((h) => (typeof h === "string" ? h : (ethers.hexlify(h) as string)));
          const inputProof = typeof enc.inputProof === "string" ? enc.inputProof : (ethers.hexlify(enc.inputProof) as string);
          if (isStale()) {
            setMessage("Ignore add entry");
            return;
          }
          setMessage("Call addEntry...");
          const tx: ethers.TransactionResponse = await thisLedgerContract.addEntry(
            handles[0],
            handles[1],
            inputProof
          );
          setMessage(`Wait for tx:${tx.hash}...`);
          const receipt = await tx.wait();
          setMessage(`addEntry completed status=${receipt?.status}`);
          if (isStale()) {
            setMessage("Ignore add entry");
            return;
          }
          refreshHandles();
        } catch (e) {
          setMessage(`addEntry Failed! ${String(e)}`);
        } finally {
          isAddingRef.current = false;
          setIsAdding(false);
        }
      };
      run();
    },
    [ethersSigner, ledger.address, ledger.abi, instance, chainId, refreshHandles, sameChain, sameSigner]
  );

  return {
    contractAddress: ledger.address,
    canDecrypt,
    canQuery,
    canAdd,
    addEntry,
    decryptHandles,
    refreshHandles,
    message,
    entryCountHandle,
    incomeTotalHandle,
    expenseTotalHandle,
    clearTotals,
    isDecrypting,
    isRefreshing,
    isAdding,
    isDeployed
  };
};


