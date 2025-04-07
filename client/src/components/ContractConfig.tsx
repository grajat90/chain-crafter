import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger 
} from "@/components/ui/popover";
import { motion } from "framer-motion";
import { Chain } from "@/lib/chains";
import { getPopularContracts } from "@/lib/popularContracts";
import { isAddress } from "viem";
import useAbi from "@/hooks/useAbi";
import { AbiSource } from "@/types";

interface ContractConfigProps {
  contractAddress: string;
  setContractAddress: (address: string) => void;
  selectedNetwork: Chain | null;
}

export default function ContractConfig({
  contractAddress,
  setContractAddress,
  selectedNetwork
}: ContractConfigProps) {
  const [popularContractsOpen, setPopularContractsOpen] = useState(false);
  const [popularContracts, setPopularContracts] = useState<{ name: string; address: string }[]>([]);
  const [abiSource, setAbiSource] = useState<AbiSource>("fetch");
  const [abiFile, setAbiFile] = useState<File | null>(null);
  const [abiJson, setAbiJson] = useState<string>("");
  
  const { loadAbi, abiStatus, clearAbi } = useAbi();
  
  // Update popular contracts when network changes
  useEffect(() => {
    if (selectedNetwork) {
      const contracts = getPopularContracts(selectedNetwork.id);
      setPopularContracts(contracts);
    } else {
      setPopularContracts([]);
    }
  }, [selectedNetwork]);
  
  useEffect(() => {
    if (contractAddress && isAddress(contractAddress) && abiSource === "fetch") {
      loadAbi(contractAddress, selectedNetwork?.id);
    } else {
      clearAbi();
    }
  }, [contractAddress, selectedNetwork, abiSource]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setAbiFile(file);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          try {
            const json = JSON.parse(event.target.result as string);
            loadAbi(contractAddress, selectedNetwork?.id, json);
          } catch (error) {
            console.error("Invalid ABI JSON file", error);
          }
        }
      };
      reader.readAsText(file);
    }
  };
  
  const handleAbiJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAbiJson(e.target.value);
    
    try {
      const json = JSON.parse(e.target.value);
      loadAbi(contractAddress, selectedNetwork?.id, json);
    } catch (error) {
      // Invalid JSON, ignore
    }
  };
  
  return (
    <div className="mb-6 space-y-4">
      {/* Contract Address */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label htmlFor="contract-address" className="text-gray-300 text-sm font-medium">
            Contract Address
          </label>
          
          {selectedNetwork && (
            <Popover open={popularContractsOpen} onOpenChange={setPopularContractsOpen}>
              <PopoverTrigger asChild>
                <Button 
                  variant="link" 
                  className="h-auto p-0 text-xs text-primary hover:text-primary-300 flex items-center gap-1"
                >
                  <i className="ri-star-line"></i> Popular Contracts
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-0 bg-card border border-border">
                <div className="p-2 border-b border-gray-700">
                  <div className="text-xs text-gray-400 mb-1">
                    {selectedNetwork.name} Popular Contracts
                  </div>
                  {popularContracts.map((contract) => (
                    <div 
                      key={contract.address}
                      className="hover:bg-muted rounded p-2 cursor-pointer text-xs"
                      onClick={() => {
                        setContractAddress(contract.address);
                        setPopularContractsOpen(false);
                      }}
                    >
                      <div className="font-medium">{contract.name}</div>
                      <div className="text-gray-400 text-xs truncate">
                        {contract.address}
                      </div>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>
        <div className="relative">
          <Input
            id="contract-address"
            type="text"
            value={contractAddress}
            onChange={(e) => setContractAddress(e.target.value)}
            className="bg-muted border-gray-700 input-focus-effect"
            placeholder="0x..."
          />
          <button 
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary transition-colors"
            onClick={() => {/* Implement etherscan lookup */}}
          >
            <i className="ri-search-line"></i>
          </button>
        </div>
      </div>

      {/* ABI Source */}
      <div>
        <label className="text-gray-300 mb-2 block text-sm font-medium">ABI Source</label>
        <div className="flex mb-2 bg-muted rounded-lg p-1">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "flex-1 py-2 rounded-md flex justify-center items-center text-sm",
              abiSource === "fetch" ? "bg-primary text-white" : "text-gray-300 hover:text-white hover:bg-gray-700"
            )}
            onClick={() => setAbiSource("fetch")}
          >
            <i className="ri-download-cloud-line mr-1"></i> Fetch ABI
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "flex-1 py-2 rounded-md flex justify-center items-center text-sm",
              abiSource === "file" ? "bg-primary text-white" : "text-gray-300 hover:text-white hover:bg-gray-700"
            )}
            onClick={() => setAbiSource("file")}
          >
            <i className="ri-file-upload-line mr-1"></i> Upload File
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
              "flex-1 py-2 rounded-md flex justify-center items-center text-sm",
              abiSource === "json" ? "bg-primary text-white" : "text-gray-300 hover:text-white hover:bg-gray-700"
            )}
            onClick={() => setAbiSource("json")}
          >
            <i className="ri-code-line mr-1"></i> Paste JSON
          </motion.button>
        </div>
        
        {/* File Upload */}
        {abiSource === "file" && (
          <div className="mt-2">
            <Input 
              type="file" 
              accept=".json"
              onChange={handleFileChange}
              className="bg-muted border-gray-700"
            />
            {abiFile && (
              <div className="text-xs text-accent mt-1">
                <i className="ri-information-line"></i> Loaded ABI from file: {abiFile.name}
              </div>
            )}
          </div>
        )}
        
        {/* JSON Input */}
        {abiSource === "json" && (
          <div className="mt-2">
            <textarea
              placeholder="Paste ABI JSON here..."
              className="w-full bg-muted border border-gray-700 rounded-lg py-2 px-4 text-white h-24 input-focus-effect font-mono text-xs"
              value={abiJson}
              onChange={handleAbiJsonChange}
            ></textarea>
          </div>
        )}
        
        {/* ABI Status */}
        {abiStatus === "success" && (
          <div className="text-xs text-accent animate-pulse mt-1">
            <i className="ri-information-line"></i> ABI loaded successfully!
          </div>
        )}
        
        {abiStatus === "loading" && (
          <div className="text-xs text-primary animate-pulse mt-1">
            <i className="ri-loader-4-line animate-spin"></i> Loading ABI...
          </div>
        )}
        
        {abiStatus === "error" && (
          <div className="text-xs text-secondary mt-1">
            <i className="ri-error-warning-line"></i> Failed to load ABI. Please check the contract address or try another source.
          </div>
        )}
      </div>
    </div>
  );
}

// Helper function for conditionally joining classes
function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}
