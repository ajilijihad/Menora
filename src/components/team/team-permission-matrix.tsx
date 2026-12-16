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

  function actionLabel(action: TeamAction) {
    if (action === "view") return copy.actionView;
    if (action === "create") return copy.actionCreate;
    if (action === "edit") return copy.actionEdit;
    return copy.actionDelete;
  }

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
            className="inline-flex h-10 items-center rounded-full border border-line px-3 text-xs font-medium hover:bg-surface-muted sm:h-auto sm:py-1"
          >
            {copy.selectAll}
          </button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="inline-flex h-10 items-center rounded-full border border-line px-3 text-xs font-medium hover:bg-surface-muted sm:h-auto sm:py-1"
          >
            {copy.clearAll}
          </button>
        </div>
      </div>

      {/* Single source of submitted values: both layouts below are controlled by `selected`. */}
      {[...selected].map((key) => (
        <input key={key} type="hidden" name="permission" value={key} />
      ))}

      <ul className="space-y-3 sm:hidden">
        {TEAM_FEATURES.map((feature) => {
          const allOn = TEAM_ACTIONS.every((action) =>
            selected.has(permissionKey(feature, action)),
          );
          return (
            <li key={feature} className="rounded-2xl border border-line p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 break-words text-sm font-semibold">{copy.features[feature]}</p>
                <label className="inline-flex h-10 shrink-0 items-center gap-2 text-xs font-medium text-muted">
                  <input
                    type="checkbox"
                    checked={allOn}
                    onChange={() => setFeatureAll(feature, !allOn)}
                    className="size-5 accent-[var(--brand)]"
                  />
                  {copy.selectAll}
                </label>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {TEAM_ACTIONS.map((action) => {
                  const key = permissionKey(feature, action);
                  return (
                    <label
                      key={action}
                      className="flex min-h-10 items-center gap-2 rounded-xl border border-line bg-surface-muted/40 px-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(key)}
                        onChange={() => toggle(feature, action)}
                        className="size-5 shrink-0 accent-[var(--brand)]"
                      />
                      <span className="min-w-0 truncate">{actionLabel(action)}</span>
                    </label>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden overflow-x-auto rounded-2xl border border-line sm:block">
        <table className="min-w-full text-sm">
          <thead className="bg-surface-muted/50 text-muted">
            <tr>
              <th className="px-3 py-2 text-start font-medium">{copy.feature}</th>
              {TEAM_ACTIONS.map((action) => (
                <th key={action} className="px-2 py-2 text-center font-medium">
                  {actionLabel(action)}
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
