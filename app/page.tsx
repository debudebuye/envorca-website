import InstallSnippet from "./InstallSnippet";
import ThemeToggle from "./ThemeToggle";

const DOWNLOAD_URL =
  "https://github.com/debudebuye/envorca/releases/download/nightly/envorca-windows-amd64.zip";
const GITHUB_URL = "https://github.com/debudebuye/envorca";
const VERSION = "0.1.0-dev";

const features = [
  {
    tag: "detect",
    title: "Detects",
    body: "Eight probes cover the whole WSL2 + Docker stack: daemon, Windows OS, virtualization firmware and services, WSL lifecycle, Linux kernel version, DNS inside WSL, memory, and the container runtime.",
  },
  {
    tag: "watch",
    title: "Watches",
    body: "The daemon re-checks every 5 minutes (configurable) and publishes an event when a component changes state. It never boots an idle WSL distribution, and can optionally auto-apply repairs that need no confirmation.",
  },
  {
    tag: "explain",
    title: "Explains",
    body: "Every probe reports what is wrong, why it matters, and a recommendation — in plain language. No cryptic WSL error dumps.",
  },
  {
    tag: "fix",
    title: "Fixes",
    body: "Starts or restarts WSL, including to repair broken DNS, then verifies the result. Nothing disruptive runs until you confirm or pass --yes. Other problems, such as a stopped Docker daemon or an outdated kernel, get a recommended manual fix.",
  },
  {
    tag: "remember",
    title: "Remembers",
    body: "Diagnostic snapshots and repair outcomes are stored in a local SQLite database with bounded retention.",
  },
  {
    tag: "stream",
    title: "Streams",
    body: "A real-time event bus surfaces daemon activity as it happens, with a replay buffer so nothing is missed.",
  },
];

const probes = [
  "daemon",
  "windows",
  "virtualization",
  "wsl",
  "linux_kernel",
  "network",
  "resources",
  "container_runtime",
];

const commands: Array<[string, string]> = [
  ["envorca doctor", "Diagnose the whole WSL2 + Docker stack, in plain language"],
  ["envorca repair [--yes]", "Propose and apply safe repair actions (--yes skips the prompt)"],
  ["envorca status", "Quick overall health summary"],
  ["envorca events [--replay=false]", "Stream daemon events; replays recent events first by default"],
  ["envorca history [--limit N]", "Recorded diagnostic snapshots and repair outcomes"],
  ["envorca start | stop", "Launch / gracefully shut down the daemon"],
  ["envorca ping", "Check daemon liveness and version"],
  ["envorca version", "Print the CLI version and build commit"],
];

type TerminalLine = {
  cmd?: string;
  /** Table row: component, status, notes. */
  row?: [string, string, string];
  cls?: string;
  st?: "ok" | "err";
};

const healthyLines: TerminalLine[] = [
  { cmd: "$ envorca doctor" },
  { cmd: "" },
  { row: ["COMPONENT", "STATUS", "NOTES"], cls: "dim" },
  { row: ["daemon", "HEALTHY", "daemon running"], st: "ok" },
  { row: ["windows", "HEALTHY", "Windows 10.0 (build 22631)"], st: "ok" },
  { row: ["virtualization", "HEALTHY", "CPU virtualization and Virtual Machine Platform available"], st: "ok" },
  { row: ["wsl", "HEALTHY", "WSL2 ready; default distro Ubuntu-24.04 (running)"], st: "ok" },
  { row: ["linux_kernel", "HEALTHY", "6.6.13.1-2"], st: "ok" },
  { row: ["network", "HEALTHY", "DNS works inside Ubuntu-24.04"], st: "ok" },
  { row: ["resources", "HEALTHY", "memory: 31.8 GB installed, 14.2 GB available"], st: "ok" },
  { row: ["container_runtime", "HEALTHY", "Docker ready (server 27.5.1); 3 running, 5 total"], st: "ok" },
  { cmd: "" },
  { cmd: "  Overall: HEALTHY", st: "ok" },
  { cmd: "  Summary: 0 problems detected — the environment is healthy.", cls: "dim" },
];

const repairLines: TerminalLine[] = [
  { cmd: "$ envorca doctor" },
  { cmd: "  ...", cls: "dim" },
  { row: ["network", "CRITICAL", "DNS fails inside Ubuntu-24.04 but works on Windows"], st: "err" },
  { cmd: "        Why: Package managers, git and docker pulls inside WSL cannot reach the internet. ...", cls: "dim" },
  { cmd: "        Recommend: Restart WSL (`envorca repair` can do it). ...", cls: "dim" },
  { cmd: "        Code: WSL_DNS_FAILED", cls: "dim" },
  { cmd: "" },
  { cmd: "$ envorca repair" },
  { cmd: "Envorca can fix 1 issue(s):" },
  { cmd: "" },
  { cmd: "  network.restart_wsl: Restart WSL to repair DNS requires confirmation" },
  { cmd: "        Stops and restarts the WSL virtual machine so it regenerates its DNS settings. ...", cls: "dim" },
  { cmd: "" },
  { cmd: "Apply these repairs now? [y/N]: y" },
  { cmd: "  network.restart_wsl: ok (verified)", st: "ok" },
  { cmd: "" },
  { cmd: "All repairs applied. Run 'envorca doctor' to confirm." },
];

function highlightStatus(text: string) {
  return text.split(/\b(HEALTHY|CRITICAL)\b/).map((part, i) => {
    if (part === "HEALTHY") return <span key={i} className="st--ok">{part}</span>;
    if (part === "CRITICAL") return <span key={i} className="st--err">{part}</span>;
    return part;
  });
}

