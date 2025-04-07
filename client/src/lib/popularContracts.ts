interface PopularContract {
  name: string;
  address: string;
}

interface PopularContractsByChain {
  [chainId: number]: PopularContract[];
}

const popularContracts: PopularContractsByChain = {
  // Ethereum Mainnet (ChainID: 1)
  1: [
    { name: "USDC", address: "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48" },
    { name: "WETH", address: "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2" },
    { name: "USDT", address: "0xdac17f958d2ee523a2206206994597c13d831ec7" },
    { name: "DAI", address: "0x6b175474e89094c44da98b954eedeac495271d0f" },
    { name: "Uniswap V2 Router", address: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D" }
  ],
  // Polygon (ChainID: 137)
  137: [
    { name: "USDC", address: "0x2791bca1f2de4661ed88a30c99a7a9449aa84174" },
    { name: "WMATIC", address: "0x0d500b1d8e8ef31e21c99d1db9a6444d3adf1270" },
    { name: "WETH", address: "0x7ceb23fd6bc0add59e62ac25578270cff1b9f619" },
    { name: "USDT", address: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f" },
    { name: "QuickSwap Router", address: "0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff" }
  ],
  // Arbitrum (ChainID: 42161)
  42161: [
    { name: "USDC", address: "0xff970a61a04b1ca14834a43f5de4533ebddb5cc8" },
    { name: "WETH", address: "0x82af49447d8a07e3bd95bd0d56f35241523fbab1" },
    { name: "USDT", address: "0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9" },
    { name: "DAI", address: "0xda10009cbd5d07dd0cecc66161fc93d7c9000da1" },
    { name: "GMX", address: "0xfc5a1a6eb076a2c7ad06ed22c90d7e710e35ad0a" }
  ],
  // Optimism (ChainID: 10)
  10: [
    { name: "USDC", address: "0x7f5c764cbc14f9669b88837ca1490cca17c31607" },
    { name: "WETH", address: "0x4200000000000000000000000000000000000006" },
    { name: "DAI", address: "0xda10009cbd5d07dd0cecc66161fc93d7c9000da1" },
    { name: "OP", address: "0x4200000000000000000000000000000000000042" },
    { name: "SNX", address: "0x8700daec35af8ff88c16bdf0418774cb3d7599b4" }
  ],
  // Base (ChainID: 8453)
  8453: [
    { name: "USDbC", address: "0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca" },
    { name: "WETH", address: "0x4200000000000000000000000000000000000006" },
    { name: "cbETH", address: "0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22" },
    { name: "DAI", address: "0x50c5725949a6f0c72e6c4a641f24049a917db0cb" },
    { name: "Aerodrome Router", address: "0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43" }
  ]
};

export function getPopularContracts(chainId: number | undefined): PopularContract[] {
  if (!chainId || !popularContracts[chainId]) {
    return [];
  }
  return popularContracts[chainId];
}
