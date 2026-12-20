import { fireEvent } from "@testing-library/react";
import { render } from "../../test-utils";
import Film, { FilmGroup } from "../film";
import { weddingHighlights } from "@/app/(home)/_media";
const props = {
  name: "wedding" as const,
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
      <Film
        {...props}
        name="mini-moon"
        title="Our mini-moon"
        source={{ playbackId: "trip" }}
      />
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

it("requires a playback ID and duration to show the highlights", () => {
  const env = {
    ...process.env,
    HIGHLIGHTS_PLAYBACK_ID: "abc",
    HIGHLIGHTS_DURATION: "3:33",
  };
  expect(
    weddingHighlights({ ...env, HIGHLIGHTS_PLAYBACK_ID: "" }),
  ).toBeUndefined();
  expect(
    weddingHighlights({ ...env, HIGHLIGHTS_DURATION: "" }),
  ).toBeUndefined();
});

describe("film play events", () => {
  const count = jest.fn();
  beforeEach(() => {
    count.mockReset();
    process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT =
      "https://test.goatcounter.example/count";
    window.goatcounter = { count };
  });
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
    delete window.goatcounter;
  });

  it("sends the film's fixed name once when it is played, and never the playback ID", () => {
    const { getByRole } = render(
      <FilmGroup>
        <Film {...props} source={{ playbackId: "abc123" }} />
        <Film
          {...props}
          name="mini-moon"
          title="Our mini-moon"
          source={{ playbackId: "trip456" }}
        />
      </FilmGroup>,
    );
    expect(count).not.toHaveBeenCalled();

    fireEvent.click(getByRole("button", { name: /Play Our wedding day/ }));
    expect(count).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith({
      path: "film-play:wedding",
      title: "film-play:wedding",
      event: true,
      no_session: true,
    });

    fireEvent.click(getByRole("button", { name: /Play Our mini-moon/ }));
    expect(count).toHaveBeenCalledTimes(2);
    expect(count).toHaveBeenLastCalledWith({
      path: "film-play:mini-moon",
      title: "film-play:mini-moon",
      event: true,
      no_session: true,
    });
    expect(JSON.stringify(count.mock.calls)).not.toMatch(/abc123|trip456/);
  });

  it("sends nothing without the endpoint setting", () => {
    delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
    const { getByRole } = render(
      <FilmGroup>
        <Film {...props} source={{ playbackId: "abc123" }} />
      </FilmGroup>,
    );
    fireEvent.click(getByRole("button", { name: /Play Our wedding day/ }));
    expect(count).not.toHaveBeenCalled();
  });
});
