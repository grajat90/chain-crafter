import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Endpoint to proxy ABI fetching to avoid CORS issues
  app.get('/api/contract-abi/:chainId/:address', async (req, res) => {
    try {
      const { chainId, address } = req.params;
      
      // Validate address format
      if (!address || !address.startsWith('0x') || address.length !== 42) {
        return res.status(400).json({
          status: "0",
          message: "Invalid contract address format. Address must start with '0x' and be 42 characters long."
        });
      }
      
      // Check for API key
      const apiKey = process.env.ETHERSCAN_API_KEY || "";
      if (!apiKey) {
        console.warn('ETHERSCAN_API_KEY not found in environment variables');
        return res.status(500).json({
          status: "0",
          message: "API key missing. Please set the ETHERSCAN_API_KEY environment variable."
        });
      }
      
      // Validate chain ID
      if (!chainId || isNaN(Number(chainId))) {
        return res.status(400).json({
          status: "0",
          message: "Invalid chain ID. Must be a valid network ID number."
        });
      }
      
      // Determine Etherscan API based on chain ID with proper validation
      let baseUrl: string;
      let apiName: string;
      
      switch (chainId) {
        case "1": // Ethereum Mainnet
          baseUrl = "https://api.etherscan.io";
          apiName = "Etherscan";
          break;
        case "137": // Polygon
          baseUrl = "https://api.polygonscan.com";
          apiName = "Polygonscan";
          break;
        case "42161": // Arbitrum
          baseUrl = "https://api.arbiscan.io";
          apiName = "Arbiscan";
          break;
        case "10": // Optimism
          baseUrl = "https://api-optimistic.etherscan.io";
          apiName = "Optimism Etherscan";
          break;
        case "8453": // Base
          baseUrl = "https://api.basescan.org";
          apiName = "Basescan";
          break;
        default:
          return res.status(400).json({
            status: "0",
            message: `Unsupported chain ID: ${chainId}. Supported chains are 1 (Ethereum), 137 (Polygon), 42161 (Arbitrum), 10 (Optimism), and 8453 (Base).`
          });
      }
      
      const apiUrl = `${baseUrl}/api?module=contract&action=getabi&address=${address}&apikey=${apiKey}`;
      
      console.log(`Fetching ABI for ${address} on chain ${chainId}`);
      
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      try {
        const response = await fetch(apiUrl, { 
          signal: controller.signal,
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'Smart-Contract-Explorer/1.0.0'
          },
        });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          console.error(`${apiName} API request failed with status ${response.status}`);
          return res.status(response.status).json({
            status: "0",
            message: `${apiName} API returned ${response.status}: ${response.statusText}`
          });
        }
        
        const data = await response.json();
        
        // Handle API-specific errors (status is 1 but result might contain "Invalid API Key")
        if (data.message?.includes("Invalid API Key")) {
          console.error(`Invalid API key for ${apiName}`);
          return res.status(401).json({
            status: "0",
            message: `Invalid API key for ${apiName}. Please check your ETHERSCAN_API_KEY.`
          });
        }
        
        // Add debug data in development
        if (process.env.NODE_ENV !== 'production') {
          console.log('ABI fetch response:', {
            status: data.status,
            message: data.message,
            hasResult: !!data.result,
            url: apiUrl.replace(apiKey, '[REDACTED]')
          });
        }
        
        // Some APIs return status 0 for contracts without verified source code
        if (data.status === "0" && data.message === "NOTOK" && data.result === "Contract source code not verified") {
          return res.status(404).json({
            status: "0",
            message: `Contract source code not verified on ${apiName}. Please input ABI manually.`
          });
        }
        
        // Return the API response
        res.json(data);
      } catch (fetchError) {
        clearTimeout(timeoutId);
        
        // Handle abort/timeout separately
        if (fetchError instanceof Error && fetchError.name === 'AbortError') {
          console.error(`Timeout fetching ABI from ${apiName} for ${address}`);
          return res.status(504).json({
            status: "0",
            message: `Request to ${apiName} API timed out. Please try again later.`
          });
        }
        
        // Handle other fetch errors
        console.error(`Error fetching from ${apiName}:`, fetchError);
        return res.status(502).json({
          status: "0", 
          message: `Failed to connect to ${apiName} API. Please try again later.`
        });
      }
    } catch (error) {
      console.error('Error in ABI route handler:', error);
      res.status(500).json({ 
        status: "0",
        message: error instanceof Error 
          ? `Server error: ${error.message}` 
          : 'An unexpected server error occurred while fetching ABI'
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
