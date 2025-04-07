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
  
  if (typeof result === 'bigint') {
    return result.toString();
  }
  
  if (Array.isArray(result)) {
    return JSON.stringify(result, (_, value) => 
      typeof value === 'bigint' ? value.toString() : value, 2);
  }
  
  if (typeof result === 'object') {
    return JSON.stringify(result, (_, value) => 
      typeof value === 'bigint' ? value.toString() : value, 2);
  }
  
  return String(result);
}
