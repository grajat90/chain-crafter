import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AbiFunction } from "@/types";

interface UseAbiReturn {
  abi: AbiFunction[] | null;
  abiStatus: "idle" | "loading" | "success" | "error";
  loadAbi: (contractAddress: string, chainId?: number, customAbi?: any[]) => void;
  clearAbi: () => void;
}

export default function useAbi(): UseAbiReturn {
  const [abiKey, setAbiKey] = useState<string | null>(null);
  const [manualAbi, setManualAbi] = useState<AbiFunction[] | null>(null);
  
  const { data, status: queryStatus, refetch } = useQuery({
    queryKey: abiKey ? [abiKey] : ["no-abi-key"],
    queryFn: async () => {
      if (!abiKey) return null;
      
      // If we already have a manual ABI, use that
      if (manualAbi) return manualAbi;
      
      // Otherwise fetch from the API
      const [address, chainId] = abiKey.split("-");
      
      // Use Etherscan API or similar to fetch the ABI
      const apiUrl = getEtherscanApiUrl(address, chainId ? parseInt(chainId) : 1);
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      if (data.status === "1" && data.result) {
        try {
          const parsedAbi = JSON.parse(data.result);
          return filterFunctions(parsedAbi);
        } catch (error) {
          console.error("Failed to parse ABI", error);
          throw new Error("Invalid ABI format");
        }
      } else {
        throw new Error(data.message || "Failed to fetch ABI");
      }
    },
    enabled: !!abiKey && !manualAbi,
    retry: false
  });
  
  const loadAbi = (contractAddress: string, chainId?: number, customAbi?: any[]) => {
    if (customAbi) {
      setManualAbi(filterFunctions(customAbi));
      setAbiKey(`${contractAddress}-${chainId || 1}`);
    } else {
      setManualAbi(null);
      setAbiKey(`${contractAddress}-${chainId || 1}`);
      refetch();
    }
  };
  
  const clearAbi = () => {
    setAbiKey(null);
    setManualAbi(null);
  };
  
  return {
    abi: data || manualAbi,
    abiStatus: manualAbi 
      ? "success" 
      : queryStatus === "pending" 
        ? "loading" 
        : queryStatus === "success" 
          ? "success" 
          : queryStatus === "error" 
            ? "error" 
            : "idle",
    loadAbi,
    clearAbi
  };
}

// Helper function to get the appropriate Etherscan API URL based on chain ID
function getEtherscanApiUrl(address: string, chainId: number): string {
  let baseUrl = "https://api.etherscan.io";
  // Get the Etherscan API key from environment variables
  // In Vite, environment variables for the frontend must be prefixed with VITE_
  const apiKey = import.meta.env.VITE_ETHERSCAN_API_KEY || "";
  
  switch (chainId) {
    case 1: // Ethereum Mainnet
      baseUrl = "https://api.etherscan.io";
      break;
    case 137: // Polygon
      baseUrl = "https://api.polygonscan.com";
      break;
    case 42161: // Arbitrum
      baseUrl = "https://api.arbiscan.io";
      break;
    case 10: // Optimism
      baseUrl = "https://api-optimistic.etherscan.io";
      break;
    case 8453: // Base
      baseUrl = "https://api.basescan.org";
      break;
    default:
      baseUrl = "https://api.etherscan.io";
  }
  
  return `${baseUrl}/api?module=contract&action=getabi&address=${address}&apikey=${apiKey}`;
}

// Helper to filter only function entries from an ABI
function filterFunctions(abi: any[]): AbiFunction[] {
  return abi.filter((item) => item.type === "function") as AbiFunction[];
}
