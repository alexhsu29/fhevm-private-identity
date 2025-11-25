# 📘 FHEVM Private Identity — Encrypted Age Verification Demo  
# 📘 FHEVM 私密身份驗證 — 加密年齡驗證示範  

A privacy-preserving demo using **Fully Homomorphic Encryption (FHE)** on Ethereum via **Zama FHEVM**.  
This project encrypts the user's age on the frontend, stores only ciphertext on-chain, and decrypts results securely on the client side.

本專案展示如何利用 **全同態加密 FHE**（透過 Zama FHEVM）達成**真正的鏈上隱私運算**：  
使用者輸入年齡 → 前端以 FHE 加密 → 上鏈儲存密文 → 前端再解密計算是否滿 18 歲。

---

## 🚀 Features / 功能特色

- 🔒 **Client-side FHE encryption**（使用者年齡永遠不以明文離開瀏覽器）  
- 🛡 **Encrypted age stored on-chain**（鏈上僅儲存密文）  
- 🔑 **EIP-712 使用者授權解密**  
- 🧮 **所有判斷（如是否>=18）都在前端本地完成**  
- 🌐 運行於 **Ethereum Sepolia Testnet**  
- 🛠 **開源專案（Open Source）**

---

## 📂 Project Structure / 專案結構

```text
FHEVM-PRIVATE-IDENTITY/
│
├── frontend/               # Vue 3 + Vite + FHEVM SDK Demo UI
│
└── smart-contracts-fhevm/  # Solidity Contract + Hardhat + FHEVM plugin
```

---

## 🛠 Tech Stack / 技術架構

### Frontend / 前端
- Vue 3 + TypeScript  
- Vite  
- ethers.js v6  
- FHEVM SDK  
- EIP-712 encrypted input + decryption  

### Smart Contract / 合約
- Solidity 0.8.27  
- Hardhat  
- @fhevm/solidity  
- @fhevm/hardhat-plugin  
- Infura Sepolia RPC  

---

## ⚙️ Contract Deployment / 智能合約部署

**Sepolia Contract Address:**  
👉 `0x2c9A3399A3E22675Fa2Ed589228A9fB4f2eDa09E`

You may add transaction links here.  
可在此加入更多部署或交易的鏈上紀錄連結。

---

# 📦 Installation & Setup / 安裝與啟動

---

## 🔧 Smart Contracts (`/smart-contracts-fhevm`)

### Install dependencies / 安裝依賴
```bash
cd smart-contracts-fhevm
npm install
```

### Compile contracts / 編譯合約
```bash
npx hardhat compile
```

### Deploy to Sepolia / 部署至 Sepolia
```bash
npx hardhat run scripts/deploy-PrivateIdentityVerifier.ts --network sepolia
```

⚠️ Make sure Hardhat Vars or `.env` are configured:  
請確認已設定好 Hardhat Vars 或 `.env`：

- `MNEMONIC`  
- `INFURA_API_KEY`  
- `ETHERSCAN_API_KEY`  

---

## 🌐 Frontend (`/frontend`)

### Install dependencies / 安裝依賴
```bash
cd ../frontend
npm install
```

### Build / 建置
```bash
npm run build
```

### Preview locally / 本地預覽
```bash
npm run preview
```

Frontend will read FHEVM settings from `fhevmConfig.ts`.  
前端會自動使用 `fhevmConfig.ts` 載入 chainId、合約位址與 Relayer 設定。

---

# ▶️ How It Works / 運作流程

---

## 1. User enters age / 使用者輸入年齡  
Example: `19`

## 2. Frontend performs FHE encryption / 前端執行 FHE 加密  
```ts
encrypt(contractAddress, userAddress, age)
```

→ Plaintext only exists in the user’s browser.  
→ 明文只存在使用者瀏覽器。

---

## 3. Encrypted age is stored on-chain / 將密文上鏈  
```solidity
registerEncryptedAge(encryptedAge, proof)
```

Only ciphertext is stored on-chain; no plaintext age is revealed.  
鏈上僅儲存密文，永遠不會看到明文年齡。

---

## 4. Retrieve encrypted age / 讀取鏈上密文  
```solidity
getEncryptedAge(user)
```

Returns an `euint32` encrypted value.  
回傳一個 `euint32` 型態的加密年齡。

---

## 5. Frontend decrypts via EIP-712 signature / 前端以 EIP-712 解密  
```ts
const plain = await decrypt(contractAddress, signer, encryptedAge);
```

The user signs an EIP-712 message to authorize decryption.  
使用者透過 EIP-712 簽名授權解密。

---

## 6. Local "Is Adult?" check / 本地端判斷是否成年（>=18）

```ts
if (plain >= 18) {
  // Adult
} else {
  // Not adult
}
```

All logic is executed locally, never on-chain.  
所有判斷邏輯皆在本地執行，不在鏈上運算。

---

# 🧪 Example TX Links / 範例交易連結 (Sepolia)

You may paste them here (可自行加入)：  

- Write encrypted age TX：  
  `https://sepolia.etherscan.io/tx/<tx-hash>`

- Contract address：  
  `https://sepolia.etherscan.io/address/0x2c9A3399A3E22675Fa2Ed589228A9fB4f2eDa09E`

---

# 🔐 Security Notes / 安全性說明

- ❌ No plaintext age is ever stored on-chain  
- ❌ Even the contract owner cannot decrypt users’ ages  
- 🔑 Decryption requires user EIP-712 signature  
- 🔒 Real privacy-preserving computation powered by FHEVM  

鏈上不保存任何明文年齡，即使合約擁有者也無法解密使用者資料。  
所有解密操作都需使用者本人簽名授權。

---

# 🌍 License / 授權條款

This project is **open-source** under:

**BSD-3-Clause-Clear License**

本專案以 **BSD-3-Clause-Clear 授權條款**釋出，歡迎自由使用與修改。

---

# 🙌 Contributions / 歡迎貢獻

Pull requests are welcome!  
歡迎提交 PR、Issue 或 Fork 進行擴充。  
Feel free to build your own FHE-powered privacy apps on top of this demo.
