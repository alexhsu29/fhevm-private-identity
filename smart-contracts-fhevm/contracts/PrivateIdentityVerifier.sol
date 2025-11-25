// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig as EthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title PrivateIdentityVerifier
/// @notice Stores a user's age in encrypted form (FHE). The frontend decrypts the age
///         using EIP-712 and checks whether the user is at least 18 years old.
contract PrivateIdentityVerifier is EthereumConfig {
    /// Encrypted age (euint32) for each user
    mapping(address => euint32) private userAge;

    event AgeRegistered(address indexed user);

    constructor() EthereumConfig() {}

    /// @notice Register the user's encrypted age
    /// @param encryptedAge  externalEuint32 (encryptedData returned by frontend encrypt())
    /// @param inputProof    Proof returned by encrypt()
    function registerEncryptedAge(
        externalEuint32 encryptedAge,
        bytes calldata inputProof
    ) external {
        // 1. Convert external handle + proof into an on-chain euint32
        euint32 age = FHE.fromExternal(encryptedAge, inputProof);

        // 2. Store the encrypted age
        userAge[msg.sender] = age;

        // 3. Authorize the user to perform user-decrypt on this encrypted value
        FHE.allow(userAge[msg.sender], msg.sender);

        // 4. Also authorize this dApp contract for user-decrypt
        //    The relayer checks authorization pairs: (dApp contract + user)
        FHE.allow(userAge[msg.sender], address(this));

        emit AgeRegistered(msg.sender);
    }

    /// @notice Returns the user's encrypted age (euint32)
    /// @dev The frontend will pass this value to the relayer for EIP-712 decryption
    function getEncryptedAge(address user) external view returns (euint32) {
        return userAge[user];
    }
}
