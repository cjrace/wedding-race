import { render } from "../../test-utils";
import HomePage from "@/app/(home)/page";
import { fireEvent } from "@testing-library/react";

const originalEnv = process.env;
afterEach(() => {
  process.env = originalEnv;
});

it("keeps the section and credit hidden until Molly's media is ready", () => {
  process.env = {
    ...originalEnv,
    HIGHLIGHTS_PLAYBACK_ID: "",
    VIDEO_FOLDER_URL: "",
  };
  const { queryByRole, queryByText } = render(<HomePage />);
  expect(queryByRole("heading", { name: "Wedding videos" })).toBeNull();
  expect(queryByRole("heading", { name: "Wedding highlights" })).toBeNull();
  expect(queryByRole("link", { name: "Videos" })).toBeNull();
  expect(queryByText(/Molly Hawker/)).toBeNull();
});

it("uses a single play button and Molly's credit for a portrait film without a folder", () => {
  process.env = {
    ...originalEnv,
    HIGHLIGHTS_PLAYBACK_ID: "test-portrait",
    HIGHLIGHTS_DURATION: "0:31",
    HIGHLIGHTS_ORIENTATION: "portrait",
    VIDEO_FOLDER_URL: "",
  };
  const { getByRole, queryByRole, getByText, getByTitle } = render(
    <HomePage />,
  );
  const section = getByRole("region", { name: "Wedding highlights" });
  expect(section.querySelectorAll("img")).toHaveLength(3);
  expect(section.querySelectorAll("button")).toHaveLength(1);
  expect(getByText(/Video by Molly Hawker/)).toBeVisible();
  expect(queryByRole("link", { name: /The full video gallery/ })).toBeNull();
  fireEvent.click(
    getByRole("button", { name: "Play Wedding highlights, 0:31" }),
  );
  expect(getByTitle("Wedding highlights")).toHaveAttribute("allowfullscreen");
});

it("shows Molly's highlights and filmstrip with a shared credit", () => {
  process.env = {
    ...originalEnv,
    HIGHLIGHTS_PLAYBACK_ID: "abc",
    HIGHLIGHTS_DURATION: "3:02",
    HIGHLIGHTS_ORIENTATION: "landscape",
    VIDEO_FOLDER_URL: "https://drive.google.com/test",
  };
  const { getByRole, getByTitle } = render(<HomePage />);
  expect(
    getByRole("region", { name: "Wedding videos" }).querySelectorAll("img"),
  ).toHaveLength(4);
  const folder = getByRole("link", { name: /The full video gallery/ });
  expect(folder).toHaveAttribute("href", "https://drive.google.com/test");
  expect(folder.querySelectorAll("img")).toHaveLength(3);
  expect(getByRole("link", { name: "Every Moment Captured" })).toHaveAttribute(
    "href",
    "https://www.everymomentcaptured.co.uk/",
  );
  fireEvent.click(
    getByRole("button", { name: "Play Wedding highlights, 3:02" }),
  );
  expect(getByTitle("Wedding highlights").getAttribute("src")).toContain(
    "https://player.mux.com/abc?",
  );
});
