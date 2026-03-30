# Requerimientos — Token Transfer DApp

## 1. Smart Contract (ERC20)

### RF-01 — Contrato ERC20 estándar
- Crear un contrato `MyToken.sol` en `sc/src/` que implemente el estándar ERC20
- Usar la librería OpenZeppelin (`@openzeppelin/contracts`)
- Nombre del token: `MyToken`
- Símbolo: `MTK`
- Decimales: 18 (por defecto ERC20)
- Supply inicial: 1,000,000 MTK acuñados a la dirección del deployer

### RF-02 — Script de despliegue
- Crear `sc/script/MyToken.s.sol` con un script Foundry (`Script`)
- El script debe desplegar `MyToken` y emitir la dirección del contrato desplegado
- Compatible con `--broadcast` para despliegue real en Anvil

### RF-03 — Red local Anvil
- El contrato debe poder desplegarse en Anvil (`http://127.0.0.1:8545`, Chain ID `31337`)
- Usar la clave privada por defecto de Anvil para el despliegue

### RF-04 — Tests del contrato
- Crear `sc/test/MyToken.t.sol` con tests básicos:
  - El deployer recibe el supply inicial
  - Transferencia entre cuentas funciona correctamente
  - Transferencia sin saldo suficiente revierte

---

## 2. Frontend Web (Next.js)

### RF-05 — Landing profesional
- La página principal (`app/page.tsx`) debe ser una landing de presentación del servicio
- Secciones requeridas:
  - **Hero**: título, descripción del servicio de transferencia de tokens y botón CTA
  - **Características**: al menos 3 puntos destacados del servicio
  - **Transferencia**: formulario funcional para transferir tokens
  - **Footer**: información básica del proyecto

### RF-06 — Conexión con MetaMask
- Botón "Conectar Wallet" que solicita acceso a MetaMask (`eth_requestAccounts`)
- Si MetaMask no está instalado, mostrar mensaje informativo
- Mostrar la dirección conectada (abreviada) una vez conectada
- Botón para desconectar la wallet

### RF-07 — Cambio automático de red
- Al conectar, detectar si MetaMask está en la red Anvil (Chain ID `31337`)
- Si no lo está, solicitar automáticamente el cambio de red (`wallet_switchEthereumChain`)
- Si la red Anvil no está configurada, agregarla automáticamente (`wallet_addEthereumChain`)

### RF-08 — Transferencia de tokens
- Formulario con los campos:
  - Dirección destino (validar formato de address Ethereum)
  - Cantidad de MTK a transferir
- Botón "Transferir" que invoca `transfer(address, uint256)` del contrato ERC20
- Mostrar balance del usuario conectado en MTK

### RF-09 — Estados de la transacción
- Indicadores visuales para cada estado:
  - **Pendiente**: spinner o animación mientras se confirma
  - **Confirmado**: mensaje de éxito con hash de la transacción
  - **Error**: mensaje de error descriptivo (fondos insuficientes, usuario rechazó, etc.)

### RF-10 — Integración ABI
- El ABI del contrato debe estar disponible en `web/lib/MyToken.abi.json`
- La dirección del contrato desplegado debe estar en una variable de entorno `NEXT_PUBLIC_CONTRACT_ADDRESS`

---

## 3. Diseño y UX

### RF-11 — Diseño responsive
- La aplicación debe ser usable en móvil, tablet y escritorio
- Diseño mobile-first con Tailwind CSS

### RF-12 — Estética profesional
- Paleta oscura: fondo `zinc-900` o `black`, acentos en púrpura o azul eléctrico
- Tipografía limpia y legible
- Componentes con bordes redondeados, sombras suaves y transiciones

---

## 4. Requerimientos no funcionales

### RNF-01 — Tecnologías
| Capa | Tecnología |
|------|-----------|
| Smart contracts | Solidity ^0.8.20, Foundry |
| Librería contratos | OpenZeppelin Contracts |
| Frontend | Next.js 16, React 19, TypeScript |
| Estilos | Tailwind CSS 4 |
| Web3 | ethers.js v6 |
| Wallet | MetaMask |
| Red local | Anvil (Foundry) |

### RNF-02 — Entorno de desarrollo
- Node.js >= 18
- Foundry instalado (`forge`, `anvil`, `cast`)
- MetaMask instalado en el navegador

### RNF-03 — Variables de entorno
- `NEXT_PUBLIC_CONTRACT_ADDRESS`: dirección del contrato `MyToken` desplegado
- `NEXT_PUBLIC_RPC_URL`: URL del nodo (por defecto `http://127.0.0.1:8545`)
