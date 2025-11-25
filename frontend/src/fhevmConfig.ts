// src/fhevmConfig.ts

// Host chain：Sepolia
export const CHAIN_ID = 11155111;

// PrivateIdentityCheck Contracts
export const DAPP_CONTRACT_ADDRESS =
  "0x2c9A3399A3E22675Fa2Ed589228A9fB4f2eDa09E";
  
export const RELAYER_URL = "https://relayer.testnet.zama.org";

export const FHEVM_CONFIG = {
  chainId: CHAIN_ID,
  relayerUrl: RELAYER_URL,
  dappContractAddress: DAPP_CONTRACT_ADDRESS,
};
