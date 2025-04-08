import '@rainbow-me/rainbowkit/styles.css';
import { darkTheme } from '@rainbow-me/rainbowkit';
import { createConfig, http } from 'wagmi';
import {
  mainnet,
  polygon,
  optimism,
  arbitrum,
  base
} from 'wagmi/chains';

// Project ID for WalletConnect (this is a placeholder for demo purposes)
const projectId = '6ad6cc7a95a62b774c56d336005fb155';

// Define supported chains
export const chains = [mainnet, polygon, optimism, arbitrum, base];

// Create Wagmi config - simplified for compatibility
export const wagmiConfig = createConfig({
  chains: chains,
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
