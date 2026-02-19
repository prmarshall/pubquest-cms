import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">
            🍺 PubQuest CMS
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Content Management System for Quest Creation
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Quests Card */}
          <Link
            href="/quests"
            className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary-500"
          >
            <div className="text-4xl mb-4">📜</div>
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
              Quest Management
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Create, edit, and manage quests, objectives, and rewards
            </p>
            <div className="mt-4 text-primary-600 font-semibold">
              Manage Quests →
            </div>
          </Link>

          {/* NPCs Card */}
          <Link
            href="/npcs"
            className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary-500"
          >
            <div className="text-4xl mb-4">🧙</div>
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
              NPC Management
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Manage NPCs, quest givers, and dialogue trees
            </p>
            <div className="mt-4 text-primary-600 font-semibold">
              Manage NPCs →
            </div>
          </Link>

          {/* Dashboard Card */}
          <Link
            href="/dashboard"
            className="block p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary-500"
          >
            <div className="text-4xl mb-4">📊</div>
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
              Dashboard
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              View statistics and overview of content
            </p>
            <div className="mt-4 text-primary-600 font-semibold">
              View Dashboard →
            </div>
          </Link>

          {/* Coming Soon Card */}
          <div className="p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg border-2 border-gray-200 dark:border-gray-700 opacity-60">
            <div className="text-4xl mb-4">⚔️</div>
            <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
              Enemy Management
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Create and manage enemies and combat encounters
            </p>
            <div className="mt-4 text-gray-400 font-semibold">
              Coming Soon...
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-sm text-gray-500">
          <p>
            Backend API:{" "}
            {process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}
          </p>
        </div>
      </div>
    </div>
  );
}
