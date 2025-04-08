import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { shortenAddress, formatResult } from "@/lib/utils";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import { InteractionResult } from "@/types";
import { motion } from "framer-motion";

interface ResultsPanelProps {
  result: InteractionResult | null;
  isLoading: boolean;
}

export default function ResultsPanel({ result, isLoading }: ResultsPanelProps) {
  const [activeTab, setActiveTab] = useState("result");
  const [detailsOpen, setDetailsOpen] = useState(false);
  
  return (
    <div className="xl:col-span-5">
      <Card className="border-gray-800 overflow-hidden flex flex-col h-full">
        {/* Results Header */}
        <div className="p-4 border-b border-gray-800 bg-muted">
          <h2 className="text-lg font-medium text-white">Response</h2>
        </div>

        {/* Results Tabs */}
        <Tabs defaultValue="result" value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="w-full rounded-none border-b border-gray-800 bg-transparent">
            <TabsTrigger 
              value="result" 
              className="flex-1 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Result
            </TabsTrigger>
            <TabsTrigger 
              value="debug" 
              className="flex-1 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Debug Trace
            </TabsTrigger>
            <TabsTrigger 
              value="raw" 
              className="flex-1 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
            >
              Raw Output
            </TabsTrigger>
          </TabsList>

          {/* Result Tab Content */}
          <TabsContent value="result" className="flex-1 overflow-y-auto p-4 space-y-4 mt-0">
            {isLoading ? (
              <ResultsLoadingSkeleton />
            ) : !result ? (
              <EmptyResults />
            ) : (
              <ResultContent result={result} detailsOpen={detailsOpen} setDetailsOpen={setDetailsOpen} />
            )}
          </TabsContent>

          {/* Debug Trace Tab Content */}
          <TabsContent value="debug" className="flex-1 overflow-y-auto p-4 space-y-4 mt-0">
            {isLoading ? (
              <ResultsLoadingSkeleton />
            ) : !result ? (
              <EmptyResults />
            ) : (
              <DebugContent result={result} />
            )}
          </TabsContent>

          {/* Raw Output Tab Content */}
          <TabsContent value="raw" className="flex-1 overflow-y-auto p-4 space-y-4 mt-0">
            {isLoading ? (
              <ResultsLoadingSkeleton />
            ) : !result ? (
              <EmptyResults />
            ) : (
              <RawContent result={result} />
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

function ResultContent({ 
  result, 
  detailsOpen, 
  setDetailsOpen 
}: { 
  result: InteractionResult; 
  detailsOpen: boolean; 
  setDetailsOpen: (open: boolean) => void;
}) {
  const statusBgColor = result.status === "success" ? "bg-success/10 border-success/30" : "bg-destructive/10 border-destructive/30";
  const statusTextColor = result.status === "success" ? "text-success" : "text-destructive";
  const statusIcon = result.status === "success" ? "ri-checkbox-circle-line" : "ri-error-warning-line";
  
  return (
    <>
      {/* Result Status */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`flex items-center space-x-3 p-3 rounded-lg border ${statusBgColor}`}
      >
        <div className={`text-xl ${statusTextColor}`}>
          <i className={statusIcon}></i>
        </div>
        <div>
          <h3 className={`font-medium ${statusTextColor}`}>
            {result.status === "success" ? "Success" : "Error"}
          </h3>
          <p className="text-sm text-gray-300">
            {result.status === "success" 
              ? `${result.requestInfo?.method.charAt(0).toUpperCase() + result.requestInfo?.method.slice(1)} operation completed`
              : result.error}
          </p>
        </div>
      </motion.div>

      {/* Result Data (only for success) */}
      {result.status === "success" && result.data !== undefined && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <h3 className="text-sm text-gray-400 mb-2">Result Data</h3>
          <div className="code-block font-mono text-sm p-4 rounded-lg bg-muted">
            <pre>
              {typeof result.data === 'bigint' 
                ? result.data.toString()
                : Array.isArray(result.data) 
                  ? JSON.stringify(result.data.map(item => typeof item === 'bigint' ? item.toString() : item), null, 2)
                  : formatResult(result.data)}
            </pre>
          </div>
        </motion.div>
      )}
      
      {/* Transaction Hash (for write operations) */}
      {result.status === "success" && result.hash && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <h3 className="text-sm text-gray-400 mb-2">Transaction Hash</h3>
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm break-all">{result.hash}</span>
              <a 
                href={`https://${result.requestInfo.network === 'Ethereum Mainnet' ? '' : result.requestInfo.network.split(' ')[0].toLowerCase() + '.'}etherscan.io/tx/${result.hash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 ml-2 flex-shrink-0"
              >
                <i className="ri-external-link-line"></i>
              </a>
            </div>
          </div>
        </motion.div>
      )}

      {/* Decoded Result (if applicable) */}
      {result.status === "success" && result.decoded && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h3 className="text-sm text-gray-400 mb-2">Decoded Result</h3>
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium">{result.decoded.label}</span>
              <span className="text-accent">{result.decoded.value}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Transaction Information */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen}>
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm text-gray-400">Request Information</h3>
            <CollapsibleTrigger className="text-xs text-primary hover:text-primary-300">
              <i className={`ri-arrow-${detailsOpen ? 'up' : 'down'}-s-line`}></i> {detailsOpen ? 'Hide' : 'Show'} Details
            </CollapsibleTrigger>
          </div>
          
          <CollapsibleContent>
            <div className="bg-muted p-4 rounded-lg space-y-2">
              {result.requestInfo && (
                <>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-gray-400">Method</div>
                    <div className="col-span-2 font-mono">{result.requestInfo.method}</div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-gray-400">Contract</div>
                    <div className="col-span-2 font-mono text-primary hover:underline cursor-pointer truncate">
                      {result.requestInfo.contract}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-gray-400">Parameters</div>
                    <div className="col-span-2 font-mono text-gray-300">
                      {Object.entries(result.requestInfo.parameters).map(([key, value], index) => (
                        <div key={index}>
                          {key}: <span className="text-accent">{formatResult(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-gray-400">Network</div>
                    <div className="col-span-2">{result.requestInfo.network}</div>
                  </div>
                  
                  {result.requestInfo.blockNumber && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-gray-400">Block</div>
                      <div className="col-span-2">
                        {result.requestInfo.blockNumber} 
                        {result.requestInfo.blockNumber === "latest" && <span className="text-gray-500"> (latest)</span>}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </motion.div>
    </>
  );
}

function DebugContent({ result }: { result: InteractionResult }) {
  if (!result.debug) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <p>No debug trace available for this operation</p>
      </div>
    );
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <h3 className="text-sm text-gray-400 mb-2">Debug Trace</h3>
      <div className="code-block font-mono text-sm overflow-x-auto">
        <pre>{typeof result.debug === 'string' ? result.debug : JSON.stringify(result.debug, null, 2)}</pre>
      </div>
    </motion.div>
  );
}

function RawContent({ result }: { result: InteractionResult }) {
  // Create a replacer function to handle BigInt values and circular references
  const jsonReplacer = (key: string, value: any): any => {
    if (typeof value === 'bigint') {
      return `BigInt(${value.toString()})`;
    }
    
    // Handle undefined values
    if (value === undefined) {
      return 'undefined';
    }
    
    // Handle functions
    if (typeof value === 'function') {
      return '[Function]';
    }
    
    // Handle arrays with BigInt values
    if (Array.isArray(value)) {
      return value.map(item => 
        typeof item === 'bigint' ? `BigInt(${item.toString()})` : item
      );
    }
    
    return value;
  };
  
  // Create the raw data object with all available result properties
  const rawData = {
    status: result.status,
    ...(result.data !== undefined && { data: result.data }),
    ...(result.error && { error: result.error }),
    requestInfo: result.requestInfo,
    ...(result.hash && { hash: result.hash }),
    ...(result.receipt && { receipt: result.receipt }),
    ...(result.decoded && { decoded: result.decoded }),
    ...(result.debug && { debug: result.debug })
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <h3 className="text-sm text-gray-400 mb-2">Raw Response</h3>
      <div className="code-block font-mono text-sm overflow-x-auto p-4 rounded-lg bg-muted">
        <pre>{JSON.stringify(rawData, jsonReplacer, 2)}</pre>
      </div>
    </motion.div>
  );
}

function EmptyResults() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-gray-400 py-8">
      <i className="ri-file-search-line text-4xl mb-4 text-gray-500"></i>
      <p>Execute a request to see results</p>
    </div>
  );
}

function ResultsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 p-3 rounded-lg border border-gray-700">
        <Skeleton className="h-8 w-8 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
      
      <div>
        <Skeleton className="h-4 w-24 mb-2" />
        <Skeleton className="h-20 w-full rounded-md" />
      </div>
      
      <div>
        <Skeleton className="h-4 w-32 mb-2" />
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
      
      <div>
        <div className="flex justify-between items-center mb-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-32 w-full rounded-md" />
      </div>
    </div>
  );
}
