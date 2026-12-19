const EmptyState = ({ icon = "🌱", title, description, action, className = "" }) => (
  <div className={`card flex flex-col items-center px-6 py-14 text-center animate-fade-up ${className}`}>
    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-4xl animate-float dark:bg-green-900/30">
      <span aria-hidden="true">{icon}</span>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-gray-600 dark:text-gray-400">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