function TerminalRow({ cmd = "", row, cls = "", st }: TerminalLine) {
  // Leading spaces become padding so wrapped text keeps its indentation.
  const indent = row ? 2 : cmd.length - cmd.trimStart().length;
  return (
    <div
      className={`terminal__line ${cls}`}
      style={indent ? { paddingLeft: `${indent}ch` } : undefined}
    >
      {st && (
        <span className={`st st--${st}`} aria-hidden="true">
          ●
        </span>
      )}
      {row ? (
        <span className="terminal__row">
          <span className="terminal__name">{row[0]}</span>
          <span className="terminal__status">{highlightStatus(row[1])}</span>
          <span className="terminal__notes">{row[2]}</span>
        </span>
      ) : (
        highlightStatus(cmd.trimStart())
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <nav className="nav">
        <a className="nav__brand" href="#top">
          <span className="nav__mark" aria-hidden="true" />
          <span className="nav__name">ENVORCA</span>
          <span className="nav__ver">{VERSION}</span>
        </a>
        <div className="nav__links">
          <a href="#terminal">&gt; demo</a>
          <a href="#features">features</a>
          <a href="#install">install</a>
          <a href="#usage">cli</a>
        </div>
        <ThemeToggle />
        <a
          className="btn nav__cta"
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
      </nav>

      <header id="top" className="hero">
        <div className="chips">
          <span className="chip">{VERSION}</span>
          <span className="chip">WSL2</span>
          <span className="chip">Windows 10/11</span>
          <span className="chip">Apache-2.0</span>
        </div>

        <h1 className="hero__title">
          Linux development on Windows{" "}
          <span className="accent hero__punch">
            just works.
            <span className="cursor" aria-hidden="true" />
          </span>
        </h1>
        <p className="hero__sub">
          Envorca is a local daemon that manages WSL2 and Docker behind your Windows dev
          workflow — it watches your environment, explains what broke in plain
          language, and repairs it safely. No admin rights. No TCP
          listener. Diagnostic history stays on your machine.
        </p>

        <div className="hero__actions">
          <a className="btn btn--primary" href={DOWNLOAD_URL}>
            ↓ Download for Windows
          </a>
          <a className="btn btn--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </div>
        <p className="hero__meta">
          envorca-windows-amd64.zip · no installer · rebuilt on every push to main
        </p>
      </header>

      <main>
        <section id="terminal" className="section section--demo">
          <SectionLabel>example output</SectionLabel>
          <h2>It tells you what broke — and fixes it</h2>
          <Terminal title="broken DNS inside WSL — diagnosed and repaired" lines={repairLines} />
          <Terminal title="envorca doctor — 8 health probes" lines={healthyLines} />
        </section>

        <section id="features" className="section">
          <SectionLabel>what it does</SectionLabel>
          <h2>One command, eight probes, zero guesswork</h2>
          <div className="cards">
            {features.map((f) => (
              <article key={f.tag} className="card">
                <span className="card__tag">// {f.tag}</span>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </article>
            ))}
          </div>
          <div className="probes">
            {probes.map((p) => (
              <span key={p} className="probe">
                {p}
              </span>
            ))}
          </div>
        </section>

        <section id="install" className="section">
          <SectionLabel>install in 30s</SectionLabel>
          <h2>Setup</h2>
          <InstallSnippet />
          <p className="setup-hint">
            Prefer to do it by hand? <a href={DOWNLOAD_URL}>Download the zip</a>, unzip
            it, and keep <code>envorca.exe</code> and <code>envorcad.exe</code> in the
            same folder so the CLI can find the daemon. <code>start</code> runs the
            daemon in the background; <code>doctor</code> checks your environment.
          </p>
          <div className="note">
            <strong>Requirements:</strong> Windows 10/11 with WSL2 enabled ({" "}
            <code>wsl --install -d Ubuntu</code>), a user distro as WSL default, and
            Docker — optional: Docker Desktop with WSL integration, or a docker CLI
            inside the distro. Envorca ships as two binaries; no Go runtime required.
          </div>
        </section>

        <section id="usage" className="section">
          <SectionLabel>command reference</SectionLabel>
          <h2>CLI</h2>
          <div className="cmdtable-wrap">
            <table className="cmdtable">
              <tbody>
                {commands.map(([cmd, desc]) => (
                  <tr key={cmd}>
                    <th scope="row">
                      <code>{cmd}</code>
                    </th>
                    <td>{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <SectionLabel>under the hood</SectionLabel>
          <h2>Daemon + thin client</h2>
          <p className="how-body">
            The CLI dials the daemon over local IPC — a named pipe on Windows (
            <code>{"\\\\.\\pipe\\envorca"}</code>, SDDL-protected), a Unix socket on Linux — and renders responses. All
            infrastructure logic lives in the daemon: it talks to WSL2 via{" "}
            <code>wsl.exe</code> argument slices, never shell strings, and reaches
            containers through a runtime-driver interface. Nothing listens on TCP,
            and nothing requires elevation.
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>
          <a href={GITHUB_URL}>github.com/debudebuye/envorca</a> · Apache-2.0 · CI
          rebuilds this site&apos;s download link on every push
        </p>
        <p className="footer__mono">
          powerful infrastructure underneath · simple experience on top
        </p>
      </footer>
    </>
  );
}

function Terminal({ title, lines }: { title: string; lines: TerminalLine[] }) {
  return (
    <div className="terminal">
      <div className="terminal__bar">
        <span className="terminal__title">{title}</span>
      </div>
      <div className="terminal__body">
        {lines.map((l, i) => (
          <TerminalRow key={i} {...l} />
        ))}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section__label">// {children}</p>;
}