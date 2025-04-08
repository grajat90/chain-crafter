import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { useAccount } from 'wagmi';
import { Wallet } from 'lucide-react';

// Enhanced wrapper component that handles connection errors gracefully
export default function WalletConnectButton() {
  const [hasError, setHasError] = useState(false);
  const { isConnected } = useAccount();
  
  // Monitor for connection errors in the console
  useEffect(() => {
    // Reset error state when successfully connected
    if (isConnected) {
      setHasError(false);
    }
    
    // Add global error handler to catch WalletConnect errors
    const handleError = (event: ErrorEvent) => {
      if (event.message?.includes('WalletConnect') || 
          event.message?.includes('wallet') ||
          event.message?.includes('connection')) {
        console.warn('WalletConnect error detected:', event.message);
        setHasError(true);
      }
    };
    
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, [isConnected]);
  
  // If there's a connection error, show a simpler connect button
  if (hasError) {
    return (
      <Button size="sm" variant="outline" className="gap-2" disabled>
        <Wallet className="h-4 w-4" />
        <span>Connect Wallet</span>
        <span className="text-xs text-muted-foreground">(Demo Mode)</span>
      </Button>
    );
  }
  
  // Otherwise use the standard RainbowKit button with error handling
  return (
    <div onError={() => setHasError(true)}>
      <ConnectButton chainStatus="icon" showBalance={false} />
    </div>
  );
}