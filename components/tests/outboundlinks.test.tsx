import { fireEvent } from "@testing-library/react";
import { render } from "../../test-utils";
import HomePage from "@/app/(home)/page";
import OutboundLinks from "../outboundlinks";

// The real page, so the actual links are the ones clicked. The listener sits
// on the document, as in the layout
const count = jest.fn();
const stopNavigation = (event: MouseEvent) => event.preventDefault();

beforeEach(() => {
  count.mockReset();
  process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT =
    "https://test.goatcounter.example/count";
  window.goatcounter = { count };
  // jsdom cannot navigate, so keep a click on a link from trying to
  document.addEventListener("click", stopNavigation);
});

afterEach(() => {
  document.removeEventListener("click", stopNavigation);
  delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
  delete window.goatcounter;
});

function renderPage() {
  return render(
    <>
      <HomePage />
      <OutboundLinks />
    </>,
  );
}

const sent = () => count.mock.calls.map(([vars]) => vars.path as string);

it("counts each of the six Google Photos albums by its own name, never its link", () => {
  const { container } = renderPage();
  const albums = container.querySelectorAll<HTMLAnchorElement>(
    'a[href^="https://photos.app.goo.gl/"]',
  );
  expect(albums).toHaveLength(6);
  albums.forEach((album, index) => {
    fireEvent.click(album);
    expect(sent()).toHaveLength(index + 1);
  });
  expect(sent()).toEqual([
    "album-open:getting-ready",
    "album-open:ceremony-and-reception",
    "album-open:speeches",
    "album-open:first-dance",
    "album-open:wedding-album",
    "album-open:through-your-eyes",
  ]);
  expect(JSON.stringify(count.mock.calls)).not.toMatch(/b92Nu|gc5vda|\?|\/\//);
});

it("ignores a name that is not on the allowed list", () => {
  const { getByRole } = renderPage();
  const link = getByRole("link", { name: /The wedding album/ });
  link.dataset.event = "album-open:gc5vda";
  fireEvent.click(link);
  expect(sent()).toEqual(["outbound:photos.app.goo.gl"]);
});

it("counts the photographer's credit link as its hostname", () => {
  const { getAllByRole } = renderPage();
  fireEvent.click(
    getAllByRole("link", { name: "Scott Carney Photography" })[0],
  );
  expect(sent()).toEqual(["outbound:scottcarneyphotography.com"]);
});

it("counts a click on something inside a link", () => {
  const { getByRole } = renderPage();
  const link = getByRole("link", { name: /The wedding album/ });
  fireEvent.click(link.querySelector("h3")!);
  expect(sent()).toEqual(["album-open:wedding-album"]);
});

it("counts the videographer's credit link too, by hostname only", () => {
  const { getByRole } = renderPage();
  fireEvent.click(getByRole("link", { name: "Every Moment Captured" }));
  expect(sent()).toEqual(["outbound:everymomentcaptured.co.uk"]);
});

const auxClick = (element: Element, button: number) =>
  fireEvent(
    element,
    new MouseEvent("auxclick", { bubbles: true, cancelable: true, button }),
  );

it("counts a middle-click, which opens the link in a new tab", () => {
  const { getByRole } = renderPage();
  auxClick(getByRole("link", { name: /The wedding album/ }), 1);
  expect(sent()).toEqual(["album-open:wedding-album"]);
});

it("does not count a right-click on a link", () => {
  const { getByRole } = renderPage();
  auxClick(getByRole("link", { name: /The wedding album/ }), 2);
  expect(count).not.toHaveBeenCalled();
});

it("does not count links within the page, or clicks that are not on a link", () => {
  const { getByRole } = renderPage();
  fireEvent.click(getByRole("link", { name: "Snippets" }));
  fireEvent.click(getByRole("heading", { level: 1 }));
  expect(count).not.toHaveBeenCalled();
});

it("stops listening when removed", () => {
  const { getByRole, unmount } = renderPage();
  const link = getByRole("link", { name: /The wedding album/ });
  unmount();
  document.body.append(link);
  fireEvent.click(link);
  auxClick(link, 1);
  expect(count).not.toHaveBeenCalled();
});
