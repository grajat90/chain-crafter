export type RequestType = "read" | "write" | "simulate";

export type AbiSource = "fetch" | "file" | "json";

export interface Chain {
  id: number;
  name: string;
  network: string;
  logoUrl: string;
}

export interface AdvancedOptions {
  blockNumber?: string;
  gasLimit?: string;
  sender?: string;
  maxFeePerGas?: string;
  value?: string; // For payable functions - amount of ETH to send
}

export interface AbiInputParameter {
  name: string;
  type: string;
  components?: AbiInputParameter[];
}

export interface AbiOutputParameter {
  name: string;
  type: string;
  components?: AbiOutputParameter[];
}

export interface AbiFunction {
  type: 'function';
  name: string;
  inputs: AbiInputParameter[];
  outputs?: AbiOutputParameter[];
  stateMutability: 'pure' | 'view' | 'nonpayable' | 'payable';
  description?: string;
}

export interface InteractionResult {
  status: "success" | "error";
  data?: any;
  error?: string;
  decoded?: {
    label: string;
    value: string;
  };
  hash?: string;
  receipt?: any;
  debug?: any;
  requestInfo: {
    method: string;
    contract: string;
    parameters: Record<string, any>;
    network: string;
    blockNumber?: string;
    value?: string; // ETH value for payable functions
  };
}
