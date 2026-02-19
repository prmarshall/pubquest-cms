"use client";

import { useState, useEffect } from "react";
import { dialogueApi, DialogueNode, DialogueAction } from "@/lib/api";
import Button from "./Button";
import Card from "./Card";

interface DialogueEditorProps {
  npcId: number;
  npcName: string;
}

export default function DialogueEditor({
  npcId,
  npcName,
}: DialogueEditorProps) {
  const [nodes, setNodes] = useState<DialogueNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNode, setEditingNode] = useState<DialogueNode | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchDialogueNodes();
  }, [npcId]);

  const fetchDialogueNodes = async () => {
    try {
      setLoading(true);
      const response = await dialogueApi.getAll(npcId);
      setNodes(response.data.data);
    } catch (err) {
      console.error("Failed to load dialogue nodes:", err);
      setNodes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoot = () => {
    setEditingNode({
      npc_id: npcId,
      text: "",
      speaker: "NPC",
      is_root: true,
      actions: [],
    });
    setShowForm(true);
  };

  const handleCreateChild = (parentNode: DialogueNode) => {
    setEditingNode({
      npc_id: npcId,
      text: "",
      speaker: parentNode.speaker === "NPC" ? "PLAYER" : "NPC",
      parent_node_id: parentNode.id,
      is_root: false,
      actions: [],
    });
    setShowForm(true);
  };

  const handleEdit = (node: DialogueNode) => {
    setEditingNode({ ...node });
    setShowForm(true);
  };

  const handleDelete = async (nodeId: number) => {
    if (!confirm("Delete this dialogue node? This cannot be undone.")) return;

    try {
      await dialogueApi.delete(nodeId);
      await fetchDialogueNodes();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to delete dialogue node");
    }
  };

  const handleSave = async (node: DialogueNode) => {
    try {
      if (node.id) {
        await dialogueApi.update(node.id, node);
      } else {
        await dialogueApi.create(npcId, node);
      }
      await fetchDialogueNodes();
      setShowForm(false);
      setEditingNode(null);
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to save dialogue node");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingNode(null);
  };

  const scrollToNode = (nodeId: number) => {
    const element = document.getElementById(`node-${nodeId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      // Highlight briefly
      element.classList.add("ring-4", "ring-amber-400");
      setTimeout(() => {
        element.classList.remove("ring-4", "ring-amber-400");
      }, 2000);
    }
  };

  // Helper to determine if a node is referenced multiple times (actual reuse)
  const isNodeReused = (nodeId: number): boolean => {
    // Count how many nodes point to this via next_node_id
    const nextNodeReferences = nodes.filter(
      (n) => n.next_node_id === nodeId,
    ).length;

    // A node is "reused" only if multiple nodes link to it via next_node_id
    // (i.e., it's a convergence point in the dialogue tree)
    return nextNodeReferences > 1;
  };

  // Helper to check if a PLAYER node has any responses (children or linked)
  const hasAnyResponses = (node: DialogueNode): boolean => {
    // Check if has next_node_id link
    if (node.next_node_id) return true;

    // Check if has any children via parent_node_id
    return nodes.some((n) => n.parent_node_id === node.id);
  };

  const handleUnlinkNode = async (parentNodeId: number) => {
    if (!confirm("Remove this link? The node itself will not be deleted."))
      return;

    try {
      await dialogueApi.update(parentNodeId, { next_node_id: null });
      await fetchDialogueNodes();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to unlink node");
    }
  };

  const renderLinkedNode = (
    linkedNodeId: number,
    isCircular: boolean,
    depth: number,
    parentNodeId: number, // The node that contains the link
  ) => {
    const linkedNode = nodes.find((n) => n.id === linkedNodeId);
    if (!linkedNode) return null;

    // Use return_text if it exists (what NPC will say on return) or fall back to text
    const displayText = linkedNode.return_text || linkedNode.text;

    return (
      <div className={depth > 0 ? "ml-8" : ""}>
        <div className="mb-3">
          <div
            onClick={() => scrollToNode(linkedNodeId)}
            className="p-3 border rounded-lg cursor-pointer transition-all hover:shadow-md bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <span className="text-xs font-medium px-2 py-1 rounded bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300">
                  LINKED → {linkedNode.speaker}
                </span>
                {isCircular && (
                  <span className="ml-2 text-xs font-medium px-2 py-1 rounded bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300">
                    ↻ LOOPBACK
                  </span>
                )}
                {linkedNode.return_text && (
                  <span className="ml-2 text-xs font-medium px-2 py-1 rounded bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300">
                    ON RETURN
                  </span>
                )}
                <span className="ml-2 text-xs text-gray-500">
                  #{linkedNode.id}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnlinkNode(parentNodeId);
                }}
                className="text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 transition-colors"
                title="Unlink (remove link, keep node)"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              </button>
            </div>

            {/* Text Preview */}
            <p className="text-sm text-gray-800 dark:text-gray-200">
              {displayText.substring(0, 100)}
              {displayText.length > 100 ? "..." : ""}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const renderDialogueTree = (
    parentId: number | null | undefined = null,
    depth: number = 0,
    visited: Set<number> = new Set(),
  ) => {
    // Build a set of nodes that are linked via next_node_id (to avoid rendering them as parent children)
    const nodesLinkedViaNext = new Set(
      nodes.filter((n) => n.next_node_id).map((n) => n.next_node_id),
    );

    const childNodes = nodes
      .filter((n) => {
        // Must match parent
        if (n.parent_node_id !== parentId) return false;

        // Skip if this node is being rendered as a next_node_id link instead
        // (unless it's reused in multiple places)
        if (nodesLinkedViaNext.has(n.id) && !isNodeReused(n.id!)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Root nodes always come first
        if (a.is_root && !b.is_root) return -1;
        if (!a.is_root && b.is_root) return 1;
        // Then sort by ID
        return (a.id || 0) - (b.id || 0);
      });

    if (childNodes.length === 0) return null;

    return (
      <div className={depth > 0 ? "ml-8" : ""}>
        {childNodes.map((node) => {
          // Prevent infinite recursion on circular references
          const isCircular = visited.has(node.id!);
          const newVisited = new Set(visited);
          if (node.id) newVisited.add(node.id);

          return (
            <div key={node.id} className="mb-3">
              <div
                id={`node-${node.id}`}
                onClick={() => handleEdit(node)}
                className={`group relative p-3 border rounded-lg transition-all cursor-pointer hover:shadow-md ${
                  node.speaker === "NPC"
                    ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700"
                    : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:border-green-300 dark:hover:border-green-700"
                }`}
              >
                {/* Header */}
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        node.speaker === "NPC"
                          ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                          : "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
                      }`}
                    >
                      {node.speaker}
                    </span>
                    {node.is_root && (
                      <span className="ml-2 text-xs font-medium px-2 py-1 rounded bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300">
                        ROOT
                      </span>
                    )}
                    <span className="ml-2 text-xs text-gray-500">
                      #{node.id}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(node.id!);
                    }}
                    className="text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 transition-colors"
                    title="Delete node"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>

                {/* Text */}
                <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">
                  {node.text}
                </p>

                {/* Return Text */}
                {node.return_text && (
                  <div className="text-xs bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded p-2 mb-2">
                    <strong className="text-purple-700 dark:text-purple-300">
                      On Return:
                    </strong>{" "}
                    <span className="text-gray-700 dark:text-gray-300">
                      {node.return_text}
                    </span>
                  </div>
                )}

                {/* Conditional Text Variants */}
                {node.conditional_texts &&
                  node.conditional_texts.length > 0 && (
                    <div className="text-xs bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded p-2 mb-2">
                      <strong className="text-amber-700 dark:text-amber-300 block mb-2">
                        Conditional Text Variants:
                      </strong>
                      {node.conditional_texts.map((variant, idx) => (
                        <div
                          key={idx}
                          className="bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded p-2 mb-2 last:mb-0"
                        >
                          <div className="mb-1">
                            <span className="font-semibold text-amber-800 dark:text-amber-200">
                              {variant.text}
                            </span>
                          </div>
                          {variant.return_text && (
                            <div className="text-purple-700 dark:text-purple-300 mb-1">
                              <strong>On Return:</strong> {variant.return_text}
                            </div>
                          )}
                          {variant.conditions && (
                            <div className="text-gray-600 dark:text-gray-400">
                              <strong>Conditions:</strong>{" "}
                              {JSON.stringify(variant.conditions)}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                {/* Button Text */}
                {node.button_text && (
                  <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    <strong>Button:</strong> "{node.button_text}"
                  </div>
                )}

                {/* Actions */}
                {node.actions && node.actions.length > 0 && (
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    <strong>Actions:</strong>{" "}
                    {node.actions.map((a, i) => (
                      <span
                        key={i}
                        className="inline-block bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded mr-1"
                      >
                        {a.type}
                        {a.questId && ` (Quest #${a.questId})`}
                      </span>
                    ))}
                  </div>
                )}

                {/* Conditions */}
                {node.conditions && Object.keys(node.conditions).length > 0 && (
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    <strong>Conditions:</strong>{" "}
                    {JSON.stringify(node.conditions)}
                  </div>
                )}

                {/* Add Response Button (hover only, for NPC nodes) */}
                {node.speaker === "NPC" && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCreateChild(node);
                    }}
                    className="absolute left-1/2 -translate-x-1/2 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg z-10"
                    title="Add player response"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  </button>
                )}

                {/* Response Buttons (hover only, for PLAYER nodes) */}
                {node.speaker === "PLAYER" && !hasAnyResponses(node) && (
                  <>
                    {/* Create new NPC response button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCreateChild(node);
                      }}
                      className="absolute left-1/2 -ml-10 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg z-10"
                      title="Create new NPC response"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                    {/* Link to existing NPC response button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(node);
                      }}
                      className="absolute left-1/2 ml-2 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-500 hover:bg-blue-600 text-white rounded-full p-1.5 shadow-lg z-10"
                      title="Link to existing NPC response"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                        />
                      </svg>
                    </button>
                  </>
                )}
              </div>

              {/* Render children - stop if we hit a circular reference */}
              {!isCircular && (
                <>
                  {/* Normal children via parent_node_id */}
                  {renderDialogueTree(node.id, depth + 1, newVisited)}

                  {/* Linked node via next_node_id (for player choices) */}
                  {node.speaker === "PLAYER" &&
                    node.next_node_id &&
                    (() => {
                      const isCircularLink = visited.has(node.next_node_id);
                      const isReused = isNodeReused(node.next_node_id);

                      // Only show as orange "linked" node if it's reused or creates a circular reference
                      if (isCircularLink || isReused) {
                        return renderLinkedNode(
                          node.next_node_id,
                          isCircularLink,
                          depth + 1,
                          node.id!, // Pass the parent node ID for unlinking
                        );
                      }

                      // Otherwise, render it as a normal nested child (linear flow)
                      const linkedNode = nodes.find(
                        (n) => n.id === node.next_node_id,
                      );
                      if (!linkedNode) return null;

                      return (
                        <div className="ml-8 mt-3">
                          <div
                            id={`node-${linkedNode.id}`}
                            onClick={() => handleEdit(linkedNode)}
                            className={`group relative p-3 border rounded-lg transition-all cursor-pointer hover:shadow-md ${
                              linkedNode.speaker === "NPC"
                                ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700"
                                : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:border-green-300 dark:hover:border-green-700"
                            }`}
                          >
                            {/* Header */}
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <span
                                  className={`text-xs font-medium px-2 py-1 rounded ${
                                    linkedNode.speaker === "NPC"
                                      ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                                      : "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300"
                                  }`}
                                >
                                  {linkedNode.speaker}
                                </span>
                                <span className="ml-2 text-xs text-gray-500">
                                  #{linkedNode.id}
                                </span>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(linkedNode.id!);
                                }}
                                className="text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 transition-colors"
                                title="Delete node"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>

                            {/* Text */}
                            <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">
                              {linkedNode.text}
                            </p>

                            {/* Return Text */}
                            {linkedNode.return_text && (
                              <div className="text-xs bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded p-2 mb-2">
                                <strong className="text-purple-700 dark:text-purple-300">
                                  On Return:
                                </strong>{" "}
                                <span className="text-gray-700 dark:text-gray-300">
                                  {linkedNode.return_text}
                                </span>
                              </div>
                            )}

                            {/* Actions, Conditions, etc. */}
                            {linkedNode.actions &&
                              linkedNode.actions.length > 0 && (
                                <div className="text-xs text-gray-600 dark:text-gray-400">
                                  <strong>Actions:</strong>{" "}
                                  {linkedNode.actions.map((a, i) => (
                                    <span
                                      key={i}
                                      className="inline-block bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded mr-1"
                                    >
                                      {a.type}
                                      {a.questId && ` (Quest #${a.questId})`}
                                    </span>
                                  ))}
                                </div>
                              )}

                            {/* Add Response Button (hover only, for NPC nodes) */}
                            {linkedNode.speaker === "NPC" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCreateChild(linkedNode);
                                }}
                                className="absolute left-1/2 -translate-x-1/2 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg z-10"
                                title="Add player response"
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v16m8-8H4"
                                  />
                                </svg>
                              </button>
                            )}

                            {/* Response Buttons (hover only, for PLAYER nodes) */}
                            {linkedNode.speaker === "PLAYER" &&
                              !hasAnyResponses(linkedNode) && (
                                <>
                                  {/* Create new NPC response button */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleCreateChild(linkedNode);
                                    }}
                                    className="absolute left-1/2 -ml-10 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-green-500 hover:bg-green-600 text-white rounded-full p-1.5 shadow-lg z-10"
                                    title="Create new NPC response"
                                  >
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                      />
                                    </svg>
                                  </button>
                                  {/* Link to existing NPC response button */}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEdit(linkedNode);
                                    }}
                                    className="absolute left-1/2 ml-2 -bottom-3 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-500 hover:bg-blue-600 text-white rounded-full p-1.5 shadow-lg z-10"
                                    title="Link to existing NPC response"
                                  >
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                                      />
                                    </svg>
                                  </button>
                                </>
                              )}
                          </div>

                          {/* Continue rendering the tree from this node */}
                          {renderDialogueTree(
                            linkedNode.id,
                            depth + 2,
                            newVisited,
                          )}
                        </div>
                      );
                    })()}
                </>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return <div className="p-4 text-center">Loading dialogue tree...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Dialogue Tree for {npcName}
        </h3>
        <Button onClick={handleCreateRoot} variant="primary" size="sm">
          Add Root Node
        </Button>
      </div>

      {nodes.length === 0 ? (
        <Card className="p-8 text-center text-gray-500">
          <p className="mb-4">No dialogue nodes yet.</p>
          <p className="text-sm">
            Start by creating a root node (the first thing the NPC says).
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Root nodes */}
          {renderDialogueTree(null, 0)}
        </div>
      )}

      {/* Dialogue Node Form Modal */}
      {showForm && editingNode && (
        <DialogueNodeForm
          node={editingNode}
          allNodes={nodes}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}

interface DialogueNodeFormProps {
  node: DialogueNode;
  allNodes: DialogueNode[];
  onSave: (node: DialogueNode) => void;
  onCancel: () => void;
}

function DialogueNodeForm({
  node: initialNode,
  allNodes,
  onSave,
  onCancel,
}: DialogueNodeFormProps) {
  const [node, setNode] = useState<DialogueNode>(initialNode);
  const [actionType, setActionType] = useState<string>("");
  const [questId, setQuestId] = useState<string>("");

  // Conditional variant form state
  const [variantText, setVariantText] = useState<string>("");
  const [variantReturnText, setVariantReturnText] = useState<string>("");
  const [variantConditions, setVariantConditions] = useState<string>("");

  const updateField = (field: keyof DialogueNode, value: any) => {
    setNode({ ...node, [field]: value });
  };

  const addConditionalVariant = () => {
    if (!variantText.trim()) return;

    let conditions = null;
    if (variantConditions.trim()) {
      try {
        conditions = JSON.parse(variantConditions);
      } catch (err) {
        alert("Invalid JSON for conditions");
        return;
      }
    }

    const newVariant: any = {
      text: variantText,
      conditions: conditions || {},
    };

    if (variantReturnText.trim()) {
      newVariant.return_text = variantReturnText;
    }

    updateField("conditional_texts", [
      ...(node.conditional_texts || []),
      newVariant,
    ]);

    // Clear form
    setVariantText("");
    setVariantReturnText("");
    setVariantConditions("");
  };

  const removeConditionalVariant = (index: number) => {
    const newVariants = [...(node.conditional_texts || [])];
    newVariants.splice(index, 1);
    updateField("conditional_texts", newVariants);
  };

  const addAction = () => {
    if (!actionType) return;

    const newAction: DialogueAction = {
      type: actionType as any,
    };

    if (
      questId &&
      (actionType === "ACCEPT_QUEST" || actionType === "COMPLETE_QUEST")
    ) {
      newAction.questId = parseInt(questId);
    }

    updateField("actions", [...(node.actions || []), newAction]);
    setActionType("");
    setQuestId("");
  };

  const removeAction = (index: number) => {
    const newActions = [...(node.actions || [])];
    newActions.splice(index, 1);
    updateField("actions", newActions);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-4">
          {node.id ? "Edit" : "Create"} Dialogue Node
        </h3>

        <div className="space-y-4">
          {/* Speaker */}
          <div>
            <label className="block text-sm font-medium mb-1">Speaker</label>
            <select
              value={node.speaker}
              onChange={(e) => updateField("speaker", e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled
            >
              <option value="NPC">NPC</option>
              <option value="PLAYER">Player</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Speaker is automatically determined by the dialogue flow
            </p>
          </div>

          {/* Text */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Text <span className="text-red-500">*</span>
            </label>
            <textarea
              value={node.text}
              onChange={(e) => updateField("text", e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
              rows={3}
              required
            />
          </div>

          {/* Return Text (for context-aware NPCs) */}
          {node.speaker === "NPC" && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Return Text (optional)
              </label>
              <textarea
                value={node.return_text || ""}
                onChange={(e) => updateField("return_text", e.target.value)}
                className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                rows={2}
                placeholder="Shown when player returns to this node (e.g., after looping back)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Use this to show different text when players circle back to this
                dialogue node
              </p>
            </div>
          )}

          {/* Conditional Text Variants */}
          {node.speaker === "NPC" && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Conditional Text Variants
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Add different greeting texts based on quest state or other
                conditions
              </p>

              {/* Existing variants */}
              {node.conditional_texts && node.conditional_texts.length > 0 && (
                <div className="mb-3 space-y-2">
                  {node.conditional_texts.map((variant, index) => (
                    <div
                      key={index}
                      className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 px-3 py-2 rounded"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                          {variant.text}
                        </span>
                        <button
                          onClick={() => removeConditionalVariant(index)}
                          className="text-xs text-red-600 hover:text-red-800 dark:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                      {variant.return_text && (
                        <div className="text-xs text-purple-700 dark:text-purple-300 mb-1">
                          <strong>On Return:</strong> {variant.return_text}
                        </div>
                      )}
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        <strong>Conditions:</strong>{" "}
                        {JSON.stringify(variant.conditions)}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add new variant form */}
              <div className="border border-gray-300 dark:border-gray-600 rounded p-3 space-y-2">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Variant Text <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={variantText}
                    onChange={(e) => setVariantText(e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm dark:bg-gray-800 dark:border-gray-600"
                    rows={2}
                    placeholder="e.g., Hey cellar dweller! How is it down there?"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Return Text (optional)
                  </label>
                  <input
                    type="text"
                    value={variantReturnText}
                    onChange={(e) => setVariantReturnText(e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm dark:bg-gray-800 dark:border-gray-600"
                    placeholder="Leave empty to use default return_text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Conditions (JSON) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={variantConditions}
                    onChange={(e) => setVariantConditions(e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm dark:bg-gray-800 dark:border-gray-600 font-mono"
                    placeholder='{"questState": {"questId": 3, "state": "ACTIVE"}}'
                  />
                </div>
                <Button
                  onClick={addConditionalVariant}
                  variant="secondary"
                  size="sm"
                  disabled={!variantText.trim() || !variantConditions.trim()}
                >
                  Add Variant
                </Button>
              </div>
            </div>
          )}

          {/* Next Node (for player choices) */}
          {node.speaker === "PLAYER" && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Next Node (where this choice leads)
              </label>
              <select
                value={node.next_node_id || ""}
                onChange={(e) =>
                  updateField(
                    "next_node_id",
                    e.target.value ? parseInt(e.target.value) : null,
                  )
                }
                className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
              >
                <option value="">-- Select NPC Response --</option>
                {allNodes
                  .filter((n) => n.speaker === "NPC")
                  .map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.text.substring(0, 50)}
                      {n.text.length > 50 ? "..." : ""}
                    </option>
                  ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select which NPC dialogue this player choice should lead to
                (enables loopbacks)
              </p>
            </div>
          )}

          {/* Button Text (for player choices) */}
          {node.speaker === "PLAYER" && (
            <div>
              <label className="block text-sm font-medium mb-1">
                Button Text (optional)
              </label>
              <input
                type="text"
                value={node.button_text || ""}
                onChange={(e) => updateField("button_text", e.target.value)}
                className="w-full px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                placeholder="Leave empty to use text"
              />
            </div>
          )}

          {/* Is Root */}
          {!node.parent_node_id && (
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={node.is_root}
                onChange={(e) => updateField("is_root", e.target.checked)}
                className="mr-2"
              />
              <label className="text-sm font-medium">
                Root Node (starting point)
              </label>
            </div>
          )}

          {/* Actions */}
          <div>
            <label className="block text-sm font-medium mb-2">Actions</label>
            {node.actions && node.actions.length > 0 && (
              <div className="mb-2 space-y-1">
                {node.actions.map((action, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded"
                  >
                    <span className="text-sm">
                      {action.type}
                      {action.questId && ` (Quest #${action.questId})`}
                    </span>
                    <button
                      onClick={() => removeAction(index)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="flex-1 px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 text-sm"
              >
                <option value="">Select action...</option>
                <option value="ACCEPT_QUEST">Accept Quest</option>
                <option value="COMPLETE_QUEST">Complete Quest</option>
                <option value="END_CONVERSATION">End Conversation</option>
              </select>
              {(actionType === "ACCEPT_QUEST" ||
                actionType === "COMPLETE_QUEST") && (
                <input
                  type="number"
                  value={questId}
                  onChange={(e) => setQuestId(e.target.value)}
                  placeholder="Quest ID"
                  className="w-24 px-3 py-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 text-sm"
                />
              )}
              <Button
                onClick={addAction}
                variant="secondary"
                size="sm"
                disabled={!actionType}
              >
                Add
              </Button>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 mt-6">
          <Button
            onClick={() => onSave(node)}
            variant="primary"
            disabled={!node.text.trim()}
          >
            Save
          </Button>
          <Button onClick={onCancel} variant="secondary">
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
}
