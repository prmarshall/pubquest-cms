"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { Input, TextArea, Select } from "@/components/FormInputs";
import {
  questsApi,
  npcsApi,
  QuestDefinition,
  ObjectiveDefinition,
  NPC,
} from "@/lib/api";

export default function EditQuestPage() {
  const router = useRouter();
  const params = useParams();
  const questId = parseInt(params.id as string);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<QuestDefinition | null>(null);
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [loadingNpcs, setLoadingNpcs] = useState(true);

  useEffect(() => {
    fetchQuest();
    fetchNpcs();
  }, [questId]);

  const fetchQuest = async () => {
    try {
      setLoading(true);
      const response = await questsApi.getById(questId);
      setFormData(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load quest");
    } finally {
      setLoading(false);
    }
  };

  const fetchNpcs = async () => {
    try {
      const response = await npcsApi.getAll();
      setNpcs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to load NPCs:", err);
      setNpcs([]);
    } finally {
      setLoadingNpcs(false);
    }
  };

  const updateField = (field: keyof QuestDefinition, value: any) => {
    if (!formData) return;
    setFormData({ ...formData, [field]: value });
  };

  const addObjective = () => {
    if (!formData) return;
    const newObjective: ObjectiveDefinition = {
      order_index: formData.objectives.length,
      description: "",
      type: "LOCATION",
      target_value: "",
      target_count: 1,
      reward_xp: 0,
      reward_gold: 0,
    };
    setFormData({
      ...formData,
      objectives: [...formData.objectives, newObjective],
    });
  };

  const updateObjective = (
    index: number,
    field: keyof ObjectiveDefinition,
    value: any,
  ) => {
    if (!formData) return;
    const objectives = [...formData.objectives];
    objectives[index] = { ...objectives[index], [field]: value };
    setFormData({ ...formData, objectives });
  };

  const removeObjective = (index: number) => {
    if (!formData) return;
    const objectives = formData.objectives.filter((_, i) => i !== index);
    // Re-index
    objectives.forEach((obj, i) => {
      obj.order_index = i;
    });
    setFormData({ ...formData, objectives });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    setSaving(true);
    setError(null);

    try {
      await questsApi.update(questId, formData);
      router.push("/quests");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update quest");
      setSaving(false);
    }
  };

  const objectiveTypes = [
    { value: "LOCATION", label: "Location Visit" },
    { value: "SPEND", label: "Spend Money" },
    { value: "COLLECT", label: "Collect Items" },
    { value: "KILL", label: "Defeat Enemies" },
    { value: "TALK", label: "Talk to NPC" },
    { value: "REACH_LEVEL", label: "Reach Level" },
  ];

  const categories = [
    { value: "MAIN_STORY", label: "Main Story" },
    { value: "SIDE_QUEST", label: "Side Quest" },
    { value: "DAILY", label: "Daily" },
    { value: "WEEKLY", label: "Weekly" },
    { value: "TUTORIAL", label: "Tutorial" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading quest...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !formData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
          <Button onClick={() => router.push("/quests")} className="mt-4">
            Back to Quests
          </Button>
        </div>
      </div>
    );
  }

  if (!formData) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Edit Quest
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Update quest details and objectives
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <Card title="Basic Information" className="mb-6">
            <Input
              label="Quest Title *"
              placeholder="Enter quest title"
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
              required
            />

            <TextArea
              label="Description *"
              placeholder="Enter quest description"
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={4}
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Category"
                options={categories}
                value={formData.category}
                onChange={(e) => updateField("category", e.target.value)}
              />

              <div className="flex items-end">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_repeatable}
                    onChange={(e) =>
                      updateField("is_repeatable", e.target.checked)
                    }
                    className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Repeatable Quest
                  </span>
                </label>
              </div>
            </div>

            {formData.is_repeatable && (
              <Input
                label="Cooldown (hours)"
                type="number"
                placeholder="24"
                value={formData.cooldown_hours || ""}
                onChange={(e) =>
                  updateField(
                    "cooldown_hours",
                    parseInt(e.target.value) || undefined,
                  )
                }
              />
            )}
          </Card>

          {/* Rewards */}
          <Card title="Rewards" className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="XP Reward *"
                type="number"
                value={formData.reward_xp}
                onChange={(e) =>
                  updateField("reward_xp", parseInt(e.target.value))
                }
                required
                min="0"
              />

              <Input
                label="Gold Reward *"
                type="number"
                value={formData.reward_gold}
                onChange={(e) =>
                  updateField("reward_gold", parseInt(e.target.value))
                }
                required
                min="0"
              />
            </div>
          </Card>

          {/* NPC Assignment */}
          <Card title="NPC Assignment" className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Quest Giver NPC"
                options={[
                  { value: "", label: "No NPC" },
                  ...npcs.map((npc) => ({
                    value: String(npc.id),
                    label: npc.name,
                  })),
                ]}
                value={
                  formData.giver_npc_id ? String(formData.giver_npc_id) : ""
                }
                onChange={(e) =>
                  updateField(
                    "giver_npc_id",
                    e.target.value ? parseInt(e.target.value) : undefined,
                  )
                }
                disabled={loadingNpcs}
              />

              <Select
                label="Turn-in NPC"
                options={[
                  { value: "", label: "Same as Quest Giver" },
                  ...npcs.map((npc) => ({
                    value: String(npc.id),
                    label: npc.name,
                  })),
                ]}
                value={
                  formData.turn_in_npc_id ? String(formData.turn_in_npc_id) : ""
                }
                onChange={(e) =>
                  updateField(
                    "turn_in_npc_id",
                    e.target.value ? parseInt(e.target.value) : undefined,
                  )
                }
                disabled={loadingNpcs}
              />
            </div>
          </Card>

          {/* Objectives */}
          <Card
            title="Quest Objectives"
            actions={
              <Button type="button" onClick={addObjective} size="sm">
                + Add Objective
              </Button>
            }
            className="mb-6"
          >
            {formData.objectives.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No objectives yet. Add one to get started.
              </div>
            ) : (
              <div className="space-y-4">
                {formData.objectives.map((obj, index) => (
                  <div
                    key={index}
                    className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        Objective {index + 1}
                      </h4>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => removeObjective(index)}
                      >
                        Remove
                      </Button>
                    </div>

                    <Select
                      label="Type"
                      options={objectiveTypes}
                      value={obj.type}
                      onChange={(e) =>
                        updateObjective(index, "type", e.target.value)
                      }
                    />

                    <Input
                      label="Description *"
                      placeholder="e.g., Visit 3 pubs"
                      value={obj.description}
                      onChange={(e) =>
                        updateObjective(index, "description", e.target.value)
                      }
                      required
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Target Value"
                        placeholder="e.g., venue ID, category"
                        value={obj.target_value}
                        onChange={(e) =>
                          updateObjective(index, "target_value", e.target.value)
                        }
                      />

                      <Input
                        label="Target Count"
                        type="number"
                        value={obj.target_count}
                        onChange={(e) =>
                          updateObjective(
                            index,
                            "target_count",
                            parseInt(e.target.value),
                          )
                        }
                        min="1"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="XP Reward"
                        type="number"
                        value={obj.reward_xp || 0}
                        onChange={(e) =>
                          updateObjective(
                            index,
                            "reward_xp",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        min="0"
                      />

                      <Input
                        label="Gold Reward"
                        type="number"
                        value={obj.reward_gold || 0}
                        onChange={(e) =>
                          updateObjective(
                            index,
                            "reward_gold",
                            parseInt(e.target.value) || 0,
                          )
                        }
                        min="0"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push("/quests")}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
