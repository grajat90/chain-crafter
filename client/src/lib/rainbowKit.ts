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

// Define our chains
export const chains = [mainnet, polygon, optimism, arbitrum, base];

// Setup default wallets configuration
const { wallets } = getDefaultWallets({
  appName: 'BlockQuery',
  projectId,
  chains,
});

// Create Wagmi config with HTTP transport
export const wagmiConfig = createConfig({
  chains,
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [optimism.id]: http(),
    [arbitrum.id]: http(),
    [base.id]: http(),
  },
  ssr: true,
  wallets: [...wallets],
});

// Custom RainbowKit theme with vibrant colors
export const customTheme = darkTheme({
  accentColor: '#8A2BE2', // Primary purple
  accentColorForeground: 'white',
  borderRadius: 'medium',
  fontStack: 'system',
});
