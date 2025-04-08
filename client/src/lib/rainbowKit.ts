import '@rainbow-me/rainbowkit/styles.css';
import { darkTheme, getDefaultWallets } from '@rainbow-me/rainbowkit';
import { http, createConfig } from 'wagmi';
import {
  mainnet,
  polygon,
  optimism,
  arbitrum,
  base
} from 'wagmi/chains';

// Define supported chains - limiting to mainnet for demo simplicity
export const chains = [mainnet] as const;

// Project ID for WalletConnect - required for production use
// This is a placeholder project ID, which is causing the WebSocket connection errors
// In production, you should register a real project ID at https://cloud.walletconnect.com/
// For development purposes, we'll use a placeholder that will gracefully fail
const projectId = 'DEMO_APP_PROJECT_ID'; // Replace with a real project ID in production

// Configure wallets with fallback options and better error handling
const { connectors } = getDefaultWallets({
  appName: 'Smart Contract Explorer',
  projectId,
});

// Create Wagmi config with simplified setup
export const wagmiConfig = createConfig({
  chains,
  connectors,
  transports: {
    [mainnet.id]: http(),
  }
});

// Custom RainbowKit theme with vibrant colors
export const customTheme = darkTheme({
  accentColor: 'hsl(var(--primary))',
  accentColorForeground: 'hsl(var(--primary-foreground))',
  borderRadius: 'medium',
  fontStack: 'system',
  overlayBlur: 'small',
});
