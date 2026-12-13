import Icon from "../../os/icons.jsx";
import { APPS } from "../../os/apps.jsx";

export default function DesktopIcons({ focusedId, onOpen }) {
  return (
    <div className="os-icons">
      {APPS.map((a) => (
        <button
          key={a.id}
          className={"os-icon" + (a.id === focusedId ? " here" : "")}
          data-id={a.id}
          onClick={() => onOpen(a.id)}
        >
          <Icon name={a.icon} size={34} />
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  );
}
