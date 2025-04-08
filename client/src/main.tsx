import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import App from "./App";
import "./index.css";
import { queryClient } from "./lib/queryClient";
import { wagmiConfig, chains, customTheme } from "./lib/rainbowKit";
import { ErrorBoundary } from 'react-error-boundary';

// Simple fallback component for wallet connection errors
function WalletErrorFallback() {
  return (
    <div className="p-4 text-center">
      <p className="text-destructive">
        Wallet connection service currently unavailable in demo mode.
      </p>
    </div>
  );
}

// Use error boundaries to prevent wallet connection issues from breaking the app
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary 
      FallbackComponent={WalletErrorFallback}
      onError={(error) => console.warn('Wallet connection error handled:', error.message)}
    >
      <WagmiProvider config={wagmiConfig}>
        <RainbowKitProvider theme={customTheme} showRecentTransactions={false}>
          <App />
        </RainbowKitProvider>
      </WagmiProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);
