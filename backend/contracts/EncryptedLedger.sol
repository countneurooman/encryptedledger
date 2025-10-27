// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint64, euint32, ebool, externalEuint32, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title EncryptedLedger
 * @notice All-in-one contract storing encrypted ledger entries and performing encrypted aggregations.
 *         Implementation mirrors Zama template style:
 *          - Encrypted state using euintXX types
 *          - Public getters return encrypted handles only
 *          - State updates accept external encrypted inputs with inputProof and use FHE.fromExternal
 *          - Visibility of decrypted values is restricted via FHE.allow / FHE.allowThis
 */
contract EncryptedLedger is SepoliaConfig {
    struct Entry {
        // 0 = expense, 1 = income
        ebool isIncome;
        // amount in smallest unit (e.g., cents). Use 64 bits to give enough headroom.
        euint64 amount;
        // unix timestamp (seconds)
        uint64 timestamp;
    }

    // Per user entries
    mapping(address => Entry[]) private _entriesByUser;

    // Encrypted entry count per user (so that getter can stay view)
    mapping(address => euint32) private _entryCountByUser;

    // Aggregated encrypted totals per user
    struct Totals {
        euint64 incomeTotal;
        euint64 expenseTotal;
    }

    mapping(address => Totals) private _totalsByUser;

    /**
     * @notice Append an entry with encrypted amount and type.
     * @param externalIsIncome Encrypted euint32 where value 1 => income, 0 => expense
     * @param externalAmount Encrypted euint64 amount
     * @param inputProof The input proof
     *
     * Notes on types:
     * - We pass type flag through euint32 for convenience then compare to 0 to form ebool.
     */
    function addEntry(
        externalEuint32 externalIsIncome,
        externalEuint64 externalAmount,
        bytes calldata inputProof
    ) external {
        // Convert external encrypted inputs to internal encrypted values
        euint32 _isIncomeU32 = FHE.fromExternal(externalIsIncome, inputProof);
        euint64 _amount = FHE.fromExternal(externalAmount, inputProof);

        // Derive ebool isIncome: _isIncomeU32 != 0
        ebool _isIncome = FHE.ne(_isIncomeU32, FHE.asEuint32(0));

        // Push entry
        _entriesByUser[msg.sender].push(
            Entry({isIncome: _isIncome, amount: _amount, timestamp: uint64(block.timestamp)})
        );

        // Update encrypted aggregates
        Totals storage t = _totalsByUser[msg.sender];
        // incomeTotal = incomeTotal + (isIncome ? amount : 0)
        euint64 incomeAddend = FHE.select(_isIncome, _amount, FHE.asEuint64(0));
        // expenseTotal = expenseTotal + (!isIncome ? amount : 0)
        euint64 expenseAddend = FHE.select(FHE.not(_isIncome), _amount, FHE.asEuint64(0));

        t.incomeTotal = FHE.add(t.incomeTotal, incomeAddend);
        t.expenseTotal = FHE.add(t.expenseTotal, expenseAddend);

        // Grant read permission for the caller for the new encrypted totals values
        FHE.allowThis(t.incomeTotal);
        FHE.allowThis(t.expenseTotal);
        FHE.allow(t.incomeTotal, msg.sender);
        FHE.allow(t.expenseTotal, msg.sender);

        // Update encrypted entry count and allow reads
        euint32 prevCount = _entryCountByUser[msg.sender];
        euint32 newCount = FHE.add(prevCount, FHE.asEuint32(1));
        _entryCountByUser[msg.sender] = newCount;
        FHE.allowThis(newCount);
        FHE.allow(newCount, msg.sender);
    }

    /**
     * @notice Get the encrypted entry count for a user. Returned as euint32 handle.
     *         Keeps parity with returning encrypted handles only.
     */
    function getEntryCount(address user) external view returns (euint32) {
        return _entryCountByUser[user];
    }

    /**
     * @notice Returns an entry's encrypted type flag and amount handles.
     * @dev Frontend will decrypt using Relayer SDK with proper signature.
     */
    function getEntry(address user, uint256 index)
        external
        view
        returns (ebool isIncome, euint64 amount, uint64 timestamp)
    {
        require(index < _entriesByUser[user].length, "OOB");
        Entry storage e = _entriesByUser[user][index];
        return (e.isIncome, e.amount, e.timestamp);
    }

    /**
     * @notice Returns encrypted totals for the caller (income and expense).
     */
    function getMyTotals() external view returns (euint64 incomeTotal, euint64 expenseTotal) {
        Totals storage t = _totalsByUser[msg.sender];
        return (t.incomeTotal, t.expenseTotal);
    }
}


