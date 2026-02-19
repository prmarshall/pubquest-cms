"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Navigation from "@/components/Navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { Input, TextArea } from "@/components/FormInputs";
import { ImageUpload } from "@/components/ImageUpload";
import { VenueSelector } from "@/components/VenueSelector";
import DialogueEditor from "@/components/DialogueEditor";
import { npcsApi, venuesApi, NPC, Venue } from "@/lib/api";

export default function EditNPCPage() {
  const router = useRouter();
  const params = useParams();
  const npcId = parseInt(params.id as string);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<NPC | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loadingVenues, setLoadingVenues] = useState(true);

  useEffect(() => {
    fetchNPC();
    fetchVenues();
  }, [npcId]);

  const fetchNPC = async () => {
    try {
      setLoading(true);
      const response = await npcsApi.getById(npcId);
      setFormData(response.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load NPC");
    } finally {
      setLoading(false);
    }
  };

  const fetchVenues = async () => {
    try {
      const response = await venuesApi.getAll();
      setVenues(
        Array.isArray(response.data) ? response.data : response.data.data || [],
      );
    } catch (err) {
      console.error("Failed to load venues:", err);
      setVenues([]);
    } finally {
      setLoadingVenues(false);
    }
  };

  const updateField = (field: keyof NPC, value: any) => {
    if (!formData) return;
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    setSaving(true);
    setError(null);

    try {
      await npcsApi.update(npcId, formData);
      router.push("/npcs");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update NPC");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading NPC...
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
          <Button onClick={() => router.push("/npcs")} className="mt-4">
            Back to NPCs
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
            Edit NPC
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Update NPC details and location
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
              label="NPC Name *"
              placeholder="Enter NPC name"
              value={formData.name}
              onChange={(e) => updateField("name", e.target.value)}
              required
            />

            <TextArea
              label="Description *"
              placeholder="Enter NPC description"
              value={formData.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={4}
              required
            />

            <ImageUpload
              bucket="npcs"
              currentImageUrl={formData.avatar_url}
              onImageUploaded={(url) => updateField("avatar_url", url)}
              label="Avatar Image"
            />

            <Input
              label="Greeting Text *"
              placeholder="Greetings, traveler!"
              value={formData.greeting_text}
              onChange={(e) => updateField("greeting_text", e.target.value)}
              required
            />

            <div className="flex items-center mt-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_quest_giver}
                  onChange={(e) =>
                    updateField("is_quest_giver", e.target.checked)
                  }
                  className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Quest Giver
                </span>
              </label>
            </div>
          </Card>

          {/* Location */}
          <Card title="Location" className="mb-6">
            <VenueSelector
              selectedVenueId={formData.venue_id}
              selectedVenueName={
                formData.venue_id
                  ? venues.find((v) => v.id === formData.venue_id)?.name
                  : undefined
              }
              onSelect={(venue) => {
                updateField("venue_id", venue?.id || undefined);
              }}
              label="Venue"
            />
          </Card>

          {/* Associated Quests */}
          {formData.quests && formData.quests.length > 0 && (
            <Card title="Associated Quests" className="mb-6">
              <div className="space-y-2">
                {formData.quests.map((quest: any) => (
                  <div
                    key={quest.npc_quest_id}
                    className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded"
                  >
                    <div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {quest.quest_title}
                      </span>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Level: {quest.level_requirement} |{" "}
                        {quest.is_repeatable ? "Repeatable" : "One-time"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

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
              onClick={() => router.push("/npcs")}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </form>

        {/* Dialogue Editor - separate from form */}
        <Card title="Dialogue Tree" className="mt-6">
          <DialogueEditor npcId={npcId} npcName={formData.name} />
        </Card>
      </div>
    </div>
  );
}
