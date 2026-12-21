/**
 * Original EmotradeX route loader — orb rings, tide wave, blinking dots.
 * Markup copied from the captured original app; label matches each original route.
 */
export default function EmotradexLoader({ label = 'Riding the tide' }) {
  return (
    <div className="ld" role="status" aria-live="polite">
      <div className="ld-orb">
        <i className="ld-ring r1" />
        <i className="ld-ring r2" />
        <i className="ld-ring r3" />
        <img
          className="exmark botmark"
          src="/brand/emotradex-mark-256.webp?v=3"
          width="60"
          height="60"
          alt=""
          aria-hidden="true"
          decoding="async"
          draggable="false"
        />
      </div>
      <div className="ld-tide" aria-hidden="true">
        <svg viewBox="0 0 400 40" preserveAspectRatio="none">
          <path className="t1" d="M0 20 Q50 0 100 20 T200 20 T300 20 T400 20 T500 20 T600 20 V40 H0Z" />
          <path className="t2" d="M0 24 Q50 6 100 24 T200 24 T300 24 T400 24 T500 24 T600 24 V40 H0Z" />
        </svg>
      </div>
      <p className="ld-t">
        {label}
        <span className="ld-dots"><b>.</b><b>.</b><b>.</b></span>
      </p>
    </div>
  );
}
