import { useState } from "react";
import { cn } from "@/lib/utils";
import { chains, Chain } from "@/lib/chains";
import { motion } from "framer-motion";

interface NetworkSelectorProps {
  selectedNetwork: Chain | null;
  setSelectedNetwork: (network: Chain) => void;
}

export default function NetworkSelector({
  selectedNetwork,
  setSelectedNetwork
}: NetworkSelectorProps) {
  return (
    <div className="mb-6">
      <label className="text-gray-300 mb-2 block text-sm font-medium">Network</label>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {chains.map((network) => (
          <motion.div
            key={network.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "network-option cursor-pointer hover:bg-gray-800 p-3 rounded-lg text-center transition-all",
              selectedNetwork?.id === network.id && "active bg-muted"
            )}
            onClick={() => setSelectedNetwork(network)}
          >
            <img 
              src={network.logoUrl} 
              alt={network.name} 
              className="network-logo w-8 h-8 mx-auto mb-1"
            />
            <span className="text-xs text-gray-300">{network.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
