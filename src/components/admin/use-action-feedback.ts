"use client";

import { useEffect, useEffectEvent } from "react";
import { toast } from "@/components/ui/toast";
import type { ActionState } from "@/lib/cms/action-state";

// Shows a toast for each Server Action result and runs onSuccess.
export function useActionFeedback(state: ActionState, onSuccess?: () => void) {
  const handle = useEffectEvent((s: NonNullable<ActionState>) => {
    if (s.ok) {
      toast.add({ title: s.message ?? "Saved", type: "success" });
      onSuccess?.();
    } else {
      toast.add({ title: s.message ?? "Something went wrong", type: "error" });
    }
  });

  useEffect(() => {
    if (state?.at) handle(state);
  }, [state]);
}

// FieldError expects [{ message }].
export function fieldErrors(state: ActionState, name: string) {
  return state?.errors?.[name]?.map((message) => ({ message }));
}
