import { ethers } from "ethers";
import MyTokenABI from "./MyToken.abi.json";

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

export const CHAIN_ID = 81234;
export const CHAIN_ID_HEX = "0x13d52";
export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ?? "https://besu1.proyectos.codecrypto.academy";
export const CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";

export const ANVIL_NETWORK = {
  chainId: CHAIN_ID_HEX,
  chainName: "Besu Codecrypto",
  rpcUrls: [RPC_URL],
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
};

export function getProvider(): ethers.BrowserProvider {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask no está instalado");
  }
  return new ethers.BrowserProvider(
    window.ethereum as ethers.Eip1193Provider
  );
}

export async function getContract(
  withSigner = false
): Promise<ethers.Contract> {
  const provider = getProvider();
  const signerOrProvider = withSigner
    ? await provider.getSigner()
    : provider;
  return new ethers.Contract(CONTRACT_ADDRESS, MyTokenABI, signerOrProvider);
}
