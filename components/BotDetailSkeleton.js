/**
 * Original EmotradeX bot-detail skeleton (`.bd-skel`), copied verbatim from the
 * captured `/app/bots/[kind]` loading state.
 */
export default function BotDetailSkeleton() {
  return (
    <div className="bd-page bd-skel" aria-busy="true" aria-label="Loading the bot">
      <div className="bd-grid">
        <div className="bd-left">
          <div className="bd-hero">
            <span className="b" />
          </div>
          <div className="bd-id" style={{ display: 'grid', gap: 10 }}>
            <span className="b" style={{ width: 200, height: 40 }} />
            <span className="b" style={{ width: 150, height: 18 }} />
          </div>
          <div className="bd-stats">
            <span className="b" style={{ height: 58, borderRadius: 18 }} />
            <span className="b" style={{ height: 58, borderRadius: 18 }} />
            <span className="b" style={{ height: 58, borderRadius: 18 }} />
          </div>
        </div>
        <div className="bd-right" style={{ marginTop: 14 }}>
          <span className="b" style={{ width: 110, height: 12 }} />
          <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', gap: 12 }}>
            <span className="b" style={{ width: 52, height: 52, borderRadius: 999 }} />
            <span className="b" style={{ height: 96, borderRadius: 22 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', gap: 12 }}>
            <span className="b" style={{ width: 52, height: 52, borderRadius: 999 }} />
            <span className="b" style={{ height: 96, borderRadius: 22 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '52px 1fr', gap: 12 }}>
            <span className="b" style={{ width: 52, height: 52, borderRadius: 999 }} />
            <span className="b" style={{ height: 96, borderRadius: 22 }} />
          </div>
          <span className="b" style={{ height: 260, borderRadius: 26 }} />
        </div>
      </div>
    </div>
  );
}
