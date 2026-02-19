"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { Input, TextArea } from "@/components/FormInputs";
import { ImageUpload } from "@/components/ImageUpload";
import { VenueSelector } from "@/components/VenueSelector";
import { npcsApi, venuesApi, NPC, Venue } from "@/lib/api";

export default function NewNPCPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loadingVenues, setLoadingVenues] = useState(true);

  const [formData, setFormData] = useState<NPC>({
    name: "",
    description: "",
    avatar_url: "",
    venue_id: undefined,
    latitude: undefined,
    longitude: undefined,
    is_quest_giver: true,
    greeting_text: "Greetings, traveler!",
  });

  useEffect(() => {
    fetchVenues();
  }, []);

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
    setFormData({ ...formData, [field]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await npcsApi.create(formData);
      router.push("/npcs");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create NPC");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Create New NPC
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Define NPC details and location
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

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create NPC"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.push("/npcs")}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
