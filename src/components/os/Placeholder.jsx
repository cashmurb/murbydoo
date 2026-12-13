// Stand in for a page that has not been moved into the OS yet. 
// Replace it by setting `Component` on the app in src/os/apps.jsx to the real page.
export default function Placeholder({ app }) {
  return (
    <div className="os-body">
      <h2>{app.title}</h2>
      <p>{app.blurb}</p>
      <p className="os-note">
        <span className="os-swatch" />
        This page&rsquo;s own accent. The chrome around it is the same on every page.
      </p>
    </div>
  );
}
