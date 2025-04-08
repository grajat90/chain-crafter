import { useState } from "react";
import RequestTypeTabs from "./RequestTypeTabs";
import NetworkSelector from "./NetworkSelector";
import ContractConfig from "./ContractConfig";
import MethodSelector from "./MethodSelector";
import AdvancedSettings from "./AdvancedSettings";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Chain } from "@/lib/chains";
import { useToast } from "@/hooks/use-toast";
import { 
  AbiFunction, 
  RequestType, 
  AdvancedOptions,
  InteractionResult 
} from "@/types";

interface ContractInteractionPanelProps {
  requestType: RequestType;
  setRequestType: (type: RequestType) => void;
  onExecute: (result: InteractionResult) => void;
  setIsLoading: (loading: boolean) => void;
}

export default function ContractInteractionPanel({
  requestType,
  setRequestType,
  onExecute,
  setIsLoading
}: ContractInteractionPanelProps) {
  const { toast } = useToast();
  // Mock wallet connection for now
  const connectedWallet = undefined;
  const isConnected = false;
  
  const [selectedNetwork, setSelectedNetwork] = useState<Chain | null>(null);
  const [contractAddress, setContractAddress] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<AbiFunction | null>(null);
  const [methodParams, setMethodParams] = useState<Record<string, any>>({});
  const [advancedOptions, setAdvancedOptions] = useState<AdvancedOptions>({
    blockNumber: undefined,
    gasLimit: undefined,
    sender: undefined,
    maxFeePerGas: undefined
  });
  
  const [isLoading, setIsExecuting] = useState(false);
  
  const handleExecute = async () => {
    if (!selectedNetwork) {
      toast({
        title: "Network Required",
        description: "Please select a network to continue",
        variant: "destructive"
      });
      return;
    }
    
    if (!contractAddress) {
      toast({
        title: "Contract Address Required",
        description: "Please enter a contract address",
        variant: "destructive"
      });
      return;
    }
    
    if (!selectedMethod) {
      toast({
        title: "Method Required",
        description: "Please select a contract method",
        variant: "destructive"
      });
      return;
    }
    
    if (requestType !== "read") {
      toast({
        title: "Wallet Connection Required",
        description: "Please connect your wallet to execute this operation (currently mocked)",
        variant: "destructive"
      });
      return;
    }
    
    setIsLoading(true);
    setIsExecuting(true);
    
    try {
      // For now, let's create a mock result
      setTimeout(() => {
        const mockResult: InteractionResult = {
          status: "success",
          data: Math.random() < 0.5 ? "0x1234" : BigInt(123456789),
          decoded: {
            label: "Result",
            value: "0.123456789"
          },
          requestInfo: {
            method: selectedMethod?.name || "",
            contract: contractAddress,
            parameters: methodParams,
            network: selectedNetwork?.name || "",
            blockNumber: advancedOptions.blockNumber || "latest"
          }
        };
        
        onExecute(mockResult);
        setIsExecuting(false);
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      toast({
        title: "Execution Failed",
        description: errorMessage,
        variant: "destructive"
      });
      
      onExecute({
        status: "error",
        error: errorMessage,
        requestInfo: {
          method: selectedMethod?.name || "",
          contract: contractAddress,
          parameters: methodParams,
          network: selectedNetwork?.name || "",
          blockNumber: advancedOptions.blockNumber || "latest"
        }
      });
      
      setIsExecuting(false);
      setIsLoading(false);
    }
  };
  
  return (
    <div className="xl:col-span-7">
      <Card className="border-gray-800">
        <CardContent className="p-4">
          <RequestTypeTabs 
            requestType={requestType} 
            setRequestType={setRequestType} 
          />
          
          <NetworkSelector 
            selectedNetwork={selectedNetwork} 
            setSelectedNetwork={setSelectedNetwork} 
          />
          
          <ContractConfig 
            contractAddress={contractAddress}
            setContractAddress={setContractAddress}
            selectedNetwork={selectedNetwork}
          />
          
          <MethodSelector 
            contractAddress={contractAddress}
            selectedMethod={selectedMethod}
            setSelectedMethod={setSelectedMethod}
            methodParams={methodParams}
            setMethodParams={setMethodParams}
            requestType={requestType}
          />
          
          <AdvancedSettings 
            options={advancedOptions}
            setOptions={setAdvancedOptions}
            connectedWallet={connectedWallet}
            isConnected={isConnected}
          />
          
          <div className="text-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={handleExecute}
                disabled={isLoading}
                className="bg-gradient-to-r from-primary to-accent hover:from-primary-600 hover:to-accent-600 text-white font-medium py-3 px-8 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 mx-auto shadow-lg shadow-primary/20"
              >
                {isLoading ? (
                  <>
                    <i className="ri-loader-4-line animate-spin text-xl mr-2"></i>
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <i className="ri-play-circle-line text-xl mr-2"></i>
                    <span>Execute Request</span>
                  </>
                )}
              </Button>
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
