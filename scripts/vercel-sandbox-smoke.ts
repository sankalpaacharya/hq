import { Command, Sandbox } from "@vercel/sandbox";

const SOURCE_REPO = "https://github.com/vercel/sandbox-example-next.git";
const APP_DIR = "/vercel/sandbox";
const PORT = 3000;

function readArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function hasFlag(flag: string): boolean {
  return process.argv.includes(flag);
}

async function waitForCtrlC(): Promise<void> {
  console.log("Sandbox is live. Press Ctrl+C to stop it.");
  await new Promise<void>((resolve) => {
    const onSignal = () => resolve();
    process.once("SIGINT", onSignal);
    process.once("SIGTERM", onSignal);
  });
}

async function main() {
  if (!process.env.VERCEL_OIDC_TOKEN) {
    throw new Error(
      "Missing VERCEL_OIDC_TOKEN. Run `vercel env pull` first, then run this script with `bun --env-file=.env.local`.",
    );
  }

  const repoUrl = readArg("--repo") ?? SOURCE_REPO;
  const keepAlive = hasFlag("--keep-alive");

  console.log("Creating sandbox...");
  const sandbox = await Sandbox.create({
    source: { type: "git", url: repoUrl, depth: 1 },
    runtime: "node24",
    ports: [PORT],
    timeout: 10 * 60 * 1000,
  });

  let devCommand: Command | null = null;

  try {
    console.log(`Sandbox created: ${sandbox.sandboxId}`);
    console.log(`Public URL: ${sandbox.domain(PORT)}`);
    console.log(`Source repo: ${repoUrl}`);

    console.log("Installing dependencies in sandbox...");
    const install = await sandbox.runCommand({
      cmd: "npm",
      args: ["install", "--no-fund", "--no-audit"],
      cwd: APP_DIR,
    });
    const installOutput = await install.output("both");

    if (install.exitCode !== 0) {
      console.error(installOutput);
      throw new Error(`Install failed with exit code ${install.exitCode}`);
    }
    console.log("Install complete.");

    console.log("Starting Next.js app in detached mode...");
    devCommand = await sandbox.runCommand({
      cmd: "npm",
      args: ["run", "dev"],
      cwd: APP_DIR,
      detached: true,
    });

    console.log("Checking app health from inside the sandbox...");
    const health = await sandbox.runCommand({
      cmd: "bash",
      args: [
        "-lc",
        "for i in {1..60}; do curl -sSf http://127.0.0.1:3000 > /tmp/page.html 2>/dev/null && break; sleep 1; done; test -s /tmp/page.html && echo READY && wc -c /tmp/page.html && grep -o '<title>[^<]*</title>' /tmp/page.html | head -n 1",
      ],
    });

    const healthStdout = await health.stdout();
    const healthStderr = await health.stderr();
    console.log("Health check stdout:");
    console.log(healthStdout.trim());
    if (healthStderr.trim()) {
      console.log("Health check stderr:");
      console.log(healthStderr.trim());
    }

    if (health.exitCode !== 0) {
      throw new Error(`Health check failed with exit code ${health.exitCode}`);
    }

    console.log("Sandbox smoke test passed.");
    if (keepAlive) {
      console.log(`Use this URL in your iframe: ${sandbox.domain(PORT)}`);
      await waitForCtrlC();
    }
  } finally {
    if (devCommand) {
      try {
        await devCommand.kill("SIGTERM");
      } catch {
        // Ignore shutdown race conditions; sandbox stop below is authoritative.
      }
    }

    console.log("Stopping sandbox...");
    await sandbox.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
