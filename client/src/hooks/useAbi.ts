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
      
      // Otherwise fetch from our backend API
      const [address, chainId] = abiKey.split("-");
      
      // Use our server-side proxy to fetch the ABI
      const apiUrl = `/api/contract-abi/${chainId ? parseInt(chainId) : 1}/${address}`;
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

// Helper to filter only function entries from an ABI
function filterFunctions(abi: any[]): AbiFunction[] {
  return abi.filter((item) => item.type === "function") as AbiFunction[];
}
