import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Copy, Check, Code, ExternalLink, Activity, Eye, Pencil, 
  Play, ArrowDown, ChevronDown, Zap, AlertCircle, Loader2,
  Radio, RefreshCcw
} from "lucide-react";

import AbiInput from "@/components/AbiInput";
import DynamicFunctionParameters from "@/components/DynamicFunctionParameters";
import WalletConnectButton from "@/components/WalletConnectButton";

import useAbi from "@/hooks/useAbi";
import useContractInteraction from "@/hooks/useContractInteraction";
import { RequestType, AbiFunction, InteractionResult, Chain } from "@/types";

// Chain mappings (until we implement wagmi/viem)
const chainMappings: Record<string, { id: number, color: string }> = {
  'ethereum': { id: 1, color: 'hsl(var(--ethereum))' },
  'polygon': { id: 137, color: 'hsl(var(--polygon))' },
  'optimism': { id: 10, color: 'hsl(var(--optimism))' },
  'arbitrum': { id: 42161, color: 'hsl(var(--arbitrum))' },
  'base': { id: 8453, color: 'hsl(var(--base))' },
};

export default function SimplePage() {
  const { toast } = useToast();
  const [contractAddress, setContractAddress] = useState<string>('');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('ethereum');
  const [activeTab, setActiveTab] = useState<RequestType>('read');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [copying, setCopying] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<AbiFunction | null>(null);
  const [methodParams, setMethodParams] = useState<Record<string, any>>({});
  const [autoFetch, setAutoFetch] = useState<boolean>(true);
  const [result, setResult] = useState<InteractionResult | null>(null);
  const [executionLoading, setExecutionLoading] = useState<boolean>(false);
  
  // Custom settings
  const [blockNumber, setBlockNumber] = useState<string>('');
  const [gasLimit, setGasLimit] = useState<string>('');
  const [customSender, setCustomSender] = useState<string>('');
  const [gasPrice, setGasPrice] = useState<string>('');
  const [ethValue, setEthValue] = useState<string>('');
  
  // Using our hooks
  const { abi, abiStatus, loadAbi, clearAbi } = useAbi();
  
  // Network options
  const networks = [
    { id: 'ethereum', name: 'Ethereum' },
    { id: 'polygon', name: 'Polygon' },
    { id: 'optimism', name: 'Optimism' },
    { id: 'arbitrum', name: 'Arbitrum' },
    { id: 'base', name: 'Base' },
  ];
  
  // Load ABI when contract address changes (if auto-fetch is enabled)
  useEffect(() => {
    if (contractAddress && autoFetch) {
      loadAbi(contractAddress, chainMappings[selectedNetwork]?.id || 1);
    }
  }, [contractAddress, selectedNetwork, autoFetch]);
  
  // Reset selected method when ABI changes
  useEffect(() => {
    setSelectedMethod(null);
  }, [abi]);
  
  const handleNetworkChange = (networkId: string) => {
    setSelectedNetwork(networkId);
    
    // Reset selected method and parameters when changing networks
    setSelectedMethod(null);
    setMethodParams({});
    
    // Reload ABI for the new network if we have a contract address
    if (contractAddress && autoFetch) {
      // Clear any previous results
      setResult(null);
      // Load ABI for the new network
      loadAbi(contractAddress, chainMappings[networkId]?.id || 1);
    }
  };
  
  const handleCopyClick = () => {
    if (result) {
      try {
        // Create a temporary textarea element
        const textarea = document.createElement('textarea');
        textarea.value = JSON.stringify(result, null, 2);
        
        // Make the textarea hidden but part of the document
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        
        // Select and copy the text
        textarea.select();
        document.execCommand('copy');
        
        // Clean up
        document.body.removeChild(textarea);
        
        // Visual feedback
        setCopying(true);
        toast({
          title: "Copied to clipboard",
          description: "The result has been copied to your clipboard.",
        });
        setTimeout(() => setCopying(false), 2000);
      } catch (error) {
        toast({
          title: "Copy failed",
          description: "Could not copy to clipboard.",
          variant: "destructive",
        });
      }
    }
  };
  
  const loadContract = () => {
    if (!contractAddress) {
      toast({
        title: "Address required",
        description: "Please enter a contract address.",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Loading contract...",
      description: `Fetching ABI for contract: ${contractAddress.substring(0, 6)}...${contractAddress.substring(contractAddress.length - 4)}`,
    });
    
    try {
      loadAbi(contractAddress, chainMappings[selectedNetwork]?.id || 1);
    } catch (error) {
      toast({
        title: "Error loading ABI",
        description: "Failed to fetch contract ABI. Try pasting it manually.",
        variant: "destructive",
      });
    }
  };
  
  const handleAbiSubmit = (customAbi: any[]) => {
    if (contractAddress) {
      loadAbi(contractAddress, chainMappings[selectedNetwork]?.id || 1, customAbi);
    } else {
      toast({
        title: "Address required",
        description: "Please enter a contract address before loading an ABI.",
        variant: "destructive",
      });
    }
  };
  
  const handleMethodChange = (value: string) => {
    if (!abi) return;
    
    const method = abi.find(m => m.name === value) || null;
    setSelectedMethod(method);
  };
  
  // Import useContractInteraction hook
  const { executeRequest } = useContractInteraction({
    contractAddress,
    selectedMethod,
    methodParams,
    requestType: activeTab,
    chainId: chainMappings[selectedNetwork]?.id,
    advancedOptions: {
      blockNumber,
      gasLimit,
      sender: customSender,
      maxFeePerGas: gasPrice,
      value: ethValue // Include ETH value for payable functions
    }
  });

  const executeQuery = async () => {
    if (!selectedMethod || !contractAddress) return;
    
    setExecutionLoading(true);
    setResult(null);
    
    try {
      // Execute the real contract interaction
      const result = await executeRequest();
      
      // Set the result
      setResult(result);
      
      toast({
        title: "Query executed successfully",
        description: `Function "${selectedMethod.name}" was called.`,
      });
    } catch (error) {
      console.error("Contract execution error:", error);
      
      // Create error result
      setResult({
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error occurred",
        requestInfo: {
          method: selectedMethod?.name,
          contract: contractAddress,
          parameters: methodParams,
          network: selectedNetwork,
          blockNumber: blockNumber || 'latest',
          value: selectedMethod?.stateMutability === 'payable' ? ethValue : undefined
        }
      });
      
      toast({
        title: "Error executing query",
        description: error instanceof Error ? error.message : "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setExecutionLoading(false);
    }
  };
  
  // Format JSON for display
  const formatJson = (data: any) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch (e) {
      return String(data);
    }
  };
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Zap className="text-primary h-5 w-5" />
            <h1 className="text-xl font-bold text-foreground">Smart Contract Explorer</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-muted/50 py-1 px-2 rounded-full">
              <div className="w-2 h-2 rounded-full" style={{ background: chainMappings[selectedNetwork]?.color }}></div>
              <span className="text-sm capitalize">{selectedNetwork}</span>
            </div>
            <WalletConnectButton />
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr,1fr] gap-8">
            {/* Left Panel */}
            <div>
              {/* Action Tabs */}
              <Tabs 
                defaultValue="read" 
                value={activeTab} 
                onValueChange={(v) => setActiveTab(v as RequestType)} 
                className="mb-6"
              >
                <TabsList className="grid grid-cols-3 mb-6">
                  <TabsTrigger value="read" className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>Read</span>
                  </TabsTrigger>
                  <TabsTrigger value="write" className="flex items-center gap-1">
                    <Pencil className="h-4 w-4" />
                    <span>Write</span>
                  </TabsTrigger>
                  <TabsTrigger value="simulate" className="flex items-center gap-1">
                    <Play className="h-4 w-4" />
                    <span>Simulate</span>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              
              {/* Network Selection */}
              <div className="space-y-1.5 mb-6">
                <label className="text-sm font-medium">Network</label>
                <div className="flex flex-wrap gap-2">
                  {networks.map(network => (
                    <Button
                      key={network.id}
                      variant={selectedNetwork === network.id ? "default" : "outline"}
                      size="sm"
                      className={`h-8 px-3 ${selectedNetwork === network.id ? "" : "border-muted-foreground/30"}`}
                      style={{ 
                        background: selectedNetwork === network.id 
                          ? chainMappings[network.id]?.color 
                          : 'transparent' 
                      }}
                      onClick={() => handleNetworkChange(network.id)}
                    >
                      {network.name}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Contract Address */}
              <div className="space-y-1.5 mb-6">
                <label className="text-sm font-medium">Contract Address</label>
                <div className="relative">
                  <Input 
                    placeholder="0x..." 
                    value={contractAddress}
                    onChange={(e) => {
                      const newAddress = e.target.value;
                      setContractAddress(newAddress);
                      
                      // Reset method and params when changing address
                      setSelectedMethod(null);
                      setMethodParams({});
                      setResult(null);
                    }}
                    className="font-mono pr-10"
                  />
                  {contractAddress && (
                    <Button 
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                      onClick={() => {
                        setContractAddress('');
                        clearAbi();
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path>
                      </svg>
                    </Button>
                  )}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <Button 
                    className="text-xs"
                    variant="default"
                    size="sm"
                    onClick={loadContract}
                  >
                    {abiStatus === 'loading' ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        <span>Loading...</span>
                      </>
                    ) : (
                      'Load Contract'
                    )}
                  </Button>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Auto-fetch</span>
                      <Switch 
                        id="auto-fetch" 
                        checked={autoFetch} 
                        onCheckedChange={setAutoFetch} 
                      />
                    </div>
                    
                    <AbiInput onAbiSubmit={handleAbiSubmit} />
                  </div>
                </div>
              </div>
              
              {/* ABI Status */}
              {abiStatus === 'error' && (
                <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium">Error loading ABI</p>
                    <p className="text-destructive/80 text-xs mt-1">
                      The ABI could not be auto-fetched. You can paste it manually using the "Input ABI" button.
                    </p>
                  </div>
                </div>
              )}
              
              {abiStatus === 'success' && abi && (
                <>
                  {/* Function Selection */}
                  <div className="space-y-1.5 mb-6">
                    <label className="text-sm font-medium">Select Function</label>
                    <Select onValueChange={handleMethodChange} value={selectedMethod?.name}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a function..." />
                      </SelectTrigger>
                      <SelectContent>
                        {abi
                          .filter(method => 
                            (activeTab === 'read' && (method.stateMutability === 'view' || method.stateMutability === 'pure')) ||
                            (activeTab === 'write' && (method.stateMutability === 'nonpayable' || method.stateMutability === 'payable')) ||
                            (activeTab === 'simulate' && (method.stateMutability === 'nonpayable' || method.stateMutability === 'payable'))
                          )
                          .map(method => (
                            <SelectItem key={method.name} value={method.name}>
                              {method.name}
                              <span className="ml-2 text-xs text-muted-foreground">
                                ({method.stateMutability})
                              </span>
                            </SelectItem>
                          ))
                        }
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* Advanced Settings */}
                  <div className="mb-6">
                    <Button 
                      variant="ghost" 
                      className="flex w-full justify-between items-center px-2 py-1 h-auto"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                      <span className="font-medium">Advanced Settings</span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'transform rotate-180' : ''}`} />
                    </Button>
                    
                    {showAdvanced && (
                      <div className="animate-in fade-in-50 slide-in-from-top-5 duration-300 mt-3 space-y-3 rounded-md border p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <Label htmlFor="blockNumber" className="text-xs">Block Number</Label>
                            <Input 
                              id="blockNumber" 
                              placeholder="latest" 
                              className="h-9 text-sm font-mono"
                              value={blockNumber}
                              onChange={(e) => setBlockNumber(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor="gasLimit" className="text-xs">Gas Limit</Label>
                            <Input 
                              id="gasLimit" 
                              placeholder="auto" 
                              className="h-9 text-sm font-mono"
                              value={gasLimit}
                              onChange={(e) => setGasLimit(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="customSender" className="text-xs">Custom Sender</Label>
                          <Input 
                            id="customSender" 
                            placeholder="0x..." 
                            className="h-9 text-sm font-mono"
                            value={customSender}
                            onChange={(e) => setCustomSender(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="gasPrice" className="text-xs">Gas Price (gwei)</Label>
                          <Input 
                            id="gasPrice" 
                            placeholder="Auto" 
                            className="h-9 text-sm font-mono"
                            value={gasPrice}
                            onChange={(e) => setGasPrice(e.target.value)}
                          />
                        </div>
                        
                        {/* ETH Value field - only for payable functions */}
                        {selectedMethod?.stateMutability === 'payable' && activeTab !== 'read' && (
                          <div className="space-y-1">
                            <Label htmlFor="ethValue" className="text-xs flex items-center">
                              <span>ETH Value</span>
                              <span className="ml-1 text-xs text-muted-foreground">(required for payable functions)</span>
                            </Label>
                            <Input 
                              id="ethValue" 
                              placeholder="0.01" 
                              type="number"
                              step="0.0001"
                              min="0"
                              className="h-9 text-sm font-mono"
                              value={ethValue}
                              onChange={(e) => setEthValue(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground mt-1">Amount of ETH to send with transaction</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Parameters Section */}
                  {selectedMethod && (
                    <div className="space-y-4 border rounded-md p-4 mb-6">
                      <h3 className="font-medium text-sm">Function Parameters</h3>
                      <DynamicFunctionParameters 
                        method={selectedMethod}
                        onChange={setMethodParams}
                      />
                    </div>
                  )}
                  
                  {/* Execute Button */}
                  <Button 
                    className="w-full"
                    variant="default"
                    size="lg"
                    disabled={!contractAddress || !selectedMethod || executionLoading}
                    onClick={executeQuery}
                  >
                    {executionLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        <span>Executing...</span>
                      </>
                    ) : (
                      activeTab === 'read' ? 'Execute Query' : 
                      activeTab === 'write' ? 'Send Transaction' : 'Simulate Transaction'
                    )}
                  </Button>
                </>
              )}
            </div>
            
            {/* Right Panel - Results */}
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium">Results</h2>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-8 p-0" 
                    onClick={handleCopyClick}
                    disabled={!result}
                  >
                    {copying ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  {result?.requestInfo?.contract && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 w-8 p-0"
                      onClick={() => {
                        const url = `https://${selectedNetwork === 'ethereum' ? '' : selectedNetwork + '.'}etherscan.io/address/${result.requestInfo.contract}`;
                        window.open(url, '_blank');
                      }}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="border rounded-lg overflow-hidden min-h-[500px]">
                <Tabs defaultValue="formatted" className="w-full">
                  <div className="bg-muted/30 px-4 py-2 border-b">
                    <TabsList className="h-8 bg-transparent">
                      <TabsTrigger 
                        value="formatted" 
                        className="text-xs h-7 px-3 rounded data-[state=active]:bg-background"
                      >
                        Formatted
                      </TabsTrigger>
                      <TabsTrigger 
                        value="raw" 
                        className="text-xs h-7 px-3 rounded data-[state=active]:bg-background"
                      >
                        Raw
                      </TabsTrigger>
                      <TabsTrigger 
                        value="debug" 
                        className="text-xs h-7 px-3 rounded data-[state=active]:bg-background"
                      >
                        Debug
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="formatted" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
                      {result ? (
                        <div>
                          {result.status === "success" ? (
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                                  Success
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  Function executed successfully
                                </span>
                              </div>
                              
                              {result.decoded ? (
                                <div className="rounded-md bg-muted/50 p-4">
                                  <div className="text-sm text-muted-foreground mb-1">
                                    {result.decoded.label}:
                                  </div>
                                  <div className="text-lg font-mono">
                                    {result.decoded.value}
                                  </div>
                                </div>
                              ) : (
                                result.data !== undefined && (
                                  <div className="rounded-md bg-muted/50 p-4">
                                    <div className="text-sm text-muted-foreground mb-1">
                                      Result:
                                    </div>
                                    <div className="text-lg font-mono break-all relative group">
                                      <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="h-6 w-6 p-0 absolute right-0 top-0 opacity-0 group-hover:opacity-100" 
                                        onClick={() => {
                                          try {
                                            const textarea = document.createElement('textarea');
                                            textarea.value = String(result.data);
                                            
                                            textarea.style.position = 'fixed';
                                            textarea.style.opacity = '0';
                                            document.body.appendChild(textarea);
                                            
                                            textarea.select();
                                            document.execCommand('copy');
                                            
                                            document.body.removeChild(textarea);
                                            
                                            toast({
                                              title: "Copied to clipboard",
                                              description: "The result data has been copied.",
                                            });
                                          } catch (error) {
                                            toast({
                                              title: "Copy failed",
                                              description: "Could not copy to clipboard.",
                                              variant: "destructive",
                                            });
                                          }
                                        }}
                                      >
                                        <Copy className="h-3 w-3" />
                                      </Button>
                                      {String(result.data)}
                                    </div>
                                  </div>
                                )
                              )}
                              
                              {/* Request summary */}
                              <div className="text-sm mt-6">
                                <h4 className="font-medium mb-2">Request Summary</h4>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                                  <div className="text-muted-foreground">Method:</div>
                                  <div>{result.requestInfo.method}</div>
                                  
                                  <div className="text-muted-foreground">Contract:</div>
                                  <div className="font-mono text-xs truncate">{result.requestInfo.contract}</div>
                                  
                                  <div className="text-muted-foreground">Network:</div>
                                  <div className="capitalize">{result.requestInfo.network}</div>
                                  
                                  {result.requestInfo.blockNumber && (
                                    <>
                                      <div className="text-muted-foreground">Block:</div>
                                      <div>{result.requestInfo.blockNumber}</div>
                                    </>
                                  )}
                                  
                                  {result.requestInfo.value && (
                                    <>
                                      <div className="text-muted-foreground">ETH Value:</div>
                                      <div className="font-mono">{result.requestInfo.value} ETH</div>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                                  Error
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  Function execution failed
                                </span>
                              </div>
                              
                              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-4">
                                <div className="text-sm text-destructive/80 mb-1">
                                  Error message:
                                </div>
                                <div className="text-destructive font-mono text-sm break-all">
                                  {result.error || "Unknown error occurred"}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : executionLoading ? (
                        <div className="flex flex-col items-center justify-center h-full">
                          <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                          <p className="text-muted-foreground">Executing query...</p>
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                          <div className="mb-4 h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center">
                            <ArrowDown className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <h3 className="text-lg font-medium mb-1">No Results Yet</h3>
                          <p className="text-sm text-muted-foreground max-w-md">
                            Configure your request parameters and execute a query to 
                            see results here.
                          </p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="raw" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
                      {result ? (
                        <div className="relative group">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0 absolute right-2 top-2 opacity-0 group-hover:opacity-100 z-10 bg-background/80" 
                            onClick={() => {
                              try {
                                const textarea = document.createElement('textarea');
                                textarea.value = formatJson(result);
                                
                                textarea.style.position = 'fixed';
                                textarea.style.opacity = '0';
                                document.body.appendChild(textarea);
                                
                                textarea.select();
                                document.execCommand('copy');
                                
                                document.body.removeChild(textarea);
                                
                                toast({
                                  title: "Copied to clipboard",
                                  description: "The raw data has been copied.",
                                });
                              } catch (error) {
                                toast({
                                  title: "Copy failed",
                                  description: "Could not copy to clipboard.",
                                  variant: "destructive",
                                });
                              }
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <pre className="font-mono text-xs whitespace-pre-wrap bg-muted/50 p-4 rounded-md overflow-auto h-[450px]">
                            {formatJson(result)}
                          </pre>
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                          <p>Raw response data will appear here</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="debug" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
                      {result?.debug ? (
                        <div className="space-y-4">
                          <div className="rounded-md bg-muted/50 p-4">
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="text-sm font-medium">Call Data</h4>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 w-6 p-0" 
                                onClick={() => {
                                  try {
                                    const textarea = document.createElement('textarea');
                                    textarea.value = result.debug.callData;
                                    
                                    textarea.style.position = 'fixed';
                                    textarea.style.opacity = '0';
                                    document.body.appendChild(textarea);
                                    
                                    textarea.select();
                                    document.execCommand('copy');
                                    
                                    document.body.removeChild(textarea);
                                    
                                    toast({
                                      title: "Copied to clipboard",
                                      description: "The call data has been copied.",
                                    });
                                  } catch (error) {
                                    toast({
                                      title: "Copy failed",
                                      description: "Could not copy to clipboard.",
                                      variant: "destructive",
                                    });
                                  }
                                }}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                            <pre className="font-mono text-xs overflow-auto">{result.debug.callData}</pre>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="rounded-md bg-muted/50 p-4">
                              <h4 className="text-sm font-medium mb-2">Gas Used</h4>
                              <div className="font-mono">{result.debug.gasUsed}</div>
                            </div>
                            
                            <div className="rounded-md bg-muted/50 p-4">
                              <h4 className="text-sm font-medium mb-2">Execution Time</h4>
                              <div className="font-mono">{result.debug.executionTime}</div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                          <p>Debug information will appear here after execution</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t py-4 mt-8">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 flex justify-between items-center text-sm text-muted-foreground">
          <div>Smart Contract Explorer • A Postman-like Interface for Blockchain Engineers</div>
          <div className="flex items-center space-x-4">
            <a href="#" className="hover:text-primary transition-colors">Docs</a>
            <a href="https://github.com" target="_blank" rel="noopener" className="hover:text-primary transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}