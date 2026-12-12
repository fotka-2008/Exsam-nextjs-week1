export default function RootLoading() {
  return (
    <div className="container" style={{ paddingTop: 112, paddingBottom: 64 }}>
      <div className="skeleton" style={{ height: 340, marginBottom: 32 }} />
      <div className="movies-grid">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="skeleton" style={{ aspectRatio: '2 / 3' }} />
        ))}
      </div>
    </div>
  );
}
