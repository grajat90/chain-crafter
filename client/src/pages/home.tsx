import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContractInteractionPanel from "@/components/ContractInteractionPanel";
import ResultsPanel from "@/components/ResultsPanel";
import { useState } from "react";
import { type RequestType, type InteractionResult } from "@/types";

export default function Home() {
  const [requestType, setRequestType] = useState<RequestType>("read");
  const [currentResult, setCurrentResult] = useState<InteractionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div className="relative mx-auto max-w-8xl p-4 md:p-6">
      <Header />
      
      <main className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <ContractInteractionPanel 
          requestType={requestType}
          setRequestType={setRequestType}
          onExecute={(result) => setCurrentResult(result)}
          setIsLoading={setIsLoading}
        />
        
        <ResultsPanel 
          result={currentResult} 
          isLoading={isLoading}
        />
      </main>
      
      <Footer />
    </div>
  );
}
