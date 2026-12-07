import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import type { FollowUpTask } from '../../types';

interface AdminTasksPanelProps {
  tasks: FollowUpTask[];
  onCreateTask: (payload: Partial<FollowUpTask>) => Promise<void>;
  onUpdateTask: (id: string, patch: Partial<FollowUpTask>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

export function AdminTasksPanel({
  tasks,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: AdminTasksPanelProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('Karan Mehta');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<FollowUpTask['priority']>('high');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateTask({ title, description, assignedTo, dueDate, priority });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-semibold">Follow-Up Reminders & Tasks</h2>
        <p className="text-xs text-[#6D685E] mt-1">
          Assign BOQ follow-ups, showroom inspections, and dispatch verifications
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-[#E6E0D4] p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Plus className="w-4 h-4 text-[#B89352]" />
            <span>Schedule Reminder</span>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Task Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Call architect regarding manifold BOQ..."
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Assignee</label>
              <input
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as FollowUpTask['priority'])}
              className="w-full h-10 px-3 bg-[#FAF8F4] border border-[#D4CEC2] text-xs"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full h-10 bg-[#141413] text-white text-xs font-semibold cursor-pointer"
          >
            Create Follow-Up Task
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E6E0D4] divide-y divide-[#E6E0D4]">
          {tasks.map((task) => {
            const done = task.status === 'completed';
            return (
              <div key={task.id} className="p-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTask(task.id, { status: done ? 'pending' : 'completed' })
                    }
                    className="mt-0.5 text-[#B89352] cursor-pointer"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div>
                    <div
                      className={`text-sm font-medium ${
                        done ? 'line-through text-[#8C867B]' : 'text-[#141413]'
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <div className="text-xs text-[#5C574F] mt-0.5">{task.description}</div>
                    )}
                    <div className="mt-1.5 text-[11px] text-[#7A746A]">
                      <span>{task.assignedTo}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono">{task.dueDate}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{task.priority} priority</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="p-2 border border-[#D4CEC2] hover:border-red-600 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
