export default function Loading() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0B0C10] flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-blue-200 dark:border-gray-700 border-t-blue-600 dark:border-t-cyan-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Loading...</p>
      </div>
    </div>
  );
}