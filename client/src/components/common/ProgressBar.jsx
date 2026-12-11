/** Turns amber above 80% and red above 100%. */
export default function ProgressBar({ percent, color }) {
  const value = Math.max(0, Number(percent) || 0);
  const state = value > 100 ? 'over' : value > 80 ? 'warn' : 'ok';
  return (
    <div className="progress">
      <div
        className={`progress-fill ${state}`}
        style={{ width: `${Math.min(value, 100)}%`, ...(color && state === 'ok' && { background: color }) }}
      />
    </div>
  );
}
