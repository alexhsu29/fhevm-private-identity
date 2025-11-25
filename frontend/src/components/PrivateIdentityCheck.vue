<template>
  <div class="pic-container">
    <h2>Private Age Verification (FHE Demo)</h2>

    <div class="pic-section">
      <button @click="connectWallet">🔗 Connect Wallet & Init FHE</button>
    </div>

    <div class="pic-section">
      <label>
        Enter your age:
        <input v-model.number="age" type="number" min="0" />
      </label>
    </div>

    <div class="pic-section">
      <button @click="registerAge" :disabled="!isFheReady">
        📝 Register Encrypted Age (on-chain)
      </button>
      <button @click="checkAdult" :disabled="!isFheReady">
        ✅ Check if age ≥ 18
      </button>
    </div>

    <div class="pic-section">
      <p>Result: {{ result }}</p>
    </div>

    <!-- Last transaction link on Sepolia -->
    <div class="pic-section" v-if="lastTxUrl">
      <p>
        Last transaction:
        <a :href="lastTxUrl" target="_blank" rel="noopener noreferrer">
          {{ lastTxHash }}
        </a>
      </p>
    </div>

    <div class="pic-section debug">
      <p>Account: {{ account || "Not connected" }}</p>
      <p>ChainId: {{ chainId || "Unknown" }}</p>
      <p>Contract address: {{ contractAddress }}</p>
      <p>Encrypt Error: {{ encryptError || "None" }}</p>
      <p>Decrypt Error: {{ decryptError || "None" }}</p>
      <p>FHEVM Status: {{ fhevmStatus }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { BrowserProvider, Contract } from "ethers";
import abiJson from "../contracts/PrivateIdentityVerifier.json";

// Zama FHEVM Vue hooks
import {
  useWalletVue,
  useFhevmVue,
  useEncryptVue,
  useDecryptVue,
} from "../../packages/fhevm-sdk/src/adapters/vue";

import { FHEVM_CONFIG } from "../fhevmConfig";

/* ----------------- Contract & network config ----------------- */

const ABI = (abiJson as any).abi;
const SEPOLIA_CHAIN_ID = FHEVM_CONFIG.chainId;

/* ----------------- Hooks: wallet / FHEVM / encrypt-decrypt ----------------- */

const {
  address: account,
  chainId,
  isConnected,
  connect: connectWalletHook,
} = useWalletVue();

const {
  status: fhevmStatus,
  initialize: initializeFhevm,
  error: fhevmError,
} = useFhevmVue();

const { encrypt, error: encryptError } = useEncryptVue();
const { decrypt, error: decryptError } = useDecryptVue();

/* ----------------- UI state ----------------- */

const age = ref<number>(0);
const result = ref<string>("Not checked yet");

// last tx hash for etherscan link
const lastTxHash = ref<string | null>(null);

const lastTxUrl = computed<string | null>(() => {
  if (!lastTxHash.value) return null;
  const id = Number(chainId.value || 0);
  if (id !== SEPOLIA_CHAIN_ID) return null;
  return `https://sepolia.etherscan.io/tx/${lastTxHash.value}`;
});

const contractAddress = computed(() => {
  const id = Number(chainId.value || 0);
  return id === SEPOLIA_CHAIN_ID
    ? FHEVM_CONFIG.dappContractAddress
    : "Not supported chain";
});

const isFheReady = computed(() => fhevmStatus.value === "ready");

const canOperate = computed(
  () =>
    isConnected.value &&
    isFheReady.value &&
    contractAddress.value !== "Not supported chain"
);

/* ----------------- Connect wallet & init FHE ----------------- */

async function connectWallet() {
  try {
    result.value = "⏳ Connecting wallet...";
    await connectWalletHook();

    if (!isConnected.value) {
      result.value = "Wallet connection failed";
      return;
    }

    const id = Number(chainId.value || 0);
    if (id !== SEPOLIA_CHAIN_ID) {
      result.value = `Please switch to Sepolia testnet (current chainId = ${id})`;
      return;
    }

    if (fhevmStatus.value === "idle") {
      result.value = "⏳ Initializing FHEVM...";
      await initializeFhevm();
    }

    if (fhevmStatus.value !== "ready") {
      result.value =
        "❌ FHEVM initialization failed: " + (fhevmError.value || "Unknown error");
      return;
    }

    result.value = `✅ Wallet connected: ${account.value}, FHEVM ready`;
  } catch (e: any) {
    console.error("connectWallet error", e);
    result.value = "Connect / init failed: " + (e?.message || String(e));
  }
}

/* ----------------- Helper: encrypt age ----------------- */

async function encryptAge(ageValue: number): Promise<any | null> {
  if (!isConnected.value || !account.value) {
    result.value = "Please connect wallet first";
    return null;
  }
  if (contractAddress.value === "Not supported chain") {
    result.value = "Current network does not support this contract";
    return null;
  }

  try {
    result.value = "⏳ Encrypting age...";
    const encryptedInput = await encrypt(
      contractAddress.value,
      account.value,
      ageValue
    );

    if (!encryptedInput) {
      const msg =
        encryptError.value != null
          ? `Encryption failed: ${encryptError.value}`
          : "Encryption failed";
      result.value = msg;
      return null;
    }

    console.log("🔐 encryptAge result =", encryptedInput);
    return encryptedInput; // { encryptedData, proof, ... }
  } catch (e: any) {
    console.error("encryptAge error", e);
    result.value = "Encryption error: " + (e?.message || String(e));
    return null;
  }
}

/* ----------------- Register encrypted age (on-chain) ----------------- */

async function registerAge() {
  if (!canOperate.value) {
    alert("Please connect wallet and ensure FHEVM is ready");
    return;
  }

  const ageNum = Number(age.value);
  if (Number.isNaN(ageNum) || ageNum < 0) {
    alert("Please enter a valid non-negative age");
    return;
  }

  try {
    const encryptedInput = await encryptAge(ageNum);
    if (!encryptedInput) return;

    const provider = new BrowserProvider((window as any).ethereum);
    const signer = await provider.getSigner();
    const contract = new Contract(contractAddress.value, ABI, signer);

    if (typeof (contract as any).registerEncryptedAge !== "function") {
      result.value = "❌ Contract has no registerEncryptedAge function";
      return;
    }

    result.value = "⏳ Sending registerEncryptedAge transaction...";
    const tx = await (contract as any).registerEncryptedAge(
      encryptedInput.encryptedData,
      encryptedInput.proof
    );
    const receipt = await tx.wait();
    console.log("✅ registerEncryptedAge receipt", receipt);

    // store tx hash for etherscan link
    lastTxHash.value = receipt.hash;

    result.value = "✅ Encrypted age registered (only ciphertext is stored on-chain)";
  } catch (e: any) {
    console.error("registerAge error", e);
    result.value = "Register encrypted age failed: " + (e?.message || String(e));
  }
}

/* ----------------- Check if age ≥ 18 (decrypt on frontend) ----------------- */

async function checkAdult() {
  if (!canOperate.value) {
    alert("Please connect wallet and ensure FHEVM is ready");
    return;
  }

  try {
    const provider = new BrowserProvider((window as any).ethereum);
    const signer = await provider.getSigner();
    const contract = new Contract(contractAddress.value, ABI, signer);

    if (typeof (contract as any).getEncryptedAge !== "function") {
      result.value = "❌ Contract has no getEncryptedAge function";
      return;
    }

    result.value = "⏳ Reading encrypted age from chain...";
    const encryptedAge = await (contract as any).getEncryptedAge(
      account.value
    );
    console.log("Encrypted age euint32 =", encryptedAge);

    result.value = "⏳ Decrypting age via EIP-712...";
    const plain = await decrypt(
      contractAddress.value,
      signer,
      encryptedAge
    );
    console.log("Decrypted age =", plain);

    const ageValue =
      typeof plain === "number"
        ? plain
        : typeof plain === "bigint"
        ? Number(plain)
        : NaN;

    if (Number.isNaN(ageValue)) {
      const msg =
        decryptError.value != null
          ? `Decryption failed: ${decryptError.value}`
          : "Decryption failed (unknown error)";
      result.value = msg;
      return;
    }

    if (ageValue >= 18) {
      result.value = `✅ You are at least 18 (decrypted age = ${ageValue})`;
    } else {
      result.value = `❌ Under 18 (decrypted age = ${ageValue})`;
    }
  } catch (e: any) {
    console.error("checkAdult error", e);
    result.value = "Query / decrypt failed: " + (e?.message || String(e));
  }
}
</script>

<style scoped>
.pic-container {
  padding: 1.5rem;
  border-radius: 10px;
  border: 1px solid #ddd;
  max-width: 640px;
  margin: 1.5rem auto;
  background: #fafafa;
}

.pic-section {
  margin-bottom: 0.75rem;
}

.pic-section label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

button {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  background: #1976d2;
  color: white;
  font-size: 0.9rem;
  margin-right: 0.5rem;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

input {
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
}

.debug {
  font-size: 0.85rem;
  color: #555;
  border-top: 1px dashed #ccc;
  padding-top: 0.5rem;
}
</style>
