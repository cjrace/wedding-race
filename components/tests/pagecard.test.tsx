import { render } from "../../test-utils/render";
import PageCard, { Pictures } from "../pagecard";
import { axe } from "jest-axe";

const covers: Pictures[] = [["/a.jpg"], ["/a.jpg", "/b.jpg", "/c.jpg"]];
it.each(covers.map((images) => ({ images })))(
  "uses one accessible link for the album with $images",
  async ({ images }) => {
    const { getByRole, container } = render(
      <PageCard
        images={images}
        title="Our photos"
        description="Open the album"
        link="https://example.com"
        event="album-open:speeches"
      />,
    );
    const link = getByRole("link", { name: "Our photos Open the album" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link.querySelectorAll('img[alt=""]')).toHaveLength(images.length);
    expect(await axe(container)).toHaveNoViolations();
  },
);
