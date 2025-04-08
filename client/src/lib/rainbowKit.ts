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

// Define supported chains
export const chains = [mainnet, polygon, optimism, arbitrum, base] as const;

// Project ID for WalletConnect - required for production use
// This is a placeholder and should be replaced with a real project ID from WalletConnect
const projectId = '6ad6cc7a95a62b774c56d336005fb155';

// Set up connectors for various wallet options
const { connectors } = getDefaultWallets({
  appName: 'Smart Contract Explorer',
  projectId
});

// Create Wagmi config
export const wagmiConfig = createConfig({
  chains,
  connectors,
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [optimism.id]: http(),
    [arbitrum.id]: http(),
    [base.id]: http()
  }
});

// Custom RainbowKit theme with vibrant colors
export const customTheme = darkTheme({
  accentColor: 'hsl(var(--primary))',
  accentColorForeground: 'hsl(var(--primary-foreground))',
  borderRadius: 'medium',
  fontStack: 'system',
});
