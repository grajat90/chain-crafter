import '@rainbow-me/rainbowkit/styles.css';
import {
  getDefaultWallets,
  darkTheme,
  connectorsForWallets
} from '@rainbow-me/rainbowkit';
import { createConfig, http } from 'wagmi';
import {
  mainnet,
  polygon,
  optimism,
  arbitrum,
  base
} from 'wagmi/chains';
import { metaMaskWallet, coinbaseWallet, rainbowWallet, walletConnectWallet } from '@rainbow-me/rainbowkit/wallets';

// Project ID for WalletConnect - a placeholder that will work in demo mode
const projectId = 'YOUR_PROJECT_ID';

// Define chain set
export const chainSet = [mainnet, polygon, optimism, arbitrum, base] as const;

// Setup wallet configuration with the most popular wallets
const connectors = connectorsForWallets([
  {
    groupName: 'Recommended',
    wallets: [
      metaMaskWallet({ projectId }),
      coinbaseWallet({ appName: 'BlockQuery' }),
      rainbowWallet({ projectId }),
      walletConnectWallet({ projectId }),
    ],
  },
], { appName: 'BlockQuery', projectId });

// Create Wagmi config
export const wagmiConfig = createConfig({
  connectors,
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
