# Plan de Implementación — Token Transfer DApp

## Resumen

Este documento describe el plan de implementación paso a paso para construir la Token Transfer DApp: un contrato ERC20 (`MyToken`) desplegado en Anvil y un frontend Next.js 16 que permite transferir tokens vía MetaMask.

---

## Estado actual del repositorio

| Archivo | Estado |
|---|---|
| `sc/src/Counter.sol` | A reemplazar por `MyToken.sol` |
| `sc/script/Counter.s.sol` | A reemplazar por `MyToken.s.sol` |
| `sc/foundry.toml` | Presente, requiere `remappings` |
| `sc/lib/forge-std` | Instalado |
| `web/app/page.tsx` | A reemplazar (landing de ejemplo) |
| `web/app/layout.tsx` | Reutilizable con ajuste de metadata |
| `web/app/globals.css` | Reutilizable, añadir variables oscuras |
| `web/package.json` | ethers.js **no instalado** aún |

---

## Fases de implementación

```
Fase 1 — Smart Contract
  └── Paso 1.1: Instalar OpenZeppelin
  └── Paso 1.2: Configurar foundry.toml
  └── Paso 1.3: Crear MyToken.sol
  └── Paso 1.4: Crear MyToken.s.sol
  └── Paso 1.5: Crear MyToken.t.sol
  └── Paso 1.6: Compilar y ejecutar tests
  └── Paso 1.7: Desplegar en Anvil y exportar ABI

Fase 2 — Integración frontend
  └── Paso 2.1: Instalar ethers.js
  └── Paso 2.2: Copiar ABI y configurar .env.local

Fase 3 — Frontend
  └── Paso 3.1: Actualizar globals.css (tema oscuro)
  └── Paso 3.2: Actualizar layout.tsx (metadata)
  └── Paso 3.3: Crear web/lib/contract.ts (helpers ethers)
  └── Paso 3.4: Crear componente WalletConnect
  └── Paso 3.5: Crear componente TransferForm
  └── Paso 3.6: Crear componente TxStatus
  └── Paso 3.7: Crear secciones estáticas (Hero, Features, Footer)
  └── Paso 3.8: Ensamblar app/page.tsx
  └── Paso 3.9: Verificar y probar end-to-end
```

---

## Fase 1 — Smart Contract

### Paso 1.1 — Instalar OpenZeppelin Contracts

**Dependencia previa:** Foundry instalado (`forge`, `anvil`).

```bash
cd sc
forge install OpenZeppelin/openzeppelin-contracts
```

Esto crea `sc/lib/openzeppelin-contracts/` y actualiza `sc/foundry.lock`.

### Paso 1.2 — Configurar `sc/foundry.toml`

Añadir el `remappings` para que los imports de OpenZeppelin resuelvan correctamente:

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
remappings = [
  "@openzeppelin/contracts/=lib/openzeppelin-contracts/contracts/"
]
```

**Nota:** Sin este remapping, el compilador no encontrará `@openzeppelin/contracts/token/ERC20/ERC20.sol`.

### Paso 1.3 — Crear `sc/src/MyToken.sol`

Reemplaza `Counter.sol`. Implementación mínima ERC20 usando OpenZeppelin:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {
    constructor() ERC20("MyToken", "MTK") {
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }
}
```

Puntos clave:
- Supply: 1,000,000 MTK con 18 decimales acuñados al deployer (RF-01)
- ERC20 de OpenZeppelin provee `transfer`, `balanceOf`, `approve`, `transferFrom`, `allowance`

### Paso 1.4 — Crear `sc/script/MyToken.s.sol`

Reemplaza `Counter.s.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {MyToken} from "../src/MyToken.sol";

contract MyTokenScript is Script {
    function run() public {
        vm.startBroadcast();
        MyToken token = new MyToken();
        console.log("MyToken desplegado en:", address(token));
        vm.stopBroadcast();
    }
}
```

`console.log` imprime la dirección del contrato en stdout para copiarla a `.env.local`.

### Paso 1.5 — Crear `sc/test/MyToken.t.sol`

Tests básicos requeridos por RF-04:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {MyToken} from "../src/MyToken.sol";

