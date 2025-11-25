# 📘 FHEVM Private Identity — Encrypted Age Verification Demo  

> 🇨🇳 中文版本見下方  
> 🇺🇸 English version first  

---

A privacy‑preserving demo using **Fully Homomorphic Encryption (FHE)** on Ethereum via **Zama FHEVM**.  
This project encrypts the user's age on the frontend, stores only ciphertext on‑chain, and decrypts results securely on the client side.

--- 

## 🚀 Features

- Client‑side FHE encryption (age never leaves browser in plaintext)  
- Encrypted age stored on‑chain (ciphertext only)  
- EIP‑712 user‑authorized decryption  
- Local logic to check “Is age ≥ 18?”  
- Runs on Ethereum Sepolia Testnet  
- Open‑source

---

## 📂 Project Structure

```
FHEVM-PRIVATE-IDENTITY/
├── frontend/               # Vue 3 + Vite + FHEVM SDK Demo UI  
└── smart‑contracts‑fhevm/  # Solidity Contract + Hardhat + FHEVM Plugin  
```

---

## 🛠️ Tech Stack

### Frontend  
- Vue 3 + TypeScript  
- Vite  
- ethers.js v6  
- Zama FHEVM SDK  
- EIP‑712 encrypted input + decryption  

### Smart Contracts  
- Solidity 0.8.27  
- Hardhat  
- @fhevm/solidity  
- @fhevm/hardhat-plugin  
- Infura Sepolia RPC  

---

## ⚙️ Deployment (Sepolia)

**Contract Address:** `0x2c9A3399A3E22675Fa2Ed589228A9fB4f2eDa09E`

---

## 📦 Installation & Setup

### Smart Contracts (`/smart‑contracts‑fhevm`)  
```bash
cd smart‑contracts‑fhevm  
npm install  
npx hardhat compile  
npx hardhat run scripts/deploy‑PrivateIdentityVerifier.ts --network sepolia  
```  

### Frontend (`/frontend`)  
```bash
cd ../frontend  
npm install  
npm run build  
npm run preview  
```  

---

## ▶️ How It Works

1. User enters age (e.g., `19`).  
2. Frontend encrypts age.  
3. Encrypted age registered on‑chain.  
4. Frontend retrieves encrypted age.  
5. Frontend decrypts via EIP‑712.  
6. Local check: `if (plain >= 18)`.

---

## 🌍 License
BSD‑3‑Clause‑Clear License.

---

# 📘 FHEVM 私密身份驗證 — 加密年齡驗證示範  

本專案利用 **全同態加密 (FHE)** 展示完整「輸入 → 加密 → 上鏈儲存密文 → 解密」流程。

---

## 🚀 功能特色

- 前端加密，明文不離開瀏覽器  
- 上鏈只儲存密文  
- EIP‑712 授權解密  
- 本地判斷是否滿 18 歲  
- 運行於 Sepolia  
- 開源

---

## 📂 專案結構

```
FHEVM‑PRIVATE‑IDENTITY/
├── frontend/
└── smart‑contracts‑fhevm/
```

---

## 📦 安裝與啟動

### 合約
```bash
cd smart‑contracts‑fhevm
npm install
npx hardhat compile
npx hardhat run scripts/deploy-PrivateIdentityVerifier.ts --network sepolia
```

### 前端
```bash
cd ../frontend
npm install
npm run build
npm run preview
```

---

## 🔐 安全性說明

- 無明文年齡存鏈  
- 合約無法解密  
- EIP‑712 需使用者簽名  
- 完整隱私保護

### 🧾 授權
MIT License © 2025 alexhsu29  
Built with using Zama FHEVM + Sepolia Network