"use client";

import { useRef, useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { commands } from "@/services/project-task.service";
import { useTaskCommand } from "./TaskSession";
import { Notice, TaskButton, TaskDialog } from "./TaskUI";
import type { TaskDetail } from "@/types/project-task.types";

export function TaskEditor({
  projectId,
  projectName,
  task,
  onClose,
  onSaved,
}: {
  projectId: string;
  projectName: string;
  task?: TaskDetail;
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const [base, setBase] = useState(task);
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [items, setItems] = useState<{ id: string; title: string }[]>([]);
  const focusItem = useRef<string | null>(null);
  const { run, busy, pending, error } = useTaskCommand(
    task?.id ?? "create/" + projectId,
  );
  const sending =
    busy && !pending.get(task?.id ?? "create/" + projectId)?.uncertain;
  const changed =
    title.trim() !== base?.title || description.trim() !== base?.description;
  const stale = task && task.version !== base?.version;
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (
      busy ||
      stale ||
      !changed ||
      !title.trim() ||
      !description.trim() ||
      items.some((i) => !i.title.trim())
    )
      return;
    const fields = { title: title.trim(), description: description.trim() };
    const command = base
      ? commands.edit(base, {
          ...(fields.title !== base.title && { title: fields.title }),
          ...(fields.description !== base.description && {
            description: fields.description,
          }),
        })
      : commands.create(projectId, {
          ...fields,
          checklist: items.map((i) => i.title.trim()),
        });
    const receipt = await run(command);
    if (receipt) onSaved(receipt.taskId);
  }
  return (
    <TaskDialog
      title={task ? "Edit task" : "New project task"}
      description={projectName}
      onClose={() => {
        if (!sending) onClose();
      }}
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="grid gap-1.5 font-medium">
          Title
          <Input
            autoFocus
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="grid gap-1.5 font-medium">
          Description
          <Textarea
            aria-label="Description"
            required
            maxLength={10000}
            className="min-h-24"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {!task && (
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium">Ordered checklist</legend>
            {items.map((item, index) => (
              <div key={item.id} className="flex items-center gap-2">
                <span>{index + 1}</span>
                <Input
                  ref={(node) => {
                    if (node && focusItem.current === item.id) {
                      node.focus();
                      focusItem.current = null;
                    }
                  }}
                  required
                  aria-label={"Checklist item " + (index + 1)}
                  maxLength={200}
                  value={item.title}
                  onChange={(e) =>
                    setItems((old) =>
                      old.map((i) =>
                        i.id === item.id ? { ...i, title: e.target.value } : i,
                      ),
                    )
                  }
                />
                <TaskButton
                  type="button"
                  aria-label={"Remove item " + (index + 1)}
                  onClick={() =>
                    setItems((old) => old.filter((i) => i.id !== item.id))
                  }
                >
                  <X />
                </TaskButton>
              </div>
            ))}
            <TaskButton
              type="button"
              disabled={items.length === 100}
              onClick={() => {
                const id = crypto.randomUUID();
                focusItem.current = id;
                setItems((old) => [...old, { id, title: "" }]);
              }}
            >
              <Plus /> Add item
            </TaskButton>
            <p className="text-xs text-muted-foreground">
              Starts in To do, unassigned.
            </p>
          </fieldset>
        )}
        {error && <Notice>{error}</Notice>}
        {stale && (
          <Notice>
            <p>Latest title: {task.title}</p>
            <p className="whitespace-pre-wrap">{task.description}</p>
            <button
              type="button"
              className="underline"
              onClick={() => setBase(task)}
            >
              Use this version as the base for my edits
            </button>
          </Notice>
        )}
        <div className="flex justify-end gap-2">
          <TaskButton type="button" disabled={sending} onClick={onClose}>
            Cancel
          </TaskButton>
          <TaskButton
            primary
            disabled={
              busy ||
              !!stale ||
              !changed ||
              !title.trim() ||
              !description.trim() ||
              items.some((i) => !i.title.trim())
            }
          >
            {busy ? "Saving…" : task ? "Save changes" : "Create task"}
          </TaskButton>
        </div>
      </form>
    </TaskDialog>
  );
}
