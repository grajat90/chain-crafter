import { cn } from "@/lib/utils";
import { RequestType } from "@/types";
import { motion } from "framer-motion";

interface RequestTypeTabsProps {
  requestType: RequestType;
  setRequestType: (type: RequestType) => void;
}

export default function RequestTypeTabs({
  requestType,
  setRequestType
}: RequestTypeTabsProps) {
  const tabs: { value: RequestType; label: string; icon: string }[] = [
    { value: "read", label: "Read", icon: "ri-eye-line" },
    { value: "write", label: "Write", icon: "ri-edit-line" },
    { value: "simulate", label: "Simulate", icon: "ri-movie-line" }
  ];

  return (
    <div className="flex mb-6 bg-muted rounded-lg p-1">
      {tabs.map((tab) => (
        <motion.button
          key={tab.value}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setRequestType(tab.value)}
          className={cn(
            "flex-1 py-2 rounded-md flex justify-center items-center space-x-2 transition-all",
            requestType === tab.value
              ? "bg-primary text-white"
              : "text-gray-300 hover:text-white hover:bg-gray-700"
          )}
        >
          <i className={tab.icon}></i>
          <span>{tab.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
