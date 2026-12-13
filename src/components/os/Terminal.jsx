import { useEffect, useRef, useState } from "react";

/* The same commands the site's home terminal already answers. Keeping them in
   one table makes it easy to keep this and the real terminal in step. */
const LS_ROWS = [
  ["bio", "murb\u2019s bio"],
  ["who", "who is she"],
  ["wyd", "what is she doing"],
  ["wya", "where to find her"],
  ["avatar", "make your avatar"],
  ["guestbook", "see who\u2019s visited"],
  ["game", "run, jump, chase a high score"],
  ["cat", "a small surprise"],
  ["reset", "forget my name and avatar"],
  ["bye", "until next time"],
];

const BIO =
  "murb is an AI researcher by day and an artist by night. She teaches machines to see and spend an unreasonable amount of time thinking about the brain. She also takes photos, makes films and music, and do strange little projects in between.";

const CATS = [
  "    /\\_____/\\\n   /  o   o  \\\n  ( ==  ^  == )\n   )         (\n  (           )\n ( (  )   (  ) )\n(__(__)___(__)__)'",
  "   /\\_/\\\n  ( o.o )\n   > ^ <\n  /     \\\n (       )\n  \\__|__/",
  "  /\\_/\\    /\\_/\\\n ( o.o )  ( -.- )\n  > ^ <    > ^ <\n /     \\  /     \\\n(       )(       )",
];

export default function Terminal({ focused, narrow, onOpen, onBrowse, onShutDown }) {
  const [lines, setLines] = useState([
    { kind: "prompt", text: "welcome back, friend!" },
    { kind: "big", text: "i\u2019m murb!" },
    { kind: "dim", html: "type <b>hello</b> to start" },
  ]);
  const [value, setValue] = useState("");
  const logRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (focused && !narrow) inputRef.current?.focus();
  }, [focused, narrow]);

  const push = (...items) => setLines((l) => [...l, ...items]);

  const run = (raw) => {
    const c = raw.trim().toLowerCase().replace(/[.?!,]+$/, "");
    if (!c) return;
    push({ kind: "prompt", text: raw });

    if (c === "clear") return setLines([]);
    if (["hello", "hi", "hey", "yo"].includes(c))
      return push({ kind: "out", html: "hey! good to see you. type <b>ls</b> to see what i can do." });
    if (c === "ls")
      return push({
        kind: "out",
        html:
          "here are the commands to find out more about murb!<br><br>" +
          LS_ROWS.map(([k, v]) =>
            `<b>${k}</b>${"&nbsp;".repeat(Math.max(1, 11 - k.length))}\u2192 <span class="os-dim">${v}</span>`
          ).join("<br>"),
      });
    if (c === "bio" || c === "murb") return push({ kind: "out", text: BIO });
    if (c === "who") { push({ kind: "out", text: "\u2192 who is she" }); return onOpen("about"); }
    if (c === "wyd") { push({ kind: "out", text: "\u2192 what is she doing" }); return onOpen("exp"); }
    if (c === "wya") { push({ kind: "out", text: "\u2192 where to find her" }); return onOpen("socials"); }
    if (c === "avatar") { push({ kind: "out", text: "\u2192 make your avatar" }); return onOpen("avatar"); }
    if (c === "guestbook" || c === "guests") { push({ kind: "out", text: "\u2192 the guestbook" }); return onOpen("guest"); }
    if (c === "game" || c === "play") { push({ kind: "out", text: "space to jump." }); return onOpen("game"); }
    if (c === "web") { push({ kind: "out", text: "\u2192 opening the browser" }); return onOpen("web"); }
    if (["brain", "dump", "wips", "wip", "world"].includes(c)) {
      const id = c === "wip" ? "wips" : c;
      push({ kind: "out", text: `\u2192 opening ${id} in the browser` });
      return onBrowse(id);
    }
    if (c === "cat" || c === "meow")
      return push({ kind: "art", text: CATS[Math.floor(Math.random() * CATS.length)] });
    if (c === "help")
      return push({ kind: "dim", html: "try <b>ls</b>." });
    if (["bye", "goodbye", "exit", "quit", "q"].includes(c)) {
      push({ kind: "out", text: "thanks for stopping by!" });
      // let the goodbye sit for a moment before the screen goes dark
      setTimeout(() => onShutDown && onShutDown(), 700);
      return;
    }
    if (c === "reset") return push({ kind: "dim", text: "nothing to forget yet." });

    push({ kind: "dim", text: `command not found: ${c}. type 'ls' to see what you can do.` });
  };

  const onKeyDown = (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    run(value);
    setValue("");
  };

  return (
    <div className="os-body bare" onClick={() => !narrow && inputRef.current?.focus()}>
      <div className="os-log" ref={logRef}>
        {lines.map((l, i) => {
          if (l.kind === "prompt")
            return (
              <div className="os-row" key={i}>
                <span className="os-caret">&#10095;</span>
                <span className="os-dim">{l.text}</span>
              </div>
            );
          if (l.kind === "big") return <div className="os-big" key={i}>{l.text}</div>;
          if (l.kind === "art") return <pre key={i}>{l.text}</pre>;
          const cls = l.kind === "dim" ? "os-dim" : "";
          return l.html
            ? <div className={cls} key={i} dangerouslySetInnerHTML={{ __html: l.html }} />
            : <div className={cls} key={i}>{l.text}</div>;
        })}
      </div>
      <div className="os-cmdline">
        <span className="os-caret">&#10095;</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck="false"
          aria-label="terminal input"
        />
      </div>
    </div>
  );
}
