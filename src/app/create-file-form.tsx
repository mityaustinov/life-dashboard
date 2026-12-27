"use client";

import { useActionState } from "react";
import { createFile } from "./actions";

export function CreateFileForm() {
  const [state, action, pending] = useActionState(createFile, { failed: false });

  return (
    <form action={action}>
      <button type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create my file"}
      </button>
      {state.failed && !pending && (
        <p role="alert">The file wasn&apos;t created. Reload the page and try again.</p>
      )}
    </form>
  );
}
