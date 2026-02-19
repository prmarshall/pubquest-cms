"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { questsApi, npcsApi } from "@/lib/api";

interface Stats {
  total_quests: number;
  main_story_count: number;
  side_quest_count: number;
  daily_count: number;
  repeatable_count: number;
  total_objectives: number;
}

export default function DashboardPage() {
  const [questStats, setQuestStats] = useState<Stats | null>(null);
  const [npcCount, setNPCCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [questStatsRes, npcsRes] = await Promise.all([
        questsApi.getStats(),
        npcsApi.getAll(),
      ]);
      setQuestStats(questStatsRes.data);
      setNPCCount(npcsRes.data.length);
    } catch (err) {
      console.error("Failed to load stats:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Overview of PubQuest content
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading statistics...
            </p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Quests */}
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">
                    {questStats?.total_quests || 0}
                  </div>
                  <div className="text-blue-100 text-sm font-medium">
                    Total Quests
                  </div>
                </div>
              </Card>

              {/* Total Objectives */}
              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">
                    {questStats?.total_objectives || 0}
                  </div>
                  <div className="text-green-100 text-sm font-medium">
                    Total Objectives
                  </div>
                </div>
              </Card>

              {/* Total NPCs */}
              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">{npcCount}</div>
                  <div className="text-purple-100 text-sm font-medium">
                    Total NPCs
                  </div>
                </div>
              </Card>

              {/* Repeatable Quests */}
              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <div className="text-center">
                  <div className="text-5xl font-bold mb-2">
                    {questStats?.repeatable_count || 0}
                  </div>
                  <div className="text-orange-100 text-sm font-medium">
                    Repeatable Quests
                  </div>
                </div>
              </Card>
            </div>

            {/* Quest Breakdown */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card title="Quest Categories">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="font-medium text-gray-900 dark:text-white">
                      Main Story
                    </span>
                    <span className="text-2xl font-bold text-primary-600">
                      {questStats?.main_story_count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="font-medium text-gray-900 dark:text-white">
                      Side Quests
                    </span>
                    <span className="text-2xl font-bold text-primary-600">
                      {questStats?.side_quest_count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="font-medium text-gray-900 dark:text-white">
                      Daily Quests
                    </span>
                    <span className="text-2xl font-bold text-primary-600">
                      {questStats?.daily_count || 0}
                    </span>
                  </div>
                </div>
              </Card>

              <Card title="Quick Actions">
                <div className="grid grid-cols-2 gap-4">
                  <Link href="/quests/new">
                    <Button variant="primary" className="w-full">
                      📜 New Quest
                    </Button>
                  </Link>
                  <Link href="/npcs/new">
                    <Button variant="primary" className="w-full">
                      🧙 New NPC
                    </Button>
                  </Link>
                  <Link href="/quests">
                    <Button variant="secondary" className="w-full">
                      View All Quests
                    </Button>
                  </Link>
                  <Link href="/npcs">
                    <Button variant="secondary" className="w-full">
                      View All NPCs
                    </Button>
                  </Link>
                </div>

                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    💡 Quick Tips
                  </h4>
                  <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                    <li>
                      • Start by creating NPCs before assigning them to quests
                    </li>
                    <li>
                      • Use the LOCATION objective type for venue-based quests
                    </li>
                    <li>
                      • Set repeatable quests with cooldown periods for daily
                      content
                    </li>
                    <li>• Define clear objectives with appropriate rewards</li>
                  </ul>
                </div>
              </Card>
            </div>

            {/* System Info */}
            <Card title="System Information">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Backend API
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    CMS Version
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    1.0.0
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Last Updated
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {new Date().toLocaleDateString()}
                  </div>
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
