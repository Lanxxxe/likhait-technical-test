/**
 * Modal component for full Category CRUD management (Create, Read, Update, Delete)
 */

import React, { useState } from "react";
import { Category } from "../types";
import { Modal, TextField, Button } from "../vibes";
import { toTitleCase } from "../utils/stringUtils";
import { getCategoryEmoji } from "../constants/categoryEmojis";
import { COLORS } from "../constants/colors";

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onCreateCategory: (name: string) => Promise<void>;
  onUpdateCategory: (id: number, name: string) => Promise<void>;
  onDeleteCategory: (id: number) => Promise<void>;
}

export function CategoryManagerModal({
  isOpen,
  onClose,
  categories,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategoryManagerModalProps) {
  // Create state
  const [newCategoryName, setNewCategoryName] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete confirmation state
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCreateError("Category name cannot be blank");
      return;
    }

    setIsCreating(true);
    setCreateError("");
    try {
      await onCreateCategory(toTitleCase(trimmed));
      setNewCategoryName("");
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setIsCreating(false);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditError("");
  };

  const handleUpdate = async (id: number) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditError("Category name cannot be blank");
      return;
    }

    setIsUpdating(true);
    setEditError("");
    try {
      await onUpdateCategory(id, toTitleCase(trimmed));
      setEditingId(null);
      setEditName("");
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : "Failed to update category");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;

    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDeleteCategory(deletingCategory.id);
      setDeletingCategory(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setIsDeleting(false);
    }
  };

  const isOther = (name: string) => name.toLowerCase() === "other";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Categories" maxWidth="560px">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Add New Category Section */}
        <form
          onSubmit={handleCreate}
          style={{
            background: COLORS.secondary.s01,
            padding: "16px",
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            border: `1px solid ${COLORS.border}`,
          }}
        >
          <div style={{ fontSize: "0.9rem", fontWeight: 600, color: COLORS.text.primary }}>
            Add New Category
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <TextField
                placeholder="e.g. Cinema, Mall Of Asia"
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (createError) setCreateError("");
                }}
                error={createError}
                fullWidth
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              disabled={isCreating || !newCategoryName.trim()}
            >
              {isCreating ? "Adding..." : "+ Add"}
            </Button>
          </div>
          {newCategoryName.trim() && (
            <div style={{ fontSize: "0.8rem", color: COLORS.secondary.s07, fontStyle: "italic" }}>
              Will be saved as: <span>{getCategoryEmoji(toTitleCase(newCategoryName.trim()))}</span>{" "}
              <strong>{toTitleCase(newCategoryName.trim())}</strong>
            </div>
          )}
        </form>

        {/* Categories List Section */}
        <div>
          <div
            style={{
              fontSize: "0.875rem",
              fontWeight: 600,
              color: COLORS.secondary.s08,
              marginBottom: "8px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Existing Categories ({categories.length})
          </div>

          <div
            style={{
              maxHeight: "320px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              paddingRight: "4px",
            }}
          >
            {categories.map((cat) => {
              const editing = editingId === cat.id;
              const defaultCategory = isOther(cat.name);

              return (
                <div
                  key={cat.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    background: editing ? "#f8fafc" : COLORS.background.main,
                    border: `1px solid ${editing ? COLORS.primary.main : COLORS.border}`,
                    borderRadius: "6px",
                    gap: "12px",
                  }}
                >
                  {editing ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center", width: "100%" }}>
                        <span style={{ fontSize: "1.25rem" }}>{getCategoryEmoji(editName || cat.name)}</span>
                        <div style={{ flex: 1 }}>
                          <TextField
                            value={editName}
                            onChange={(e) => {
                              setEditName(e.target.value);
                              if (editError) setEditError("");
                            }}
                            error={editError}
                            autoFocus
                            fullWidth
                          />
                        </div>
                        <Button
                          variant="primary"
                          onClick={() => handleUpdate(cat.id)}
                          disabled={isUpdating || !editName.trim()}
                        >
                          {isUpdating ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={cancelEdit}
                          disabled={isUpdating}
                        >
                          Cancel
                        </Button>
                      </div>
                      {editName.trim() && (
                        <span style={{ fontSize: "0.75rem", color: COLORS.secondary.s07, fontStyle: "italic" }}>
                          Preview: {toTitleCase(editName.trim())}
                        </span>
                      )}
                    </div>
                  ) : (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "1.25rem" }}>{getCategoryEmoji(cat.name)}</span>
                        <span style={{ fontWeight: 600, color: COLORS.text.primary }}>
                          {cat.name}
                        </span>
                        {defaultCategory && (
                          <span
                            style={{
                              fontSize: "0.7rem",
                              background: COLORS.secondary.s03,
                              color: COLORS.secondary.s08,
                              padding: "2px 6px",
                              borderRadius: "4px",
                              fontWeight: 500,
                            }}
                          >
                            Default
                          </span>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "6px" }}>
                        {!defaultCategory && (
                          <>
                            <Button
                              variant="secondary"
                              onClick={() => startEdit(cat)}
                              style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="danger"
                              onClick={() => setDeletingCategory(cat)}
                              style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                            >
                              Delete
                            </Button>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {deletingCategory && (
          <div
            style={{
              padding: "16px",
              background: "#FEF2F2",
              border: "1px solid #F87171",
              borderRadius: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ fontWeight: 700, color: "#991B1B" }}>
              Delete &quot;{deletingCategory.name}&quot; Category?
            </div>
            <div style={{ fontSize: "0.875rem", color: "#7F1D1D", lineHeight: 1.4 }}>
              All expenses currently under <strong>{deletingCategory.name}</strong> will be
              automatically reassigned to the default <strong>Other</strong> category.
            </div>

            {deleteError && (
              <div style={{ fontSize: "0.8rem", color: "#DC2626", fontWeight: 600 }}>
                {deleteError}
              </div>
            )}

            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <Button
                variant="secondary"
                onClick={() => setDeletingCategory(null)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </Button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", borderTop: `1px solid ${COLORS.border}`, paddingTop: "12px" }}>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
