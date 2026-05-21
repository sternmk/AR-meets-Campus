import "./MuseumHud.css";

export default function MuseumHud({
  visible,
  statusText,

  collapsed,
  onToggleCollapsed,

  catalogValue,
  catalogOptions,
  onCatalogChange,

  onPlace,
  onDelete,
  deleteDisabled,

  onExitXR,
  exitDisabled,

  onMarkUiInteraction,
}) {
  if (!visible) return null;

  return (
    <div className={`museum-hud ${collapsed ? "collapsed" : ""}`}>
      {/* Topbar */}
      <div className="hud-topbar hud-interactive">
        <button className="hud-btn" disabled>
          Enter VR
        </button>

        <button className="hud-btn" disabled>
          Enter AR
        </button>

        <button
          className="hud-btn"
          onClick={() => {
            onMarkUiInteraction?.();
            onExitXR?.();
          }}
          disabled={exitDisabled}
        >
          Exit XR
        </button>

        <button
          className="hud-btn"
          onClick={() => {
            onMarkUiInteraction?.();
            onToggleCollapsed?.();
          }}
        >
          {collapsed ? "Show UI" : "Hide UI"}
        </button>
      </div>

      {/* Panel */}
      <div className="hud-panel hud-interactive">
        <div className="hud-row">
          <div className="hud-label">AR mode</div>
        </div>

        <div className="hud-row">
          <div className="hud-label">Objekt</div>

          <select
            className="hud-select"
            value={catalogValue}
            onChange={(e) => {
              onMarkUiInteraction?.();
              onCatalogChange?.(e.target.value);
            }}
          >
            {catalogOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            className="hud-btn hud-btn-primary"
            onClick={() => {
              onMarkUiInteraction?.();
              onPlace?.();
            }}
          >
            Place
          </button>

          <button
            className="hud-btn hud-btn-danger"
            onClick={() => {
              onMarkUiInteraction?.();
              onDelete?.();
            }}
            disabled={deleteDisabled}
          >
            Delete
          </button>
        </div>

        <div className="hud-row">
          <div className="hud-status">
            <div className="hud-status-title">Info</div>
            <div className="hud-status-text">{statusText || "—"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
