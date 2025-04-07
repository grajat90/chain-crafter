import { useState } from "react";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger 
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdvancedOptions } from "@/types";
import { shortenAddress } from "@/lib/utils";

interface AdvancedSettingsProps {
  options: AdvancedOptions;
  setOptions: (options: AdvancedOptions) => void;
  connectedWallet: string | undefined;
  isConnected: boolean;
}

export default function AdvancedSettings({
  options,
  setOptions,
  connectedWallet,
  isConnected
}: AdvancedSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const handleOptionChange = (key: keyof AdvancedOptions, value: string) => {
    setOptions({
      ...options,
      [key]: value || undefined
    });
  };
  
  return (
    <div className="mb-6">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="text-gray-300 flex items-center gap-2 text-sm">
          <i className="ri-settings-4-line"></i> Advanced Settings
          <i className={`ri-arrow-${isOpen ? 'up' : 'down'}-s-line`}></i>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className="mt-3 p-4 bg-muted rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300 mb-1 block text-sm">
                  Block Number (Optional)
                </Label>
                <Input
                  type="text"
                  placeholder="latest"
                  className="w-full bg-background border border-gray-700 input-focus-effect"
                  value={options.blockNumber || ''}
                  onChange={(e) => handleOptionChange('blockNumber', e.target.value)}
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-1 block text-sm">
                  Gas Limit (Optional)
                </Label>
                <Input
                  type="text"
                  placeholder="Auto"
                  className="w-full bg-background border border-gray-700 input-focus-effect"
                  value={options.gasLimit || ''}
                  onChange={(e) => handleOptionChange('gasLimit', e.target.value)}
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-1 block text-sm">
                  Sender
                </Label>
                <Input
                  type="text"
                  disabled={!isConnected}
                  placeholder={isConnected ? shortenAddress(connectedWallet || '') : "Connect wallet to set sender"}
                  className={`w-full bg-background border border-gray-700 ${!isConnected ? 'text-gray-500 cursor-not-allowed' : 'input-focus-effect'}`}
                  value={options.sender || ''}
                  onChange={(e) => handleOptionChange('sender', e.target.value)}
                />
              </div>
              
              <div>
                <Label className="text-gray-300 mb-1 block text-sm">
                  Max Fee Per Gas (Optional)
                </Label>
                <Input
                  type="text"
                  placeholder="Auto"
                  className="w-full bg-background border border-gray-700 input-focus-effect"
                  value={options.maxFeePerGas || ''}
                  onChange={(e) => handleOptionChange('maxFeePerGas', e.target.value)}
                />
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
