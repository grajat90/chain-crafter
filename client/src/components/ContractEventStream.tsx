import { useEffect, useState } from 'react';
import useWebSocket, { WebSocketMessage } from '../hooks/useWebSocket';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { AlertCircle, CheckCircle, Radio, X, Activity } from 'lucide-react';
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
        <div key={`event-${index}`} className="p-2 border border-primary/20 rounded-md bg-card/50 mb-2">
          <p className="text-sm text-primary">
            {message.message}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {new Date(message.timestamp).toLocaleTimeString()}
          </p>
        </div>
      );
    }
    
    if (message.type === 'contract-update') {
      const { data, contractAddress, timestamp } = message;
      return (
        <div key={`event-${index}`} className="p-2 border border-primary/20 rounded-md bg-card/50 mb-2 overflow-hidden">
          <div className="flex justify-between items-start">
            <Badge className="mb-1">{data.eventType}</Badge>
            <p className="text-xs text-muted-foreground">
              {new Date(timestamp).toLocaleTimeString()}
            </p>
          </div>
          
          <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1">
            <p className="text-xs font-medium">Contract:</p>
            <p className="text-xs text-muted-foreground overflow-hidden text-ellipsis">
              {shortenAddress(contractAddress, 8)}
            </p>
            
            {Object.entries(data).map(([key, value]) => (
              key !== 'eventType' && (
                <>
                  <p key={`key-${key}`} className="text-xs font-medium">{key}:</p>
                  <p key={`val-${key}`} className="text-xs text-muted-foreground overflow-hidden text-ellipsis">
                    {typeof value === 'string' && value.startsWith('0x') 
                      ? shortenAddress(value as string, 6) 
                      : String(value)
                    }
                  </p>
                </>
              )
            ))}
          </div>
        </div>
      );
    }
    
    return null;
  };
  
  return (
    <Card className="w-full max-w-xl mx-auto">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Contract Events
          </CardTitle>
          {renderStatusIndicator()}
        </div>
        <CardDescription>
          Real-time contract event monitoring via WebSocket
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pb-0">
        {/* Contract selection */}
        <div className="flex gap-2 mb-4">
          <Input
            value={manualAddress}
            onChange={(e) => setManualAddress(e.target.value)}
            placeholder="Enter contract address to watch"
            className="flex-1"
          />
          <Button 
            onClick={handleWatchContract} 
            disabled={status !== 'open' || !manualAddress || !manualAddress.startsWith('0x')}
          >
            Watch
          </Button>
        </div>
        
        {/* Currently watched contract */}
        {watchedContract && (
          <div className="mb-4 p-2 bg-muted/50 rounded-md">
            <p className="text-sm text-muted-foreground">Currently watching:</p>
            <p className="font-mono text-sm break-all">{watchedContract}</p>
          </div>
        )}
        
        {/* Error message display */}
        {error && (
          <div className="mb-4 p-2 bg-destructive/20 border border-destructive/50 rounded-md flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <p className="text-sm text-destructive">{error.message}</p>
          </div>
        )}
        
        <Separator className="my-2" />
        
        {/* Events list */}
        <div className="mb-4">
          <p className="text-sm font-medium mb-2">Event Stream</p>
          
          <ScrollArea className="h-[300px] rounded-md border p-2">
            {eventMessages.length > 0 ? (
              eventMessages.map(renderEventMessage)
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <p className="text-muted-foreground mb-2">No events yet</p>
                <p className="text-xs text-muted-foreground">
                  {status === 'open' 
                    ? 'Waiting for contract events...' 
                    : 'Connect to start receiving events'}
                </p>
              </div>
            )}
          </ScrollArea>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between">
        <Button variant="outline" size="sm" onClick={clearMessages} disabled={eventMessages.length === 0}>
          Clear Events
        </Button>
        
        <p className="text-xs text-muted-foreground">
          {status === 'open' ? 'Connected to WebSocket server' : 'Not connected'}
        </p>
      </CardFooter>
    </Card>
  );
}