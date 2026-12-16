import { fireEvent } from "@testing-library/react";
import { render } from "../../test-utils";
import Film, { FilmGroup } from "../film";
import { extraVideos } from "@/app/(home)/_media";
const props = {
  title: "Our wedding day",
  duration: "3:08",
  poster: "/wedding.webp",
};

it("waits for a click before contacting Mux", () => {
  const { getByRole, container, getByTitle } = render(
    <FilmGroup>
      <Film {...props} source={{ playbackId: "abc123" }} />
    </FilmGroup>,
  );
  expect(container.querySelector("iframe")).toBeNull();
  fireEvent.click(getByRole("button", { name: /Play Our wedding day/ }));
  const player = getByTitle(props.title);
  expect(player.getAttribute("src")).toContain(
    "https://player.mux.com/abc123?",
  );
  expect(player).toHaveFocus();
});

it("restores the previous cover when switching between a local preview and Mux", () => {
  const { getByRole, container } = render(
    <FilmGroup>
      <Film {...props} source={{ file: "/preview/wedding.mp4" }} />
      <Film {...props} title="Our mini-moon" source={{ playbackId: "trip" }} />
    </FilmGroup>,
  );
  const wedding = () => getByRole("button", { name: /Play Our wedding day/ });
  const trip = () => getByRole("button", { name: /Play Our mini-moon/ });
  expect(container.querySelector("video")).toBeNull();
  fireEvent.click(wedding());
  expect(container.querySelector("video")).toHaveAttribute("controls");
  fireEvent.click(trip());
  expect(container.querySelector("video")).toBeNull();
  expect(container.querySelector("iframe")).toHaveAttribute(
    "title",
    "Our mini-moon",
  );
  fireEvent.click(wedding());
  expect(container.querySelector("iframe")).toBeNull();
  expect(trip()).toBeVisible();
  expect(container.querySelector("video")).toHaveFocus();
});

it("supports either of Molly's items arriving first", () => {
  const env = {
    ...process.env,
    VIDEO_FOLDER_URL: "",
    HIGHLIGHTS_PLAYBACK_ID: "",
    HIGHLIGHTS_DURATION: "",
  };
  expect(extraVideos(env)).toEqual({
    folder: undefined,
    highlights: undefined,
  });
  const { folder, highlights } = extraVideos({
    ...env,
    VIDEO_FOLDER_URL: "https://drive.google.com/test",
  });
  expect(folder?.link).toBe("https://drive.google.com/test");
  expect(highlights).toBeUndefined();
  const film = extraVideos({
    ...env,
    HIGHLIGHTS_PLAYBACK_ID: "abc",
    HIGHLIGHTS_DURATION: "3:02",
  });
  expect(film.highlights?.source).toEqual({ playbackId: "abc" });
  expect(film.folder).toBeUndefined();
});
