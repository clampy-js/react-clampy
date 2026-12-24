import React from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { clamp } from "@clampy-js/clampy";
import Clampy from "./";

const mockedClamp = /** @type {import('vitest').Mock} */ (clamp);

describe("Clampy", () => {
  it("is a default export", () => {
    expect(Clampy).toBeTruthy();
  });

  it("passes the public clamp props to Clampy", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    await act(async () => {
      root.render(
        <Clampy
          clampSize="2"
          truncationChar="..."
          splitOnChars={[" "]}
          data-testid="content"
        >
          A long sentence to clamp.
        </Clampy>
      );
    });

    expect(mockedClamp).toHaveBeenCalled();
    const [, options] = mockedClamp.mock.calls.at(-1);
    expect(options).toMatchObject({
      clamp: "2",
      truncationChar: "...",
      splitOnChars: [" "],
      useNativeClamp: false
    });
    expect(host.querySelector("[data-testid=content]").textContent).toBe(
      "A long sentence to clamp."
    );

    await act(async () => root.unmount());
  });
});
