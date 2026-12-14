"use client";

import { useState } from "react";

import type { TeamCopy } from "@/lib/i18n/team-copy";
import {
  TEAM_ACTIONS,
  TEAM_FEATURES,
  permissionKey,
  type TeamAction,
  type TeamFeature,
  type TeamPermissionKey,
} from "@/lib/team/features";

export function TeamPermissionMatrix({
  copy,
  initial,
}: {
  copy: TeamCopy;
  initial: TeamPermissionKey[];
}) {
  const [selected, setSelected] = useState(() => new Set(initial));

  function toggle(feature: TeamFeature, action: TeamAction) {
    const key = permissionKey(feature, action);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function setFeatureAll(feature: TeamFeature, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const action of TEAM_ACTIONS) {
        const key = permissionKey(feature, action);
        if (on) next.add(key);
        else next.delete(key);
      }
      return next;
    });
  }

  function setAll(on: boolean) {
    setSelected(() => {
      const next = new Set<TeamPermissionKey>();
      if (on) {
        for (const feature of TEAM_FEATURES) {
          for (const action of TEAM_ACTIONS) {
            next.add(permissionKey(feature, action));
          }
        }
      }
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">{copy.permissions}</h3>
          <p className="mt-0.5 text-xs text-muted">{copy.permissionsHint}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAll(true)}
            className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-surface-muted"
          >
            {copy.selectAll}
          </button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="rounded-full border border-line px-3 py-1 text-xs font-medium hover:bg-surface-muted"
          >
            {copy.clearAll}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="min-w-full text-sm">
          <thead className="bg-surface-muted/50 text-muted">
            <tr>
              <th className="px-3 py-2 text-start font-medium">{copy.feature}</th>
              {TEAM_ACTIONS.map((action) => (
                <th key={action} className="px-2 py-2 text-center font-medium">
                  {action === "view"
                    ? copy.actionView
                    : action === "create"
                      ? copy.actionCreate
                      : action === "edit"
                        ? copy.actionEdit
                        : copy.actionDelete}
                </th>
              ))}
              <th className="px-2 py-2 text-center font-medium">{copy.selectAll}</th>
            </tr>
          </thead>
          <tbody>
            {TEAM_FEATURES.map((feature) => {
              const allOn = TEAM_ACTIONS.every((action) =>
                selected.has(permissionKey(feature, action)),
              );
              return (
                <tr key={feature} className="border-t border-line">
                  <td className="px-3 py-2 font-medium">{copy.features[feature]}</td>
                  {TEAM_ACTIONS.map((action) => {
                    const key = permissionKey(feature, action);
                    const checked = selected.has(key);
                    return (
                      <td key={action} className="px-2 py-2 text-center">
                        <input
                          type="checkbox"
                          name="permission"
                          value={key}
                          checked={checked}
                          onChange={() => toggle(feature, action)}
                          className="size-4 accent-[var(--brand)]"
                          aria-label={`${copy.features[feature]} ${action}`}
                        />
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={allOn}
                      onChange={() => setFeatureAll(feature, !allOn)}
                      className="size-4 accent-[var(--brand)]"
                      aria-label={`${copy.selectAll} ${copy.features[feature]}`}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
