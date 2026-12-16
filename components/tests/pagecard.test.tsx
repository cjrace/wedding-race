import { render } from "../../test-utils/render";
import PageCard, { Pictures } from "../pagecard";
import { axe } from "jest-axe";

const images: Pictures = ["/a.jpg", "/b.jpg", "/c.jpg"];
it.each([true, false])(
  "uses one accessible link for all three images (filmstrip %s)",
  async (filmstrip) => {
    const { getByRole, container } = render(
      <PageCard
        images={images}
        title="Our photos"
        description="Open the album"
        link="https://example.com"
        filmstrip={filmstrip}
      />,
    );
    const link = getByRole("link", { name: "Our photos Open the album" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link.querySelectorAll('img[alt=""]')).toHaveLength(3);
    expect(await axe(container)).toHaveNoViolations();
  },
);
