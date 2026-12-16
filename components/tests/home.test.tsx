import { render } from "../../test-utils";
import HomePage from "@/app/(home)/page";
import { fireEvent } from "@testing-library/react";

const originalEnv = process.env;
afterEach(() => {
  process.env = originalEnv;
});

it("keeps the four albums and credit available without the highlights film", () => {
  process.env = { ...originalEnv, HIGHLIGHTS_PLAYBACK_ID: "" };
  const { getByRole, queryByRole, getByText } = render(<HomePage />);
  expect(getByRole("link", { name: "Snippets" })).toHaveAttribute(
    "href",
    "#videos",
  );
  expect(queryByRole("button", { name: /Play Wedding highlights/ })).toBeNull();
  const albums = getByRole("group", { name: /Google Photos/ });
  expect(albums.querySelectorAll("a")).toHaveLength(4);
  expect(getByText(/Wedding videos by Molly Hawker/)).toBeVisible();
  expect(getByRole("link", { name: "Every Moment Captured" })).toHaveAttribute(
    "href",
    "https://www.everymomentcaptured.co.uk/",
  );
});

it.each([
  ["portrait", 3],
  ["landscape", 1],
] as const)(
  "shows the %s highlights with a single play button above the albums",
  (orientation, stills) => {
    process.env = {
      ...originalEnv,
      HIGHLIGHTS_PLAYBACK_ID: "abc",
      HIGHLIGHTS_DURATION: "3:33",
      HIGHLIGHTS_ORIENTATION: orientation,
    };
    const { getByRole, getByTitle } = render(<HomePage />);
    const section = getByRole("region", { name: "Wedding snippets" });
    expect(section.querySelectorAll("img")).toHaveLength(stills + 4);
    expect(section.querySelectorAll("button")).toHaveLength(1);
    fireEvent.click(
      getByRole("button", { name: "Play Wedding highlights, 3:33" }),
    );
    const player = getByTitle("Wedding highlights");
    expect(player).toHaveAttribute("allowfullscreen");
    expect(player.getAttribute("src")).toContain("https://player.mux.com/abc?");
    expect(
      section.querySelectorAll('a[href^="https://photos.app.goo.gl/"]'),
    ).toHaveLength(4);
  },
);
