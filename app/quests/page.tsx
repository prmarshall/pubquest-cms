"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { questsApi, QuestListItem } from "@/lib/api";

export default function QuestsPage() {
  const [quests, setQuests] = useState<QuestListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    try {
      setLoading(true);
      const response = await questsApi.getAll();
      setQuests(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load quests");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this quest?")) return;

    try {
      await questsApi.delete(id);
      setQuests(quests.filter((q) => q.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to delete quest");
    }
  };

  const filteredQuests = quests.filter((q) => {
    if (filter === "all") return true;
    return q.category === filter;
  });

  const categories = [
    "all",
    "MAIN_STORY",
    "SIDE_QUEST",
    "DAILY",
    "WEEKLY",
    "TUTORIAL",
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Quest Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create and manage game quests
            </p>
          </div>
          <Link href="/quests/new">
            <Button variant="primary">+ Create Quest</Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === cat
                  ? "bg-primary-600 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              {cat.replace("_", " ")}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading quests...
            </p>
          </div>
        ) : filteredQuests.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No quests found.
              </p>
              <Link href="/quests/new">
                <Button variant="primary" className="mt-4">
                  Create Your First Quest
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredQuests.map((quest) => (
              <Card key={quest.id}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {quest.title}
                      </h3>
                      <span className="px-2 py-1 text-xs font-semibold rounded bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                        {quest.category}
                      </span>
                      {quest.is_repeatable && (
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          REPEATABLE
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {quest.description}
                    </p>
                    <div className="flex gap-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>⭐ {quest.reward_xp} XP</span>
                      <span>💰 {quest.reward_gold} Gold</span>
                      <span>📋 {quest.objective_count} Objectives</span>
                      {quest.giver_npc_name && (
                        <span>🧙 {quest.giver_npc_name}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Link href={`/quests/${quest.id}`}>
                      <Button variant="secondary" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(quest.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
