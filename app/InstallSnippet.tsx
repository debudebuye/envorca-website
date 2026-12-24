"use client";

import { useState } from "react";

const DOWNLOAD_URL =
  "https://github.com/debudebuye/envorca/releases/download/nightly/envorca-windows-amd64.zip";

const POWER_SHELL_LINES = [
  `iwr -UseBasicParsing -O envorca.zip ${DOWNLOAD_URL}`,
  `tar -xf envorca.zip`,
  `.\\envorca.exe start`,
  `.\\envorca.exe doctor`,
];

const CMD_LINES = [
  `curl -L -o envorca.zip "${DOWNLOAD_URL}"`,
  `tar -xf envorca.zip`,
  `envorca.exe start`,
  `envorca.exe doctor`,
];

const SHELLS = [
  { id: "powershell", title: "PowerShell", prompt: "PS>", lines: POWER_SHELL_LINES },
  { id: "cmd", title: "CMD", prompt: "C:\\>", lines: CMD_LINES },
];

export default function InstallSnippet() {
  const [shellId, setShellId] = useState(SHELLS[0].id);
  const [copied, setCopied] = useState(false);
  const { title, prompt, lines } = SHELLS.find((s) => s.id === shellId) ?? SHELLS[0];

  const copy = async () => {
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="codeblock" aria-label={`Install Envorca from ${title}`}>
      <div className="codeblock__bar">
        <div className="codeblock__tabs" role="group" aria-label="Choose your shell">
          {SHELLS.map((s) => (
            <button
              key={s.id}
              className="codeblock__tab"
              type="button"
              aria-pressed={s.id === shellId}
              onClick={() => {
                setShellId(s.id);
                setCopied(false);
              }}
            >
              {s.title}
            </button>
          ))}
        </div>
        <button className="codeblock__copy" onClick={copy} type="button">
          {copied ? "copied" : "copy"}
        </button>
      </div>
      <pre>
        {lines.map((line, i) => (
          <div key={i} className="codeblock__line">
            <span className="codeblock__prompt">{prompt}</span>
            <code>{line}</code>
          </div>
        ))}
      </pre>
    </div>
  );
}
