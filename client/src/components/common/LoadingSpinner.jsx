const LoadingSpinner = ({ label = "Loading..." }) => (
  <div className="flex items-center justify-center py-12">
    <div className="panel-soft flex items-center gap-3 rounded-full px-5 py-3">
      <div className="accent-dot h-3 w-3 animate-pulse rounded-full" />
      <span className="section-copy text-sm">{label}</span>
    </div>
  </div>
);

export default LoadingSpinner;
