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
      <header className="border-b">
        <div className="container py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Zap className="text-primary h-6 w-6" />
            <h1 className="text-2xl font-bold text-foreground">BlockQuery</h1>
          </div>
          <Button variant="default">
            Connect Wallet
          </Button>
        </div>
      </header>
      
      <main className="container py-6 flex-1 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 space-y-6">
          <Card className="overflow-hidden animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-primary" />
                <span>Network & Contract</span>
              </CardTitle>
              <CardDescription>Select a blockchain network and enter a contract address</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Network</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {networks.map(network => (
                    <Badge 
                      key={network.id}
                      className={`${selectedNetwork === network.id ? network.color : 'bg-muted'} hover:${network.color} cursor-pointer px-3 py-1 h-8 flex items-center justify-center transition-colors`}
                      onClick={() => setSelectedNetwork(network.id)}
                    >
                      {network.name}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium block">Contract Address</label>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <Input 
                      placeholder="0x..." 
                      value={contractAddress}
                      onChange={(e) => setContractAddress(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <Select>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Popular contracts" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="uniswap">Uniswap V3</SelectItem>
                      <SelectItem value="aave">Aave V3</SelectItem>
                      <SelectItem value="usdc">USDC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  className="w-full mt-3"
                  onClick={loadContract}
                >
                  Load Contract
                </Button>
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <Button 
                  variant="ghost" 
                  className="text-xs flex items-center gap-1"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  Advanced Options
                  <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'transform rotate-180' : ''}`} />
                </Button>
              </div>
              
              {showAdvanced && (
                <div className="animate-in fade-in-50 slide-in-from-top-5 duration-300 space-y-3 rounded-md bg-muted/50 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label htmlFor="blockNumber" className="text-xs">Block Number</Label>
                      <Input id="blockNumber" placeholder="latest" className="h-8 text-xs font-mono" />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="gasLimit" className="text-xs">Gas Limit</Label>
                      <Input id="gasLimit" placeholder="auto" className="h-8 text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="customCall" className="text-xs">Custom Sender</Label>
                    <Input id="customCall" placeholder="0x..." className="h-8 text-xs font-mono" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="animate-in fade-in-50 duration-500 delay-100">
            <CardHeader className="pb-0">
              <Tabs defaultValue="read" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid grid-cols-3">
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
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium block">Select Method</label>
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
              
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-sm font-medium">Parameters</span>
                </div>
                
                {contractAddress ? (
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
                ) : (
                  <div className="p-6 border rounded-md text-center text-muted-foreground">
                    Enter a contract address and select a function to interact with
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" disabled={!contractAddress}>
                {activeTab === 'read' ? 'Call Function' : 
                 activeTab === 'write' ? 'Send Transaction' : 'Simulate Transaction'}
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        <div className="md:col-span-5">
          <Card className="h-full animate-in fade-in-50 duration-500 delay-200">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Code className="h-5 w-5 text-primary" />
                    <span>Results</span>
                  </CardTitle>
                  <CardDescription>View response data and transaction details</CardDescription>
                </div>
                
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
            </CardHeader>
            <Separator />
            <Tabs defaultValue="formatted" className="w-full">
              <div className="pl-6 pt-2">
                <TabsList className="h-9">
                  <TabsTrigger value="formatted" className="text-xs">Formatted</TabsTrigger>
                  <TabsTrigger value="raw" className="text-xs">Raw</TabsTrigger>
                  <TabsTrigger value="debug" className="text-xs">Debug</TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="formatted" className="mt-0 p-0">
                <CardContent className="pt-4">
                  <div className="rounded-md bg-muted/50 p-4 h-[450px] overflow-auto font-mono text-sm">
                    <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                      <ArrowDown className="h-6 w-6 text-muted-foreground mb-2" />
                      <p>Execute a contract call to see results here</p>
                    </div>
                  </div>
                </CardContent>
              </TabsContent>
              
              <TabsContent value="raw" className="mt-0 p-0">
                <CardContent className="pt-4">
                  <Textarea 
                    readOnly 
                    className="font-mono text-xs h-[450px] bg-muted/50" 
                    placeholder="Raw response data will appear here..."
                  />
                </CardContent>
              </TabsContent>
              
              <TabsContent value="debug" className="mt-0 p-0">
                <CardContent className="pt-4">
                  <div className="rounded-md bg-muted/50 p-4 h-[450px] overflow-auto font-mono text-xs">
                    <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                      <p>Debug information will appear here after execution</p>
                    </div>
                  </div>
                </CardContent>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </main>
      
      <footer className="border-t py-4 mt-8">
        <div className="container flex justify-between items-center text-sm text-muted-foreground">
          <div>BlockQuery • A Postman-like Interface for Blockchain Engineers</div>
          <div className="flex items-center space-x-4">
            <a href="#" className="hover:text-primary transition-colors">Docs</a>
            <a href="https://github.com" target="_blank" rel="noopener" className="hover:text-primary transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}