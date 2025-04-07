import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="mt-8 text-center text-gray-400 text-xs"
    >
      <p>BlockQuery • Built with wagmi, viem, and RainbowKit</p>
    </motion.footer>
  );
}
