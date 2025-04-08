import { ConnectButton } from '@rainbow-me/rainbowkit';

// Simple wrapper component that uses the standard ConnectButton from RainbowKit
export default function WalletConnectButton() {
  return (
    <ConnectButton chainStatus="icon" showBalance={false} />
  );
}