import React, { useState } from "react";
import { TextField, Button } from "../vibes";
import { toTitleCase } from "../utils/stringUtils";
import { getCategoryEmoji } from "../constants/categoryEmojis";

interface CategoryFormProps {
  onSubmit: (name: string) => Promise<void>;
  onCancel?: () => void;
}

export function CategoryForm({ onSubmit, onCancel }: CategoryFormProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) {
      setError("Category name is required");
      return;
    }

    setIsSubmitting(true);
    try {
      // Apply Title Case before submitting so the preview matches what gets saved
      await onSubmit(toTitleCase(trimmed));
      setName("");
      setError("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const previewStyle: React.CSSProperties = {
    fontSize: "0.8rem",
    color: "#6b7280",
    marginTop: "-0.5rem",
    fontStyle: "italic",
  };

  const buttonGroupStyle: React.CSSProperties = {
    display: "flex",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <TextField
        label="Category Name"
        type="text"
        placeholder="e.g. cinema, mall of Asia"
        value={name}
        onChange={handleNameChange}
        error={error}
        fullWidth
        required
        autoFocus
      />
      {name.trim() && (
        <p style={previewStyle}>
          Will be saved as: <span style={{ fontSize: "1.1rem" }}>{getCategoryEmoji(toTitleCase(name.trim()))}</span>{" "}
          <strong>{toTitleCase(name.trim())}</strong>
        </p>
      )}

      <div style={buttonGroupStyle}>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          fullWidth
        >
          {isSubmitting ? "Creating..." : "Create Category"}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
