export interface Chain {
  id: number;
  name: string;
  network: string;
  logoUrl: string;
}

export const chains: Chain[] = [
  {
    id: 1,
    name: "Ethereum",
    network: "mainnet",
    logoUrl: "https://cryptologos.cc/logos/ethereum-eth-logo.png"
  },
  {
    id: 137,
    name: "Polygon",
    network: "polygon",
    logoUrl: "https://cryptologos.cc/logos/polygon-matic-logo.png"
  },
  {
    id: 42161,
    name: "Arbitrum",
    network: "arbitrum",
    logoUrl: "https://cryptologos.cc/logos/arbitrum-arb-logo.png"
  },
  {
    id: 10,
    name: "Optimism",
    network: "optimism",
    logoUrl: "https://cryptologos.cc/logos/optimism-ethereum-op-logo.png"
  },
  {
    id: 8453,
    name: "Base",
    network: "base",
    logoUrl: "https://cryptologos.cc/logos/base-logo.png"
  }
];
