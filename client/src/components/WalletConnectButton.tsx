import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function WalletConnectButton() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      onClick={openConnectModal}
                      className="bg-primary hover:bg-primary-600 transition-all duration-200 group"
                    >
                      <span>Connect Wallet</span>
                      <i className="ri-wallet-3-line ml-2 group-hover:rotate-12 transition-transform"></i>
                    </Button>
                  </motion.div>
                );
              }

              return (
                <div className="flex gap-3">
                  <Button
                    onClick={openChainModal}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    {chain.hasIcon && (
                      <div className="w-4 h-4 overflow-hidden">
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? "Chain icon"}
                            src={chain.iconUrl}
                            className="w-full h-full"
                          />
                        )}
                      </div>
                    )}
                    <span>{chain.name}</span>
                  </Button>

                  <Button 
                    onClick={openAccountModal}
                    variant="secondary"
                    className="flex items-center gap-2"
                  >
                    <span>{account.displayName}</span>
                    <i className="ri-user-line"></i>
                  </Button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
