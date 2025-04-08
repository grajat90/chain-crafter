import { useState } from "react";
import { 
  usePublicClient, 
  useWalletClient,
  useAccount
} from "wagmi";
import { 
  createPublicClient, 
  http, 
  parseAbiItem,
  encodeFunctionData,
  decodeFunctionResult,
  formatEther,
  formatUnits,
  parseAbi,
  parseEther
} from "viem";
import { 
  mainnet, 
  polygon, 
  optimism, 
  arbitrum, 
  base 
} from "viem/chains";
import { 
  AbiFunction, 
  RequestType, 
  AdvancedOptions,
  InteractionResult 
} from "@/types";

interface UseContractInteractionProps {
  contractAddress?: string;
  selectedMethod: AbiFunction | null;
  methodParams: Record<string, any>;
  requestType: RequestType;
  chainId?: number;
  advancedOptions: AdvancedOptions;
}

export default function useContractInteraction({
  contractAddress,
  selectedMethod,
  methodParams,
  requestType,
  chainId,
  advancedOptions
}: UseContractInteractionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  
  const getChainById = (id?: number) => {
    if (!id) return mainnet;
    
    switch (id) {
      case 1: return mainnet;
      case 137: return polygon;
      case 10: return optimism;
      case 42161: return arbitrum;
      case 8453: return base;
      default: return mainnet;
    }
  };
  
  const getChainName = (id?: number) => {
    if (!id) return "Ethereum Mainnet";
    
    switch (id) {
      case 1: return "Ethereum Mainnet";
      case 137: return "Polygon Mainnet";
      case 10: return "Optimism Mainnet";
      case 42161: return "Arbitrum Mainnet";
      case 8453: return "Base Mainnet";
      default: return `Chain ID ${id}`;
    }
  };
  
  const executeRequest = async (): Promise<InteractionResult> => {
    // Validate input parameters
    if (!contractAddress) {
      throw new Error("Contract address is required");
    }
    
    if (!selectedMethod) {
      throw new Error("No method selected. Please select a contract function to call");
    }
    
    if (!chainId) {
      throw new Error("Network not specified. Please select a blockchain network");
    }
    
    setIsLoading(true);
    
    try {
      // Get the client for the selected chain
      const chain = getChainById(chainId);
      const customClient = createPublicClient({
        chain,
        transport: http(),
        // Configure with performance and reliability settings
        pollingInterval: 4000,
        batch: {
          multicall: true,
        },
      });
      
      // Format and validate the parameters
      try {
        var formattedParams = formatMethodParams(selectedMethod, methodParams);
      } catch (paramError) {
        throw new Error(`Parameter error: ${paramError instanceof Error ? paramError.message : 'Invalid parameter format'}`);
      }
      
      // Create the request info for the result
      const requestInfo = {
        method: selectedMethod.name,
        contract: contractAddress,
        parameters: methodParams,
        network: getChainName(chainId),
        blockNumber: advancedOptions.blockNumber || "latest",
        value: selectedMethod.stateMutability === 'payable' && advancedOptions.value 
          ? advancedOptions.value 
          : undefined
      };
      
      // Execute based on request type with appropriate validation
      if (requestType === "read") {
        // No additional validation for read operations
        return await executeReadRequest(
          customClient, 
          contractAddress, 
          selectedMethod, 
          formattedParams, 
          requestInfo
        );
      } else if (requestType === "write") {
        // Validate wallet connection for write operations
        if (!walletClient) {
          throw new Error("Wallet not connected. Please connect your wallet to send transactions");
        }
        
        if (!address) {
          throw new Error("Wallet address not available. Please connect your wallet with an account");
        }
        
        // Check if the connected network matches the selected network
        const walletChainId = walletClient.chain?.id;
        if (walletChainId && walletChainId !== chainId) {
          throw new Error(`Network mismatch. Please switch your wallet to ${getChainName(chainId)} (wallet is connected to Chain ID: ${walletChainId})`);
        }
        
        // For payable functions, validate value if provided
        if (selectedMethod.stateMutability === 'payable' && advancedOptions.value) {
          try {
            // Try to parse the ETH value to ensure it's valid
            parseEther(advancedOptions.value);
          } catch (e) {
            throw new Error("Invalid ETH value for payable function. Please enter a valid number");
          }
        }
        
        return await executeWriteRequest(
          walletClient,
          customClient,
          contractAddress,
          selectedMethod,
          formattedParams,
          requestInfo
        );
      } else if (requestType === "simulate") {
        // Validate wallet connection for simulations
        if (!address) {
          throw new Error("Wallet not connected. Please connect your wallet to simulate transactions");
        }
        
        return await executeSimulateRequest(
          customClient,
          contractAddress,
          selectedMethod,
          formattedParams,
          requestInfo,
          advancedOptions.sender || address
        );
      } else {
        // Handle unknown request types
        throw new Error(`Unsupported operation type: ${requestType}`);
      }
    } catch (error) {
      console.error("Contract interaction error:", error);
      
      // Format error messages for common blockchain errors
      if (error instanceof Error) {
        const errorMessage = error.message;
        
        // Handle common viem/blockchain errors with clearer messages
        if (errorMessage.includes('insufficient funds')) {
          throw new Error("Insufficient funds in your wallet to complete this transaction");
        }
        
        if (errorMessage.includes('execution reverted')) {
          // Parse revert reason if available
          const revertMatch = errorMessage.match(/execution reverted: (.*?)(?:"|$)/);
          const revertReason = revertMatch ? revertMatch[1] : 'Contract execution reverted';
          throw new Error(`Transaction failed: ${revertReason}`);
        }
        
        if (errorMessage.includes('user rejected')) {
          throw new Error("Transaction was rejected in your wallet");
        }
        
        if (errorMessage.includes('gas required exceeds allowance')) {
          throw new Error("Transaction requires more gas than allowed. Try increasing the gas limit");
        }
        
        if (errorMessage.includes('nonce too low')) {
          throw new Error("Transaction nonce is too low. Your wallet may have pending transactions");
        }
        
        if (errorMessage.includes('already known')) {
          throw new Error("A similar transaction is already pending. Please wait for it to complete");
        }
        
        if (errorMessage.includes('cannot estimate gas')) {
          throw new Error("Cannot estimate gas for this transaction. The operation may fail or be invalid");
        }
      }
      
      // Rethrow the original error if it wasn't a specific case we handled
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  // Execute a read operation (call)
  const executeReadRequest = async (
    client: any,
    contractAddress: string,
    method: AbiFunction,
    params: any[],
    requestInfo: any
  ): Promise<InteractionResult> => {
    try {
      // Create the ABI for this specific function
      const functionAbi = parseAbi([
        `function ${method.name}(${method.inputs.map(input => `${input.type} ${input.name || ''}`).join(', ')}) ${
          method.outputs ? `returns (${method.outputs.map(output => output.type).join(', ')})` : ''
        }`
      ]);
      
      // Call the function
      const blockNumber = advancedOptions.blockNumber === "latest" 
        ? undefined 
        : advancedOptions.blockNumber ? BigInt(advancedOptions.blockNumber) : undefined;
      
      const result = await client.readContract({
        address: contractAddress as `0x${string}`,
        abi: functionAbi,
        functionName: method.name,
        args: params,
        blockNumber
      });
      
      // Try to decode the result for better visualization
      let decoded = undefined;
      if (method.outputs && method.outputs.length > 0) {
        if (method.outputs.length === 1 && result !== undefined) {
          // For simple returns like uint/int, format appropriately
          const output = method.outputs[0];
          if (output.type.includes('int') && typeof result === 'bigint') {
            if (output.type.includes('uint256') || output.type.includes('int256')) {
              decoded = {
                label: output.name || 'Value',
                value: formatUnits(result, 18) // Assume 18 decimals as default
              };
            } else {
              decoded = {
                label: output.name || 'Value',
                value: result.toString()
              };
            }
          } else if (output.type === 'address' && typeof result === 'string') {
            decoded = {
              label: output.name || 'Address',
              value: result
            };
          } else if (output.type === 'bool' && typeof result === 'boolean') {
            decoded = {
              label: output.name || 'Result',
              value: result ? 'True' : 'False'
            };
          }
        }
      }
      
      return {
        status: "success",
        data: result,
        decoded,
        requestInfo
      };
    } catch (error) {
      console.error("Read request error:", error);
      throw error;
    }
  };
  
  // Execute a write operation (transaction)
  const executeWriteRequest = async (
    walletClient: any,
    publicClient: any,
    contractAddress: string,
    method: AbiFunction,
    params: any[],
    requestInfo: any
  ): Promise<InteractionResult> => {
    try {
      // Create function ABI
      const functionAbi = parseAbi([
        `function ${method.name}(${method.inputs.map(input => `${input.type} ${input.name || ''}`).join(', ')}) ${
          method.outputs ? `returns (${method.outputs.map(output => output.type).join(', ')})` : ''
        }`
      ]);
      
      // Encode the function call
      const data = encodeFunctionData({
        abi: functionAbi,
        functionName: method.name,
        args: params
      });
      
      // Prepare transaction parameters
      const tx: any = {
        to: contractAddress as `0x${string}`,
        data,
        account: walletClient.account
      };
      
      // Add optional parameters if specified
      if (advancedOptions.gasLimit) {
        try {
          tx.gas = BigInt(advancedOptions.gasLimit);
        } catch (e) {
          console.warn('Invalid gas limit format, using default');
        }
      }
      
      if (advancedOptions.maxFeePerGas) {
        try {
          tx.maxFeePerGas = BigInt(advancedOptions.maxFeePerGas);
        } catch (e) {
          console.warn('Invalid gas price format, using default');
        }
      }
      
      // Add value for payable functions
      if (method.stateMutability === 'payable' && advancedOptions.value) {
        try {
          // Convert ETH to wei
          const valueInWei = parseEther(advancedOptions.value);
          tx.value = valueInWei;
          console.log(`Adding value: ${advancedOptions.value} ETH (${valueInWei} wei)`);
        } catch (e) {
          console.warn('Invalid ETH value format:', e);
          throw new Error('Invalid ETH value format. Please enter a valid number.');
        }
      }
      
      // Send the transaction
      const hash = await walletClient.sendTransaction(tx);
      
      // Wait for the transaction receipt
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      
      return {
        status: "success",
        hash,
        receipt,
        requestInfo
      };
    } catch (error) {
      console.error("Write request error:", error);
      throw error;
    }
  };
  
  // Execute a simulation (dry run of a write operation)
  const executeSimulateRequest = async (
    client: any,
    contractAddress: string,
    method: AbiFunction,
    params: any[],
    requestInfo: any,
    sender: string
  ): Promise<InteractionResult> => {
    try {
      // Create function ABI
      const functionAbi = parseAbi([
        `function ${method.name}(${method.inputs.map(input => `${input.type} ${input.name || ''}`).join(', ')}) ${
          method.outputs ? `returns (${method.outputs.map(output => output.type).join(', ')})` : ''
        }`
      ]);
      
      // Build simulation options
      const simulateOptions: any = {
        address: contractAddress as `0x${string}`,
        abi: functionAbi,
        functionName: method.name,
        args: params,
        account: sender as `0x${string}`
      };
      
      // Add ETH value for payable functions
      if (method.stateMutability === 'payable' && advancedOptions.value) {
        try {
          const valueInWei = parseEther(advancedOptions.value);
          simulateOptions.value = valueInWei;
          console.log(`Simulation with value: ${advancedOptions.value} ETH (${valueInWei} wei)`);
        } catch (e) {
          console.warn('Invalid ETH value format for simulation:', e);
        }
      }
      
      // Simulate the function call
      const result = await client.simulateContract(simulateOptions);
      
      return {
        status: "success",
        data: result,
        debug: {
          gas: result.gas?.toString(),
          result: result.result
        },
        requestInfo
      };
    } catch (error) {
      console.error("Simulate request error:", error);
      throw error;
    }
  };
  
  // Helper function to format method parameters based on their types
  const formatMethodParams = (method: AbiFunction, params: Record<string, any>): any[] => {
    return method.inputs.map((input, index) => {
      const value = params[input.name || input.type];
      
      // Handle empty values
      if (value === undefined || value === '') {
        if (input.type.includes('int')) return 0;
        if (input.type === 'bool') return false;
        if (input.type === 'address') return '0x0000000000000000000000000000000000000000';
        if (input.type.includes('[]')) return [];
        return null;
      }
      
      // Special formatting for known types
      if (input.type.includes('int')) {
        // Try to parse as bigint if it's a numeric type
        try {
          return BigInt(value);
        } catch (e) {
          return 0;
        }
      }
      
      if (input.type === 'bool') {
        return value === 'true' || value === true;
      }
      
      // Handle arrays if the value is a JSON string
      if (input.type.includes('[]')) {
        try {
          if (typeof value === 'string') {
            return JSON.parse(value);
          }
          return value;
        } catch (e) {
          return [];
        }
      }
      
      // Handle tuples if the value is a JSON string
      if (input.type.includes('tuple')) {
        try {
          if (typeof value === 'string') {
            return JSON.parse(value);
          }
          return value;
        } catch (e) {
          return {};
        }
      }
      
      return value;
    });
  };
  
  return {
    executeRequest,
    isLoading
  };
}
