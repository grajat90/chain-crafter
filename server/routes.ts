import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Endpoint to proxy ABI fetching to avoid CORS issues
  app.get('/api/contract-abi/:chainId/:address', async (req, res) => {
    try {
      const { chainId, address } = req.params;
      
      // Determine Etherscan API based on chain ID
      let baseUrl = "https://api.etherscan.io";
      let apiKey = process.env.ETHERSCAN_API_KEY || "YourApiKeyToken";
      
      switch (chainId) {
        case "1": // Ethereum Mainnet
          baseUrl = "https://api.etherscan.io";
          break;
        case "137": // Polygon
          baseUrl = "https://api.polygonscan.com";
          break;
        case "42161": // Arbitrum
          baseUrl = "https://api.arbiscan.io";
          break;
        case "10": // Optimism
          baseUrl = "https://api-optimistic.etherscan.io";
          break;
        case "8453": // Base
          baseUrl = "https://api.basescan.org";
          break;
        default:
          baseUrl = "https://api.etherscan.io";
      }
      
      const apiUrl = `${baseUrl}/api?module=contract&action=getabi&address=${address}&apikey=${apiKey}`;
      
      const response = await fetch(apiUrl);
      const data = await response.json();
      
      res.json(data);
    } catch (error) {
      console.error('Error fetching ABI:', error);
      res.status(500).json({ error: 'Failed to fetch ABI' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
