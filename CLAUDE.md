# Token Transfer DApp

Aplicación web para transferir tokens ERC20 usando MetaMask, desplegados en una red local Anvil.

## Estructura del proyecto

```
/
├── sc/          # Smart contracts (Foundry)
└── web/         # Frontend (Next.js 16 + Tailwind CSS 4)
```

---

## `sc/` — Smart Contracts (Foundry)

### Objetivo

Crear un contrato ERC20 estándar y desplegarlo en Anvil (red local).

### Tareas

1. **Crear el contrato ERC20** en `sc/src/MyToken.sol`
   - Usar OpenZeppelin ERC20
   - Nombre: `MyToken`, símbolo: `MTK`
   - Supply inicial: 1,000,000 MTK acuñados al deployer

2. **Crear el script de despliegue** en `sc/script/MyToken.s.sol`
   - Desplegar `MyToken` con `forge script`
   - Usar la clave privada por defecto de Anvil

3. **Instalar dependencia** OpenZeppelin:
   ```bash
   cd sc && forge install OpenZeppelin/openzeppelin-contracts
   ```

4. **Desplegar en Anvil**:
   ```bash
   # Terminal 1 — levantar Anvil
   anvil

   # Terminal 2 — desplegar
   cd sc
   forge script script/MyToken.s.sol:MyTokenScript \
     --rpc-url http://127.0.0.1:8545 \
     --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
     --broadcast
   ```

5. **Guardar la dirección del contrato** desplegado para usarla en el frontend.

### Red Anvil por defecto

- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Clave privada del deployer: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

---

## `web/` — Frontend (Next.js 16)

> **IMPORTANTE**: Esta es la versión Next.js 16 con breaking changes. Leer `node_modules/next/dist/docs/` antes de escribir código.

### Objetivo

Landing profesional con funcionalidad de transferencia de tokens ERC20 usando MetaMask.

### Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- TypeScript
- `ethers` o `viem` para interacción con contratos

### Instalar dependencias web

```bash
cd web && npm install ethers
```

### Páginas y componentes

**`app/page.tsx`** — Landing principal con:
- Hero section con título, descripción del servicio y CTA
- Sección de características del servicio
- Formulario de transferencia de tokens (conectar MetaMask, ingresar dirección destino y cantidad)
- Footer

### Flujo de transferencia de tokens

1. Usuario conecta MetaMask (botón "Conectar Wallet")
2. MetaMask solicita cambiar a la red Anvil (Chain ID `31337`)
3. Usuario ingresa dirección destino y cantidad de MTK
4. Usuario confirma la transacción en MetaMask
5. UI muestra estado: pendiente → confirmado → error

### Configurar MetaMask para Anvil

Agregar red manual en MetaMask:
- Network name: `Anvil Local`
- RPC URL: `http://127.0.0.1:8545`
- Chain ID: `31337`
- Currency symbol: `ETH`

### ABI del contrato

Copiar el ABI generado desde `sc/out/MyToken.sol/MyToken.json` al frontend en `web/lib/MyToken.abi.json`.

### Diseño

Landing profesional con estilo moderno y oscuro:
- Paleta: fondo oscuro (`zinc-900`/`black`), acentos en púrpura o azul
- Tipografía clara y legible
- Responsive (mobile-first)
- Indicadores visuales de estado de transacción
