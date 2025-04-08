import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultWallets,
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

// Project ID for WalletConnect (using a placeholder - in production use a real ID)
const projectId = '1234567890';

// Define chain set
export const chainSet = [mainnet, polygon, optimism, arbitrum, base] as const;

// Setup default wallets configuration
const { wallets } = getDefaultWallets({
  appName: 'BlockQuery',
  projectId: projectId,
});

// Create Wagmi config
export const wagmiConfig = createConfig({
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
