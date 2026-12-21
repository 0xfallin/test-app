/**
 * Original EmotradeX bot-showroom skeleton (`.sr-sk`), copied verbatim from the
 * captured `/app/bots` loading state.
 */
export default function BotsSkeleton() {
  return (
    <div className="dash sr2 sr-sk" aria-busy="true" aria-label="Loading the bot showroom">
      <div className="sr-sk-head">
        <div style={{ display: 'grid', gap: 8 }}>
          <span className="b" style={{ width: 130, height: 12 }} />
          <span className="b" style={{ width: 210, height: 30 }} />
          <span className="b" style={{ width: 240, height: 13 }} />
        </div>
        <span className="b" style={{ width: 118, height: 40, borderRadius: 999 }} />
      </div>
      <span className="b" style={{ height: 50, borderRadius: 999 }} />
      <span className="b" style={{ width: 150, height: 20, marginTop: 20 }} />
      <div className="sr-sk-card">
        <span className="b stage" />
        <div className="body">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span className="b" style={{ width: 140, height: 26 }} />
            <span className="b" style={{ width: 80, height: 26 }} />
          </div>
          <span className="b" style={{ height: 13 }} />
          <div className="sr-sk-tiles">
            <span className="b" style={{ height: 58, borderRadius: 16 }} />
            <span className="b" style={{ height: 58, borderRadius: 16 }} />
            <span className="b" style={{ height: 58, borderRadius: 16 }} />
          </div>
          <span className="b" style={{ height: 54, borderRadius: 18 }} />
        </div>
      </div>
      <div className="sr-sk-minis">
        {[0, 1].map((i) => (
          <div className="sr-sk-card" key={i}>
            <span className="b stage" />
            <div className="body">
              <span className="b" style={{ width: '70%', height: 18 }} />
              <span className="b" style={{ width: '80%', height: 14 }} />
              <span className="b" style={{ width: '55%', height: 12 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <span className="b" style={{ width: 64, height: 24 }} />
                <span className="b" style={{ width: 44, height: 44, borderRadius: 999 }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
