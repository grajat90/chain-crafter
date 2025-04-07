import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultWallets,
  RainbowKitProvider,
  darkTheme
} from '@rainbow-me/rainbowkit';
import { createConfig, http } from 'wagmi';
import {
  mainnet,
  polygon,
  optimism,
  arbitrum,
  base
} from 'wagmi/chains';

// Project ID for WalletConnect (replace with a proper ID in production)
const projectId = 'YOUR_PROJECT_ID';

// Define chain set
export const chainSet = [mainnet, polygon, optimism, arbitrum, base] as const;

// Setup default wallets configuration
const { wallets } = getDefaultWallets({
  appName: 'BlockQuery',
  projectId: projectId,
});

// Create Wagmi config
export const wagmiConfig = createConfig({
  chains: chainSet,
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [optimism.id]: http(),
    [arbitrum.id]: http(),
    [base.id]: http(),
  }
});

// Custom RainbowKit theme with vibrant colors
export const customTheme = darkTheme({
  accentColor: 'hsl(var(--primary))', // Use our primary color
  accentColorForeground: 'hsl(var(--primary-foreground))',
  borderRadius: 'medium',
  fontStack: 'system',
});
