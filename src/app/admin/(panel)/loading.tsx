export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true" aria-label="Loading">
      <div className="mb-6 h-9 w-56 rounded-lg bg-line" />
      <div className="h-64 rounded-[18px] bg-white" />
    </div>
  );
}
