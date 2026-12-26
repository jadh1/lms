import { defineAgent } from "eve";

const model = process.env.LEARNLEXEY_MODEL;
if (!model) {
  throw new Error(
    "Missing environment variable LEARNLEXEY_MODEL. Add it to .env.local (see .env.example).",
  );
}

export default defineAgent({ model });
