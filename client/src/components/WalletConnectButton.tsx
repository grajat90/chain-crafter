import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function WalletConnectButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  
  const mockWallets = [
    { name: 'MetaMask', icon: 'ri-wallet-3-line text-orange-500' },
    { name: 'Coinbase', icon: 'ri-coin-line text-blue-500' },
    { name: 'Trust Wallet', icon: 'ri-shield-check-line text-green-500' },
    { name: 'WalletConnect', icon: 'ri-bluetooth-connect-line text-purple-500' }
  ];
  
  const connectWallet = (walletName: string) => {
    if (address && address.startsWith('0x') && address.length === 42) {
      setIsConnected(true);
      setIsOpen(false);
    } else {
      // Use a sample address for demo purposes
      const mockAddress = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
      setAddress(mockAddress);
      setIsConnected(true);
      setIsOpen(false);
    }
  };
  
  const disconnectWallet = () => {
    setIsConnected(false);
    setAddress('');
  };
  
  return (
    <>
      {isConnected ? (
        <Button
          variant="outline"
          size="sm"
          className="h-9 font-mono"
          onClick={disconnectWallet}
        >
          {address.substring(0, 6)}...{address.substring(address.length - 4)}
        </Button>
      ) : (
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9"
          onClick={() => setIsOpen(true)}
        >
          Connect Wallet
        </Button>
      )}
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Connect wallet</DialogTitle>
            <DialogDescription>
              Select a wallet to connect to this application
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              {mockWallets.map((wallet) => (
                <Button
                  key={wallet.name}
                  variant="outline"
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  onClick={() => connectWallet(wallet.name)}
                >
                  <i className={wallet.icon + " text-xl"}></i>
                  <span>{wallet.name}</span>
                </Button>
              ))}
            </div>
            
            <div className="my-2">
              <Label className="text-xs text-muted-foreground block text-center">
                Or enter wallet address manually (for development)
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="0x..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="flex-1 font-mono"
                />
                <Button 
                  variant="secondary" 
                  onClick={() => connectWallet('Manual')}
                >
                  Set
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}