export default function Readme() {
  return (
    <div className="os-body">
      <h2>murbOS</h2>
      <p>
        This site is a small operating system. Every page is an app, the way it
        would be on a real desktop.
      </p>

      <h2>Start at the terminal</h2>
      <p>
        <span className="os-tag">murb.exe</span> is already open. Type{" "}
        <kbd>hello</kbd>, then <kbd>ls</kbd> to see everything it knows. Each
        command opens the window that goes with it, so you can reach any part of
        the site without touching an icon. <kbd>cat</kbd> does something else.
      </p>

      <h2>What is here</h2>
      <ul>
        <li><b>about me</b> — who she is, the long version</li>
        <li><b>experience</b> — what she is doing now, and what she has done</li>
        <li><b>web</b> — four longer reads, open as browser tabs: brain, a graph
          of what she has learned; dump, essays and loose thoughts; wips,
          unfinished ideas; world, code, films and photobooks</li>
        <li><b>game</b> — a runner. Space to jump, best score goes on the board</li>
        <li><b>guestbook</b> — build an avatar and leave a mark</li>
        <li><b>socials</b> — where to find her</li>
      </ul>

      <h2>Getting around</h2>
      <ul>
        <li>Open as many windows as you like, and switch with the taskbar</li>
        <li>Drag a window by its title bar, resize from any edge or corner</li>
        <li>Minimise, maximise and close at the top right</li>
        <li>The desktop changes colour to match whichever window you are in</li>
      </ul>

      <h2>Why it exists</h2>
      <p>
        I like making things, and I like them more when they do something. A page
        of links would have told you what I have built; this lets you open it,
        move it around and poke at it. Ideas feel real to me once they are
        clickable, so the portfolio ended up as one of the projects it is
        describing.
      </p>
      <p className="os-note">Thanks for coming by. Leave something in the guestbook.</p>
    </div>
  );
}