contract MyTokenTest is Test {
    MyToken public token;
    address public deployer = address(1);
    address public alice    = address(2);

    function setUp() public {
        vm.prank(deployer);
        token = new MyToken();
    }

    function test_DeployerReceivesSupply() public view {
        uint256 expected = 1_000_000 * 10 ** token.decimals();
        assertEq(token.balanceOf(deployer), expected);
    }

    function test_TransferTokens() public {
        uint256 amount = 500 * 10 ** token.decimals();
        vm.prank(deployer);
        token.transfer(alice, amount);
        assertEq(token.balanceOf(alice), amount);
    }

    function test_TransferRevertsOnInsufficientBalance() public {
        uint256 tooMuch = 2_000_000 * 10 ** token.decimals();
        vm.prank(deployer);
        vm.expectRevert();
        token.transfer(alice, tooMuch);
    }
}
```

### Paso 1.6 — Compilar y ejecutar tests

```bash
cd sc
forge build
forge test -v
```

Se espera `[PASS]` para los tres tests.

### Paso 1.7 — Desplegar en Anvil y exportar ABI

**Terminal 1 — levantar Anvil:**
```bash
anvil
```

**Terminal 2 — desplegar:**
```bash
cd sc
forge script script/MyToken.s.sol:MyTokenScript \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --broadcast
```

La salida incluirá la dirección del contrato. Ejemplo:
```
MyToken desplegado en: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

**Copiar el ABI al frontend** (extraer el campo `"abi"` de `sc/out/MyToken.sol/MyToken.json`):
```bash
# Guardar como web/lib/MyToken.abi.json (solo el array abi, no el objeto completo)
```

---

## Fase 2 — Integración frontend

### Paso 2.1 — Instalar ethers.js

```bash
cd web
npm install ethers
```

**ethers v6 — diferencias clave respecto a v5:**

| v5 | v6 |
|---|---|
| `new ethers.providers.Web3Provider(window.ethereum)` | `new ethers.BrowserProvider(window.ethereum)` |
| `provider.getSigner()` (síncrono) | `await provider.getSigner()` (asíncrono) |
| `ethers.utils.parseUnits(amount, 18)` | `ethers.parseUnits(amount, 18)` |
| `ethers.utils.formatUnits(balance, 18)` | `ethers.formatUnits(balance, 18)` |
| `ethers.utils.isAddress(addr)` | `ethers.isAddress(addr)` |
| `BigNumber` | `BigInt` nativo |

### Paso 2.2 — Crear `web/.env.local`

```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
```

Reemplazar la dirección con la obtenida en el Paso 1.7. No versionar en git.

---

## Fase 3 — Frontend

### Arquitectura de componentes

Next.js 16 usa React Server Components por defecto. Los componentes que interactúan con MetaMask/ethers.js requieren `'use client'`.

Estructura de archivos a crear:

```
web/
├── .env.local
├── app/
│   ├── globals.css                     (modificar)
│   ├── layout.tsx                      (modificar metadata)
│   └── page.tsx                        (reemplazar)
├── components/
│   ├── TransferSection.tsx             (nuevo, 'use client' — wrapper con estado compartido)
│   ├── WalletConnect.tsx               (nuevo, 'use client')
│   ├── TransferForm.tsx                (nuevo, 'use client')
│   ├── TxStatus.tsx                    (nuevo, 'use client')
│   ├── HeroSection.tsx                 (nuevo, Server Component)
│   ├── FeaturesSection.tsx             (nuevo, Server Component)
│   └── Footer.tsx                      (nuevo, Server Component)
└── lib/
    ├── MyToken.abi.json                (copiado desde sc/out/)
    └── contract.ts                     (nuevo, helpers ethers)
```

### Paso 3.1 — Actualizar `web/app/globals.css`

Mantener `@import "tailwindcss"` (Tailwind CSS 4). Actualizar variables para tema oscuro:

```css
@import "tailwindcss";

:root {
  --background: #09090b;   /* zinc-950 */
  --foreground: #fafafa;   /* zinc-50 */
}

body {
  background: var(--background);
  color: var(--foreground);
}
```

**Nota Tailwind CSS 4:** No existe `tailwind.config.js`. La directiva es `@import "tailwindcss"`, no las tres directivas `@tailwind base/components/utilities`.

