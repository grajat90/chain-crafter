import React, { useEffect, useState } from 'react';
import useWebSocket, { WebSocketMessage } from '../hooks/_unused/useWebSocket';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { AlertCircle, CheckCircle, Radio, X, Activity, Zap } from 'lucide-react';
import { shortenAddress } from '../lib/utils';

interface ContractEventStreamProps {
  contractAddress?: string;
  maxEvents?: number;
}

export default function ContractEventStream({ 
  contractAddress,
  maxEvents = 10 
}: ContractEventStreamProps) {
  const { status, messages, sendMessage, error, clearMessages } = useWebSocket();
  const [watchedContract, setWatchedContract] = useState<string | undefined>(contractAddress);
  const [manualAddress, setManualAddress] = useState('');
  
  // Filter messages to only show contract updates and maintain order
  const eventMessages = messages
    .filter(msg => msg.type === 'contract-update' || msg.type === 'watch-response')
    .slice(-maxEvents);
  
  // Start watching when contractAddress changes or becomes available
  useEffect(() => {
    if (contractAddress && contractAddress !== watchedContract) {
      setWatchedContract(contractAddress);
      
      // Send a watch request for this contract
      sendMessage({
        type: 'contract-watch',
        contractAddress
      });
      
      console.log(`Started watching contract: ${contractAddress}`);
    }
  }, [contractAddress, sendMessage, watchedContract]);
  
  // Handle manual subscription
  const handleWatchContract = () => {
    if (manualAddress && manualAddress.startsWith('0x')) {
      setWatchedContract(manualAddress);
      
      // Send a watch request for this contract
      sendMessage({
        type: 'contract-watch',
        contractAddress: manualAddress
      });
      
      console.log(`Started watching contract: ${manualAddress}`);
      setManualAddress('');
    }
  };
  
  // Render connection status indicator
  const renderStatusIndicator = () => {
    switch (status) {
      case 'open':
        return (
          <Badge variant="outline" className="bg-green-900/20 text-green-400 border-green-800">
            <CheckCircle className="h-3 w-3 mr-1" /> Connected
          </Badge>
        );
      case 'connecting':
        return (
          <Badge variant="outline" className="bg-yellow-900/20 text-yellow-400 border-yellow-800">
            <Radio className="h-3 w-3 mr-1 animate-pulse" /> Connecting
          </Badge>
        );
      case 'error':
      case 'closed':
        return (
          <Badge variant="outline" className="bg-red-900/20 text-red-400 border-red-800">
            <X className="h-3 w-3 mr-1" /> {status === 'error' ? 'Error' : 'Disconnected'}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-slate-900/20 text-slate-400 border-slate-800">
            <AlertCircle className="h-3 w-3 mr-1" /> {status}
          </Badge>
        );
    }
  };
  
  // Render individual event message
  const renderEventMessage = (message: WebSocketMessage, index: number) => {
    if (message.type === 'watch-response') {
      return (
        <div key={`event-${index}`} className="p-3 border rounded-md bg-muted/40 mb-3">
          <div className="flex justify-between items-start">
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 mb-2">
              System
            </Badge>
            <p className="text-xs text-muted-foreground">
              {new Date(message.timestamp).toLocaleTimeString()}
            </p>
          </div>
          <p className="text-sm text-foreground">
            {message.message}
          </p>
        </div>
      );
    }
    
    if (message.type === 'contract-update') {
      const { data, contractAddress, timestamp } = message;
      return (
        <div key={`event-${index}`} className="p-3 border rounded-md bg-card mb-3 overflow-hidden">
          <div className="flex justify-between items-start mb-2">
            <Badge className="bg-primary/80">{data.eventType}</Badge>
            <p className="text-xs text-muted-foreground">
              {new Date(timestamp).toLocaleTimeString()}
            </p>
          </div>
          
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Contract:</p>
            <p className="text-xs font-mono overflow-hidden text-ellipsis">
              {shortenAddress(contractAddress, 8)}
            </p>
            
            {Object.entries(data).map(([key, value], i) => (
              key !== 'eventType' && (
                <React.Fragment key={`param-${i}`}>
                  <p className="text-xs font-medium text-muted-foreground">{key}:</p>
                  <p className="text-xs font-mono overflow-hidden text-ellipsis">
                    {typeof value === 'string' && value.startsWith('0x') 
                      ? shortenAddress(value as string, 6) 
                      : String(value)
                    }
                  </p>
                </React.Fragment>
              )
            ))}
          </div>
        </div>
      );
    }
    
    return null;
  };
  
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-3 items-center">
          {renderStatusIndicator()}
          {watchedContract && (
            <Badge variant="secondary" className="font-mono text-xs">
              {shortenAddress(watchedContract, 8)}
            </Badge>
          )}
        </div>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={clearMessages} 
          disabled={eventMessages.length === 0}
          className="h-8"
        >
          Clear Events
        </Button>
      </div>
      
      {/* Contract address input */}
      <div className="flex gap-2 mb-6">
        <Input
          value={manualAddress}
          onChange={(e) => setManualAddress(e.target.value)}
          placeholder="Enter contract address to watch (0x...)"
          className="flex-1"
        />
        <Button 
          onClick={handleWatchContract} 
          disabled={status !== 'open' || !manualAddress || !manualAddress.startsWith('0x')}
          className="shrink-0"
        >
          Watch
        </Button>
      </div>
      
      {/* Error message display */}
      {error && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive/30 rounded-md flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <p className="text-sm text-destructive">{error.message}</p>
        </div>
      )}
      
      {/* Events list */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium">Event Stream</h3>
          <p className="text-xs text-muted-foreground">
            {status === 'open' ? 'Connected to WebSocket server' : 'Not connected'}
          </p>
        </div>
        
        <ScrollArea className="h-[320px] rounded-md border p-3">
          {eventMessages.length > 0 ? (
            eventMessages.map(renderEventMessage)
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <Activity className="h-10 w-10 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground mb-2">No events received yet</p>
              <p className="text-xs text-muted-foreground max-w-[280px]">
                {status === 'open' 
                  ? watchedContract 
                    ? 'Waiting for contract events...' 
                    : 'Enter a contract address above and click "Watch"'
                  : 'WebSocket not connected. Please refresh the page if this persists.'
                }
              </p>
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}