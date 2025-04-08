import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketServer, WebSocket } from 'ws';

// Rate limiter for Etherscan API (5 requests per second, 100,000 daily)
type RateLimiterOptions = {
  requestsPerSecond: number;
  maxDailyRequests: number;
};

class EtherscanRateLimiter {
  private requestTimestamps: number[] = [];
  private dailyRequestCount: number = 0;
  private dailyResetTimestamp: number = Date.now();
  private readonly requestsPerSecond: number;
  private readonly maxDailyRequests: number;
  
  constructor(options: RateLimiterOptions) {
    this.requestsPerSecond = options.requestsPerSecond;
    this.maxDailyRequests = options.maxDailyRequests;
  }
  
  canMakeRequest(): boolean {
    const now = Date.now();
    
    // Reset daily count if it's a new day
    if (now - this.dailyResetTimestamp > 24 * 60 * 60 * 1000) {
      this.dailyRequestCount = 0;
      this.dailyResetTimestamp = now;
    }
    
    // Check if daily limit reached
    if (this.dailyRequestCount >= this.maxDailyRequests) {
      console.warn('Daily Etherscan API request limit reached');
      return false;
    }
    
    // Remove timestamps older than 1 second
    this.requestTimestamps = this.requestTimestamps.filter(
      timestamp => now - timestamp < 1000
    );
    
    // Check if per-second limit reached
    return this.requestTimestamps.length < this.requestsPerSecond;
  }
  
  trackRequest(): void {
    const now = Date.now();
    this.requestTimestamps.push(now);
    this.dailyRequestCount++;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Initialize rate limiter for Etherscan APIs (5 req/sec, 100,000 daily)
  const rateLimiter = new EtherscanRateLimiter({
    requestsPerSecond: 5,
    maxDailyRequests: 100000
  });
  
  // Setup WebSocket server on a distinct path to avoid conflict with Vite's HMR
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: '/ws' 
  });
  
  // Track active connections for broadcasting
  const clients = new Set<WebSocket>();
  
  // WebSocket connection handler
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');
    clients.add(ws);
    
    // Send a welcome message
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'connection',
        message: 'Connected to Smart Contract Explorer WebSocket Server',
        timestamp: new Date().toISOString()
      }));
    }
    
    // Handle incoming messages from client
    ws.on('message', async (message: string) => {
      try {
        // Parse the incoming message
        const data = JSON.parse(message.toString());
        console.log('Received WebSocket message:', data);
        
        // Handle different message types
        if (data.type === 'contract-watch') {
          // For demo, acknowledge the watch request
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
              type: 'watch-response',
              contractAddress: data.contractAddress,
              timestamp: new Date().toISOString(),
              status: 'watching',
              message: `Now watching contract ${data.contractAddress} for updates`
            }));
          }
          
          // Simulate real-time updates for demo purposes
          // In a real app, this would subscribe to blockchain events
          if (data.contractAddress) {
            const sendMockUpdate = () => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'contract-update',
                  contractAddress: data.contractAddress,
                  timestamp: new Date().toISOString(),
                  data: {
                    eventType: 'Transfer',
                    from: '0x' + Math.random().toString(16).substring(2, 42),
                    to: '0x' + Math.random().toString(16).substring(2, 42),
                    value: Math.floor(Math.random() * 1000000) / 100
                  }
                }));
              }
            };
            
            // Send an update after 2 seconds for demo
            setTimeout(sendMockUpdate, 2000);
          }
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Error processing your request',
            timestamp: new Date().toISOString()
          }));
        }
      }
    });
    
    // Handle disconnection
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });
    
    // Handle connection errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });
  
  // Broadcast to all connected clients
  const broadcast = (message: any) => {
    const messageString = JSON.stringify(message);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageString);
      }
    });
  };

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
      
      // Check rate limits before making request
      if (!rateLimiter.canMakeRequest()) {
        console.warn(`Rate limit exceeded for ${apiName} API`);
        return res.status(429).json({
          status: "0",
          message: `Rate limit exceeded for ${apiName} API. Please try again later.`
        });
      }
      
      // Track this request against our rate limits
      rateLimiter.trackRequest();
      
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
        
        // Broadcast new contract lookup to all connected clients
        broadcast({
          type: 'new-contract-lookup',
          contractAddress: address,
          chainId: chainId,
          timestamp: new Date().toISOString()
        });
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

  return httpServer;
}