### Paso 3.2 — Actualizar `web/app/layout.tsx`

Cambiar solo la metadata:

```tsx
export const metadata: Metadata = {
  title: "MyToken Transfer — DApp",
  description: "Transfiere tokens MTK en la red Anvil local usando MetaMask.",
};
```

### Paso 3.3 — Crear `web/lib/contract.ts`

Helper que centraliza la configuración de ethers.js:

```typescript
import { ethers } from "ethers";
import MyTokenABI from "./MyToken.abi.json";

export const CHAIN_ID = 31337;
export const CHAIN_ID_HEX = "0x7a69";
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "http://127.0.0.1:8545";
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";

export const ANVIL_NETWORK = {
  chainId: CHAIN_ID_HEX,
  chainName: "Anvil Local",
  rpcUrls: [RPC_URL],
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
};

export function getProvider(): ethers.BrowserProvider {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask no está instalado");
  }
  return new ethers.BrowserProvider(window.ethereum as ethers.Eip1193Provider);
}

export async function getContract(withSigner = false): Promise<ethers.Contract> {
  const provider = getProvider();
  const signerOrProvider = withSigner ? await provider.getSigner() : provider;
  return new ethers.Contract(CONTRACT_ADDRESS, MyTokenABI, signerOrProvider);
}
```

Añadir declaración global para `window.ethereum`:

```typescript
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}
```

### Paso 3.4 — Crear `web/components/WalletConnect.tsx`

Responsabilidades (RF-06, RF-07):
- Botón "Conectar Wallet" → llama `eth_requestAccounts`
- Si MetaMask no está instalado, muestra mensaje informativo
- Tras conectar, verifica `chainId`; si no es `31337` → `wallet_switchEthereumChain`
- Si la red no existe → `wallet_addEthereumChain` con datos de Anvil
- Muestra dirección abreviada (`0xABCD...1234`) cuando conectada
- Botón "Desconectar" (limpia estado local)
- Escucha eventos `accountsChanged` y `chainChanged`

Estado interno:
```typescript
const [account, setAccount] = useState<string | null>(null);
const [isConnecting, setIsConnecting] = useState(false);
const [error, setError] = useState<string | null>(null);
```

### Paso 3.5 — Crear `web/components/TransferForm.tsx`

Responsabilidades (RF-08):
- Muestra balance actual en MTK (`balanceOf(account)` + `formatUnits`)
- Campo: dirección destino (validar con `ethers.isAddress`)
- Campo: cantidad (positiva, ≤ balance)
- Botón deshabilitado si wallet no conectada o campos inválidos
- Llama `contract.transfer(to, parseUnits(amount, 18))`
- Recarga balance tras transferencia exitosa

Estado interno:
```typescript
const [to, setTo] = useState("");
const [amount, setAmount] = useState("");
const [balance, setBalance] = useState<string>("0");
const [txState, setTxState] = useState<"idle" | "pending" | "confirmed" | "error">("idle");
const [txHash, setTxHash] = useState<string | null>(null);
const [txError, setTxError] = useState<string | null>(null);
```

Manejo de errores:
- `ACTION_REJECTED` → "Transacción rechazada por el usuario"
- "insufficient" en `error.message` → "Saldo insuficiente"
- Resto → mensaje genérico

### Paso 3.6 — Crear `web/components/TxStatus.tsx`

```typescript
type TxState = "idle" | "pending" | "confirmed" | "error";
interface TxStatusProps {
  state: TxState;
  txHash?: string | null;
  errorMessage?: string | null;
}
```

- `idle`: nada
- `pending`: spinner animado + "Esperando confirmación..."
- `confirmed`: icono check verde + "Transacción confirmada" + hash truncado
- `error`: icono rojo + mensaje descriptivo

### Paso 3.7 — Crear secciones estáticas

**`HeroSection.tsx`** — Server Component:
- Título: "Transfiere tokens MTK con MetaMask"
- Badge: "Powered by Anvil · Chain ID 31337"
- Gradiente: `zinc-950` → toque `purple-950`
- CTA anchor: `#transfer`

