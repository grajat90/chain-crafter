import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AbiFunction, AbiInputParameter } from '@/types';

interface DynamicFunctionParametersProps {
  method: AbiFunction | null;
  onChange: (params: Record<string, any>) => void;
}

export default function DynamicFunctionParameters({
  method,
  onChange
}: DynamicFunctionParametersProps) {
  const [parameters, setParameters] = useState<Record<string, string>>({});

  // Reset parameters when method changes
  useEffect(() => {
    if (method) {
      // Initialize with empty strings
      const initialParams = method.inputs.reduce<Record<string, string>>(
        (acc, input) => {
          acc[input.name || `param${Object.keys(acc).length}`] = '';
          return acc;
        },
        {}
      );
      setParameters(initialParams);
      // Call onChange in another useEffect to avoid state updates during render
    } else {
      setParameters({});
    }
  }, [method]);
  
  // Update parent component when parameters change
  useEffect(() => {
    onChange(parameters);
  }, [parameters, onChange]);

  const handleParamChange = (name: string, value: string) => {
    setParameters(prev => ({
      ...prev,
      [name]: value
    }));
    // We'll let the useEffect handle notifying the parent
  };

  if (!method || method.inputs.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-6">
        No parameters required for this function
      </div>
    );
  }

  const renderInputField = (input: AbiInputParameter, index: number) => {
    const paramName = input.name || `param${index}`;
    
    // Handle different Solidity types
    let placeholder = '';
    
    if (input.type.includes('address')) {
      placeholder = '0x...';
    } else if (input.type.includes('uint') || input.type.includes('int')) {
      placeholder = '0';
    } else if (input.type.includes('string')) {
      placeholder = 'Text value...';
    } else if (input.type.includes('bool')) {
      placeholder = 'true or false';
    } else if (input.type.includes('bytes')) {
      placeholder = '0x...';
    } else if (input.type.includes('tuple')) {
      placeholder = '{...}';
    } else if (input.type.includes('[]')) {
      placeholder = '[...]';
    }

    return (
      <div key={index} className="space-y-1">
        <Label htmlFor={`param-${index}`} className="text-xs">
          {input.name ? `${input.name} (${input.type})` : `Parameter ${index} (${input.type})`}
        </Label>
        <Input
          id={`param-${index}`}
          placeholder={placeholder}
          value={parameters[paramName] || ''}
          onChange={(e) => handleParamChange(paramName, e.target.value)}
          className="font-mono"
        />
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {method.inputs.map((input, index) => renderInputField(input, index))}
    </div>
  );
}