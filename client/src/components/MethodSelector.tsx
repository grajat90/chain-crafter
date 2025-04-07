import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator"; 
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAbi from "@/hooks/useAbi";
import { RequestType, AbiFunction, AbiInputParameter } from "@/types";
import { ethers } from "ethers";

interface MethodSelectorProps {
  contractAddress: string;
  selectedMethod: AbiFunction | null;
  setSelectedMethod: (method: AbiFunction | null) => void;
  methodParams: Record<string, any>;
  setMethodParams: (params: Record<string, any>) => void;
  requestType: RequestType;
}

export default function MethodSelector({
  contractAddress,
  selectedMethod,
  setSelectedMethod,
  methodParams,
  setMethodParams,
  requestType
}: MethodSelectorProps) {
  const { abi, abiStatus } = useAbi();
  const [methods, setMethods] = useState<AbiFunction[]>([]);
  
  // Filter methods based on the request type
  useEffect(() => {
    if (!abi) {
      setMethods([]);
      return;
    }
    
    const filteredMethods = abi.filter((item): item is AbiFunction => {
      if (item.type !== 'function') return false;
      
      switch (requestType) {
        case "read":
          return item.stateMutability === 'view' || item.stateMutability === 'pure';
        case "write":
          return item.stateMutability === 'nonpayable' || item.stateMutability === 'payable';
        case "simulate":
          return item.stateMutability === 'nonpayable' || item.stateMutability === 'payable';
        default:
          return true;
      }
    });
    
    setMethods(filteredMethods);
    
    // Clear selected method if it doesn't match the new request type
    if (selectedMethod && !filteredMethods.some(m => m.name === selectedMethod.name)) {
      setSelectedMethod(null);
      setMethodParams({});
    }
  }, [abi, requestType, selectedMethod]);
  
  // Reset params when method changes
  useEffect(() => {
    if (selectedMethod) {
      const newParams: Record<string, any> = {};
      selectedMethod.inputs.forEach(input => {
        newParams[input.name || input.type] = '';
      });
      setMethodParams(newParams);
    } else {
      setMethodParams({});
    }
  }, [selectedMethod]);
  
  // Handle param change
  const handleParamChange = (paramName: string, value: string) => {
    setMethodParams(prev => ({
      ...prev,
      [paramName]: value
    }));
  };
  
  if (!contractAddress || abiStatus !== "success") {
    return (
      <div className="mb-6 border border-gray-800 rounded-lg p-4 text-center text-gray-400">
        {!contractAddress ? (
          <p>Enter a contract address to view methods</p>
        ) : (
          <p>Load a contract ABI to view available methods</p>
        )}
      </div>
    );
  }
  
  return (
    <div className="mb-6 border border-gray-800 rounded-lg overflow-hidden">
      <div className="flex">
        {/* Method Categories */}
        <div className="w-1/3 bg-muted border-r border-gray-800 max-h-80 overflow-y-auto">
          {methods.length === 0 ? (
            <div className="p-4 text-gray-400 text-sm">
              No {requestType} methods found
            </div>
          ) : (
            methods.map((method) => (
              <div
                key={`${method.name}-${method.inputs.map(i => i.type).join('-')}`}
                className={cn(
                  "method-tab p-3 border-b border-gray-800 cursor-pointer hover:bg-gray-800 transition-all",
                  selectedMethod?.name === method.name && "active"
                )}
                onClick={() => setSelectedMethod(method)}
              >
                <div className="font-medium">{method.name}</div>
                <div className="text-xs text-gray-400">
                  {method.stateMutability === 'view' || method.stateMutability === 'pure' 
                    ? 'View' 
                    : 'Write'} 
                  {method.outputs && method.outputs.length > 0 && 
                    ` returns (${method.outputs.map(o => o.type).join(', ')})`}
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Method Params */}
        <div className="w-2/3 p-4 max-h-80 overflow-y-auto">
          {selectedMethod ? (
            <>
              <h3 className="font-medium mb-3 text-primary-300">{selectedMethod.name}</h3>
              
              {/* Function description (if available from NatSpec) */}
              {selectedMethod.description && (
                <div className="text-sm text-gray-400 mb-4">
                  {selectedMethod.description}
                </div>
              )}
              
              {/* Parameter Inputs */}
              <div className="space-y-3">
                {selectedMethod.inputs.length === 0 ? (
                  <div className="text-sm text-gray-400">No parameters required</div>
                ) : (
                  selectedMethod.inputs.map((input, index) => (
                    <div key={`${input.name || input.type}-${index}`}>
                      <Label className="text-gray-300 mb-1 block text-sm">
                        {input.name || `param${index}`}{" "}
                        <span className="text-gray-500">({input.type})</span>
                      </Label>
                      <ParameterInput 
                        input={input} 
                        value={methodParams[input.name || input.type] || ''}
                        onChange={(value) => handleParamChange(input.name || input.type, value)}
                      />
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              <p>Select a method from the list</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ParameterInputProps {
  input: AbiInputParameter;
  value: string;
  onChange: (value: string) => void;
}

function ParameterInput({ input, value, onChange }: ParameterInputProps) {
  // Determine placeholder based on parameter type
  const getPlaceholder = (type: string) => {
    if (type.includes('address')) return '0x...';
    if (type.includes('uint') || type.includes('int')) return '0';
    if (type.includes('bool')) return 'true or false';
    if (type.includes('bytes')) return '0x...';
    if (type.includes('string')) return 'text...';
    return '';
  };
  
  // Determine if the input is a complex type (like array or tuple)
  const isComplexType = 
    input.type.includes('[') || 
    input.type.includes('tuple') ||
    input.components?.length > 0;
  
  if (isComplexType) {
    return (
      <textarea 
        placeholder={`Enter ${input.type} as JSON`}
        className="w-full bg-muted border border-gray-700 rounded-lg py-2 px-4 text-white h-24 input-focus-effect font-mono text-xs"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  
  return (
    <Input
      type="text"
      placeholder={getPlaceholder(input.type)}
      className="w-full bg-muted border border-gray-700 input-focus-effect"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
