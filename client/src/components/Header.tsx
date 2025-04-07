import { useAccount } from "wagmi";
import WalletConnectButton from "./WalletConnectButton";

export default function Header() {
  const { isConnected } = useAccount();

  return (
    <header className="flex justify-between items-center mb-6">
      <div className="flex items-center space-x-2">
        <div className="text-primary p-2 rounded-lg bg-primary-900 mr-1">
          <i className="ri-cube-line text-xl"></i>
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          BlockQuery
        </h1>
      </div>
      
      <WalletConnectButton />
    </header>
  );
}
