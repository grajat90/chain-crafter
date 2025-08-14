import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const nodeEnv = process.env.NODE_ENV || "development";

const envFiles = [
	`.env`,
	`.env.local`,
	`.env.${nodeEnv}`,
	`.env.${nodeEnv}.local`,
];

for (const file of envFiles) {
	const fullPath = path.resolve(projectRoot, file);
	if (fs.existsSync(fullPath)) {
		dotenv.config({ path: fullPath, override: true });
	}
} 