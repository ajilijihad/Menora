"use client";

import { useCallback, useEffect, useState, type FormEventHandler } from "react";

/**
 * Tracks whether a form has been edited since mount / last resetKey change.
 * Attach `formProps` to the <form> (covers input/change/checkbox/select).
 */
export function useFormDirty(resetKey?: string) {
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDirty(false);
  }, [resetKey]);

  const markDirty = useCallback(() => {
    setDirty(true);
  }, []);

  const formProps = {
    onInput: markDirty as FormEventHandler<HTMLFormElement>,
    onChange: markDirty as FormEventHandler<HTMLFormElement>,
  };

  return { dirty, markDirty, setDirty, formProps };
}
