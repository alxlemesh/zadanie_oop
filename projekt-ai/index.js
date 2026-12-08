import readline from "node:readline/promises";
import Anthropic from "@anthropic-ai/sdk";

try {
  process.loadEnvFile();
} catch {}

const client = new Anthropic();
const messages = [];
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
rl.on("close", () => process.exit(0));

console.log("Chat with Claude. Type /exit to quit.\n");

while (true) {
  const text = (await rl.question("You: ")).trim();
  if (text === "/exit") break;
  if (text === "") continue;

  messages.push({ role: "user", content: text });
  process.stdout.write("Claude: ");

  try {
    const stream = client.messages.stream({
      model: "claude-opus-5-5",
      max_tokens: 128000,
      messages,
    });
    stream.on("text", (delta) => process.stdout.write(delta));
    const message = await stream.finalMessage();

    if (message.stop_reason === "refusal") messages.pop();
    else messages.push({ role: "assistant", content: message.content });
    console.log("\n");
  } catch (error) {
    messages.pop();
    console.log(`Error: ${error.message}\n`);
  }
}

rl.close();
