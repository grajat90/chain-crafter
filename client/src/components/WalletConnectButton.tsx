import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check, Wallet, Copy } from 'lucide-react';

export default function WalletConnectButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'popular' | 'developer'>('popular');
  const [address, setAddress] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  
  const popularWallets = [
    { id: 'metamask', name: 'MetaMask', icon: 'ri-database-2-line text-orange-500' },
    { id: 'coinbase', name: 'Coinbase', icon: 'ri-coin-line text-blue-500' },
    { id: 'walletconnect', name: 'WalletConnect', icon: 'ri-wallet-3-line text-purple-500' },
    { id: 'rainbow', name: 'Rainbow', icon: 'ri-rainbow-line text-pink-500' },
    { id: 'trust', name: 'Trust', icon: 'ri-shield-check-line text-green-500' },
    { id: 'argent', name: 'Argent', icon: 'ri-shield-line text-gray-500' },
  ];
  
  const handleConnect = (walletId: string) => {
    // Generate a random ethereum address for demo purposes
    const addr = `0x${Array.from({length: 40}, () => 
      Math.floor(Math.random() * 16).toString(16)).join('')}`;
    setAddress(addr);
    setIsConnected(true);
    setIsOpen(false);
  };
  
  const handleManualConnect = () => {
    if (address && address.startsWith('0x') && address.length === 42) {
      setIsConnected(true);
      setIsOpen(false);
    }
  };
  
  const handleCopyAddress = () => {
    if (navigator.clipboard && address) {
      navigator.clipboard.writeText(address);
      setIsCopying(true);
      setTimeout(() => setIsCopying(false), 1000);
    }
  };
  
  const handleDisconnect = () => {
    setIsConnected(false);
    setAddress('');
  };
  
  const formatAddress = (addr: string) => {
    if (!addr) return '';
    return addr.length > 10 ? `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}` : addr;
  };
  
  return (
    <>
      {isConnected ? (
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500"></div>
          <div className="relative group">
            <Button
              variant="outline"
              size="sm"
              className="h-9 font-mono flex items-center gap-2 pr-8"
              onClick={() => setIsOpen(true)}
            >
              {formatAddress(address)}
              <div 
                className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyAddress();
                }}
              >
                {isCopying ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              </div>
            </Button>
          </div>
        </div>
      ) : (
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9 flex items-center gap-2"
          onClick={() => setIsOpen(true)}
        >
          <Wallet className="h-4 w-4" />
          <span>Connect Wallet</span>
        </Button>
      )}
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isConnected ? 'Wallet Connected' : 'Connect Wallet'}</DialogTitle>
            <DialogDescription>
              {isConnected 
                ? 'Your wallet is connected to this application' 
                : 'Choose a wallet to connect to this application'}
            </DialogDescription>
          </DialogHeader>
          
          {isConnected ? (
            <div className="py-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label>Connected Address</Label>
                <div 
                  className="cursor-pointer flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                  onClick={handleCopyAddress}
                >
                  {isCopying ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>Copy</span>
                </div>
              </div>
              <div className="p-3 bg-muted rounded-md font-mono text-sm break-all">
                {address}
              </div>
              <Button variant="destructive" onClick={handleDisconnect} className="w-full">
                Disconnect
              </Button>
            </div>
          ) : (
            <div className="py-4">
              <Tabs defaultValue="popular" value={selectedTab} onValueChange={(v) => setSelectedTab(v as any)}>
                <TabsList className="grid w-full grid-cols-2 mb-4">
                  <TabsTrigger value="popular">Popular</TabsTrigger>
                  <TabsTrigger value="developer">Developer</TabsTrigger>
                </TabsList>
                
                {selectedTab === 'popular' ? (
                  <div className="grid grid-cols-2 gap-3 py-2">
                    {popularWallets.map(wallet => (
                      <Button
                        key={wallet.id}
                        variant="outline"
                        className="flex flex-col items-center gap-3 h-auto py-4"
                        onClick={() => handleConnect(wallet.id)}
                      >
                        <i className={`${wallet.icon} text-2xl`}></i>
                        <span>{wallet.name}</span>
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    <div>
                      <Label className="text-sm mb-2 block">Enter wallet address</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder="0x..."
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="font-mono"
                        />
                        <Button onClick={handleManualConnect}>
                          Connect
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        This is for development purposes only. In a production environment, use a browser wallet or WalletConnect.
                      </p>
                    </div>
                  </div>
                )}
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}