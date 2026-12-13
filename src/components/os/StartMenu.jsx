import Icon from "../../os/icons.jsx";
import { APPS } from "../../os/apps.jsx";

export default function StartMenu({ onOpen, onShutDown }) {
  return (
    <div className="os-menu" onPointerDown={(e) => e.stopPropagation()}>
      <div className="os-mhead">
        <Icon name="start" size={26} on />
        <div>
          Cashmere Blanche Alin
          <small>murb</small>
        </div>
      </div>

      {APPS.filter((a) => !a.readme).map((a) => (
        <button key={a.id} className="os-mitem" onClick={() => onOpen(a.id)}>
          <Icon name={a.icon} size={17} />
          {a.label}
        </button>
      ))}

      <div className="os-msep" />

      <button className="os-mitem" onClick={onShutDown}>
        <Icon name="power" size={17} />
        shut down
      </button>
    </div>
  );
}
