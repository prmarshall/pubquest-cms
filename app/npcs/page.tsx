"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { npcsApi, NPC } from "@/lib/api";

export default function NPCsPage() {
  const [npcs, setNPCs] = useState<NPC[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNPCs();
  }, []);

  const fetchNPCs = async () => {
    try {
      setLoading(true);
      const response = await npcsApi.getAll();
      setNPCs(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load NPCs");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this NPC?")) return;

    try {
      await npcsApi.delete(id);
      setNPCs(npcs.filter((npc) => npc.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to delete NPC");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              NPC Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create and manage non-player characters
            </p>
          </div>
          <Link href="/npcs/new">
            <Button variant="primary">+ Create NPC</Button>
          </Link>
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
              Loading NPCs...
            </p>
          </div>
        ) : npcs.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                No NPCs found.
              </p>
              <Link href="/npcs/new">
                <Button variant="primary" className="mt-4">
                  Create Your First NPC
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4">
            {npcs.map((npc) => (
              <Card key={npc.id}>
                <div className="flex items-start gap-4">
                  <img
                    src={npc.avatar_url || "/avatar-placeholder.svg"}
                    alt={npc.name}
                    className="w-16 h-16 rounded-full object-cover bg-gray-100 dark:bg-gray-800"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {npc.name}
                      </h3>
                      {npc.is_quest_giver && (
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          QUEST GIVER
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {npc.description}
                    </p>
                    <div className="flex gap-4 text-sm text-gray-500 dark:text-gray-400">
                      {npc.venue_name && <span>📍 {npc.venue_name}</span>}
                      <span>🗨️ "{npc.greeting_text}"</span>
                      {npc.quest_count !== undefined && npc.quest_count > 0 && (
                        <span>
                          📜 {npc.quest_count} Quest
                          {npc.quest_count !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/npcs/${npc.id}`}>
                      <Button variant="secondary" size="sm">
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(npc.id!)}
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