**`FeaturesSection.tsx`** — Server Component:
- Grid de 3 tarjetas:
  1. "ERC20 Estándar" — OpenZeppelin auditado
  2. "Red Local Anvil" — sin costos de gas reales
  3. "MetaMask Nativo" — sin librerías intermedias
- Estilo: fondo `zinc-900`, borde `zinc-800`, hover con borde `purple-500`

**`Footer.tsx`** — Server Component:
- Texto: "MyToken DApp · Foundry + Next.js 16 · Chain ID 31337"
- Estilo minimal, `zinc-950`, texto `zinc-500`

### Paso 3.8 — Ensamblar `web/app/page.tsx`

`WalletConnect` y `TransferForm` comparten el estado `account`. Usar un wrapper Client:

```tsx
// components/TransferSection.tsx — 'use client'
// Gestiona estado account y lo pasa a WalletConnect y TransferForm
```

```tsx
// app/page.tsx — Server Component
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import TransferSection from "@/components/TransferSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50">
      <HeroSection />
      <FeaturesSection />
      <section id="transfer" className="max-w-xl mx-auto px-4 py-16">
        <TransferSection />
      </section>
      <Footer />
    </main>
  );
}
```

### Paso 3.9 — Verificar y probar end-to-end

```bash
cd web
npm run dev
# Abre http://localhost:3000
```

**Checklist:**
- [ ] La landing carga sin errores de consola
- [ ] "Conectar Wallet" activa MetaMask
- [ ] Si la red no es Chain ID 31337, aparece el prompt de cambio de red
- [ ] La dirección abreviada se muestra tras conectar
- [ ] El balance en MTK se carga correctamente
- [ ] Validación: dirección inválida muestra error, cantidad vacía deshabilita el botón
- [ ] Al transferir → spinner de "pendiente"
- [ ] Tras confirmar en MetaMask → mensaje de éxito con hash
- [ ] El balance se actualiza tras la transferencia
- [ ] Al rechazar en MetaMask → mensaje de error correcto
- [ ] Responsive en móvil (320px) y escritorio (1280px)

---

## Dependencias entre pasos

```
1.1 → 1.2 → 1.3 → 1.4 → 1.5 → 1.6 → 1.7
                                        ↓
                                       2.1 → 2.2
                                               ↓
                    3.1 → 3.2 → 3.3 → 3.4 ┐
                                     3.5 ──┼→ 3.8 → 3.9
                                     3.6 ──┤
                                     3.7 ──┘
```

- Los pasos 3.4–3.7 pueden desarrollarse en paralelo
- El Paso 2.2 requiere la dirección del contrato del Paso 1.7
- Los tests (1.5–1.6) son independientes del frontend

---

## Referencia rápida de comandos

```bash
# Smart Contract
cd sc
forge install OpenZeppelin/openzeppelin-contracts
forge build
forge test -v
anvil                                                          # Terminal 1
forge script script/MyToken.s.sol:MyTokenScript \             # Terminal 2
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --broadcast

# Frontend
cd web
npm install ethers
npm run dev
```

---

## Archivos a crear/modificar

| Archivo | Acción |
|---|---|
| `sc/foundry.toml` | Modificar (añadir remappings) |
| `sc/src/MyToken.sol` | Crear (reemplaza Counter.sol) |
| `sc/script/MyToken.s.sol` | Crear (reemplaza Counter.s.sol) |
| `sc/test/MyToken.t.sol` | Crear |
| `web/.env.local` | Crear |
| `web/lib/MyToken.abi.json` | Crear (copiado de sc/out/) |
| `web/lib/contract.ts` | Crear |
| `web/app/globals.css` | Modificar |
| `web/app/layout.tsx` | Modificar (solo metadata) |
| `web/app/page.tsx` | Reemplazar |
| `web/components/TransferSection.tsx` | Crear ('use client', wrapper) |
| `web/components/WalletConnect.tsx` | Crear ('use client') |
| `web/components/TransferForm.tsx` | Crear ('use client') |
| `web/components/TxStatus.tsx` | Crear ('use client') |
| `web/components/HeroSection.tsx` | Crear (Server Component) |
| `web/components/FeaturesSection.tsx` | Crear (Server Component) |
| `web/components/Footer.tsx` | Crear (Server Component) |
