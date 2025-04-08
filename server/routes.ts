import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Endpoint to proxy ABI fetching to avoid CORS issues
  app.get('/api/contract-abi/:chainId/:address', async (req, res) => {
    try {
      const { chainId, address } = req.params;
      
      if (!address || !address.startsWith('0x') || address.length !== 42) {
        return res.status(400).json({
          status: "0",
          message: "Invalid contract address format"
        });
      }
      
      // Check if we have API key
      const apiKey = process.env.ETHERSCAN_API_KEY || "";
      if (!apiKey) {
        console.warn('ETHERSCAN_API_KEY not found in environment variables');
      }
      
      // Determine Etherscan API based on chain ID
      let baseUrl = "https://api.etherscan.io";
      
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
      
      console.log(`Fetching ABI for ${address} on chain ${chainId}`);
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        console.error(`API request failed with status ${response.status}`);
        return res.status(response.status).json({
          status: "0",
          message: `Etherscan API returned ${response.status}: ${response.statusText}`
        });
      }
      
      const data = await response.json();
      
      // Add debug data in development
      if (process.env.NODE_ENV !== 'production') {
        console.log('ABI fetch response:', {
          status: data.status,
          message: data.message,
          hasResult: !!data.result,
          url: apiUrl.replace(apiKey, '[REDACTED]')
        });
      }
      
      res.json(data);
    } catch (error) {
      console.error('Error fetching ABI:', error);
      res.status(500).json({ 
        status: "0",
        message: error instanceof Error ? error.message : 'Failed to fetch ABI' 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
