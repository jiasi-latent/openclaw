import { describe, expect, it } from "vitest";
import { mountApp, registerAppMountHooks } from "./test-helpers/app-mount.ts";

registerAppMountHooks();

describe("chat markdown rendering", () => {
  it("copies only the rendered fenced code block text", async () => {
    const app = mountApp("/chat");
    await app.updateComplete;

    let clipboardText = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          clipboardText = text;
        },
      },
    });

    app.connected = true;
    app.hasEverConnected = true;
    app.chatMessages = [
      {
        role: "assistant",
        content: [
          "Here is the command:",
          "",
          "```bash",
          "echo hello",
          'printf "world"',
          "```",
          "",
          "Use it carefully.",
        ].join("\n"),
        timestamp: Date.now(),
      },
    ];

    await app.updateComplete;

    const copyButton = app.querySelector<HTMLButtonElement>(".chat-code-copy-btn");
    expect(copyButton).not.toBeNull();

    copyButton?.click();

    await new Promise((resolve) => window.setTimeout(resolve, 0));

    expect(clipboardText).toBe(["echo hello", 'printf "world"'].join("\n"));
  });

  it("renders markdown inside tool output sidebar", async () => {
    const app = mountApp("/chat");
    await app.updateComplete;

    const timestamp = Date.now();
    app.chatMessages = [
      {
        role: "assistant",
        content: [
          { type: "toolcall", name: "noop", arguments: {} },
          { type: "toolresult", name: "noop", text: "Hello **world**" },
        ],
        timestamp,
      },
    ];

    await app.updateComplete;

    const toolCards = Array.from(app.querySelectorAll<HTMLElement>(".chat-tool-card"));
    const toolCard = toolCards.find((card) =>
      card.querySelector(".chat-tool-card__preview, .chat-tool-card__inline"),
    );
    expect(toolCard).not.toBeUndefined();
    toolCard?.click();

    await app.updateComplete;

    const strong = app.querySelector(".sidebar-markdown strong");
    expect(strong?.textContent).toBe("world");
  });
});
