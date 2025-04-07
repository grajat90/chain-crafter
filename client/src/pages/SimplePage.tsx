import { useState } from 'react';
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
import { Copy, Check, Code, ExternalLink, Activity, Eye, Pencil, Play, ArrowDown, ChevronDown, Zap } from "lucide-react";

export default function SimplePage() {
  const { toast } = useToast();
  const [contractAddress, setContractAddress] = useState<string>('');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('ethereum');
  const [activeTab, setActiveTab] = useState<string>('read');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [copying, setCopying] = useState<boolean>(false);
  
  const networks = [
    { id: 'ethereum', name: 'Ethereum', color: 'bg-blue-500' },
    { id: 'polygon', name: 'Polygon', color: 'bg-purple-500' },
    { id: 'optimism', name: 'Optimism', color: 'bg-red-500' },
    { id: 'arbitrum', name: 'Arbitrum', color: 'bg-green-500' },
    { id: 'base', name: 'Base', color: 'bg-cyan-500' },
  ];
  
  // Sample methods for the UI
  const sampleMethods = [
    { name: 'balanceOf', type: 'view', inputs: ['address'] },
    { name: 'transfer', type: 'nonpayable', inputs: ['address', 'uint256'] },
    { name: 'approve', type: 'nonpayable', inputs: ['address', 'uint256'] },
    { name: 'totalSupply', type: 'view', inputs: [] },
    { name: 'decimals', type: 'view', inputs: [] },
  ];
  
  const handleCopyClick = () => {
    setCopying(true);
    toast({
      title: "Copied to clipboard",
      description: "The result has been copied to your clipboard.",
    });
    setTimeout(() => setCopying(false), 2000);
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
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <span className="text-sm">Ethereum</span>
            </div>
            <Button variant="outline" size="sm" className="h-9">
              Connect Wallet
            </Button>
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
              <Tabs defaultValue="read" value={activeTab} onValueChange={setActiveTab} className="mb-6">
                <TabsList className="grid grid-cols-3 mb-6">
                  <TabsTrigger value="read">Read</TabsTrigger>
                  <TabsTrigger value="write">Write</TabsTrigger>
                  <TabsTrigger value="simulate">Simulate</TabsTrigger>
                </TabsList>
              </Tabs>
              
              {/* Contract Address */}
              <div className="space-y-1.5 mb-6">
                <label className="text-sm font-medium">Contract Address</label>
                <div className="relative">
                  <Input 
                    placeholder="0x..." 
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    className="font-mono pr-10"
                  />
                  {contractAddress && (
                    <Button 
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                      onClick={() => setContractAddress('')}
                    >
                      <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path>
                      </svg>
                    </Button>
                  )}
                </div>
              </div>
              
              {/* ABI Section */}
              <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-medium">ABI</label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Auto-fetch</span>
                  <Switch id="auto-fetch" />
                </div>
              </div>
              
              {/* Function Selection */}
              <div className="space-y-1.5 mb-6">
                <label className="text-sm font-medium">Select Function</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a function..." />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleMethods.map(method => (
                      <SelectItem key={method.name} value={method.name}>
                        {method.name}
                        <span className="ml-2 text-xs text-muted-foreground">
                          ({method.type})
                        </span>
                      </SelectItem>
                    ))}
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
                        <Input id="blockNumber" placeholder="latest" className="h-9 text-sm font-mono" />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="gasLimit" className="text-xs">Gas Limit</Label>
                        <Input id="gasLimit" placeholder="auto" className="h-9 text-sm font-mono" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="customSender" className="text-xs">Custom Sender</Label>
                      <Input id="customSender" placeholder="0x..." className="h-9 text-sm font-mono" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="gasPrice" className="text-xs">Gas Price (gwei)</Label>
                      <Input id="gasPrice" placeholder="Auto" className="h-9 text-sm font-mono" />
                    </div>
                  </div>
                )}
              </div>
              
              {/* Parameters Section */}
              {contractAddress && (
                <div className="space-y-4 border rounded-md p-4 mb-6">
                  <h3 className="font-medium text-sm">Function Parameters</h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="param1" className="text-xs">address _to</Label>
                      <Input id="param1" placeholder="0x..." className="font-mono" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="param2" className="text-xs">uint256 _amount</Label>
                      <Input id="param2" placeholder="1000000000000000000" className="font-mono" />
                    </div>
                  </div>
                </div>
              )}
              
              {/* Execute Button */}
              <Button 
                className="w-full"
                variant="default"
                size="lg"
                disabled={!contractAddress}
              >
                {activeTab === 'read' ? 'Execute Query' : 
                activeTab === 'write' ? 'Send Transaction' : 'Simulate Transaction'}
              </Button>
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
                  >
                    {copying ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="border rounded-lg overflow-hidden min-h-[500px]">
                <Tabs defaultValue="formatted" className="w-full">
                  <div className="bg-muted/30 px-4 py-2 border-b">
                    <TabsList className="h-8 bg-transparent">
                      <TabsTrigger value="formatted" className="text-xs h-7 px-3 rounded data-[state=active]:bg-background">Formatted</TabsTrigger>
                      <TabsTrigger value="raw" className="text-xs h-7 px-3 rounded data-[state=active]:bg-background">Raw</TabsTrigger>
                      <TabsTrigger value="debug" className="text-xs h-7 px-3 rounded data-[state=active]:bg-background">Debug</TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="formatted" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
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
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="raw" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
                      <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                        <p>Raw response data will appear here</p>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="debug" className="mt-0 p-0">
                    <div className="p-6 min-h-[450px]">
                      <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                        <p>Debug information will appear here after execution</p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t py-4">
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