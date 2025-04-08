import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
}

export function formatTokenAmount(amount: bigint, decimals: number = 18): string {
  if (!amount) return '0';
  const amountStr = amount.toString();
  
  if (amountStr.length <= decimals) {
    return '0.' + '0'.repeat(decimals - amountStr.length) + amountStr;
  }
  
  const integerPart = amountStr.slice(0, amountStr.length - decimals);
  const decimalPart = amountStr.slice(amountStr.length - decimals);
  
  // Format with commas for thousands
  const formattedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  
  // Trim trailing zeros in decimal part
  const trimmedDecimalPart = decimalPart.replace(/0+$/, '');
  
  if (trimmedDecimalPart.length > 0) {
    return `${formattedIntegerPart}.${trimmedDecimalPart}`;
  }
  
  return formattedIntegerPart;
}

export function formatResult(result: any): string {
  if (result === null || result === undefined) return 'null';
  
  // Handle BigInt values
  if (typeof result === 'bigint') {
    // For likely token amounts (big numbers), try to format them
    if (result > BigInt('1000000000000000')) {  // > 0.001 ETH
      return `${result.toString()} (${formatTokenAmount(result)} ETH)`;
    }
    return result.toString();
  }
  
  // Handle arrays with possible bigint values
  if (Array.isArray(result)) {
    try {
      // Format each item in the array
      const formattedArray = result.map(item => {
        if (typeof item === 'bigint') return item.toString();
        if (typeof item === 'object' && item !== null) return '(Object)';
        return item;
      });
      
      // For small arrays, display items directly
      if (result.length <= 5) {
        return JSON.stringify(formattedArray, null, 2);
      }
      
      // For large arrays, show summary and first few items
      return `Array(${result.length}) ${JSON.stringify(formattedArray.slice(0, 3), null, 2)}...`;
    } catch (error) {
      return `Array(${result.length}) [Unable to display]`;
    }
  }
  
  // Handle bytes/hexadecimal data - common in blockchain
  if (typeof result === 'string' && result.startsWith('0x')) {
    // If it looks like an address (typical length)
    if (result.length === 42) {
      return `${result} (Address: ${shortenAddress(result)})`;
    }
    
    // For shorter hex values, show as is
    if (result.length <= 18) {
      return result;
    }
    
    // For longer hex data, abbreviate
    return `${result.substring(0, 10)}...${result.substring(result.length - 8)} (${Math.floor((result.length - 2) / 2)} bytes)`;
  }
  
  // Handle other objects
  if (typeof result === 'object') {
    try {
      return JSON.stringify(result, (_, value) => 
        typeof value === 'bigint' ? value.toString() : value, 2);
    } catch (error) {
      return '[Complex Object]';
    }
  }
  
  // Default handling for other types
  return String(result);
}
