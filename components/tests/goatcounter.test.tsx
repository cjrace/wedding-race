import { render } from "../../test-utils";
import GoatCounter from "../goatcounter";

jest.mock("next/script", () => ({
  __esModule: true,
  default: ({ onReady }: { onReady?: () => void }) => {
    onReady?.();
    return null;
  },
}));

const count = jest.fn();

beforeEach(() => {
  // CI sets the endpoint for the whole job, so start each test without it
  delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
  count.mockClear();
  window.goatcounter = { count };
  window.history.pushState({}, "", "/?invite=guest-details#films");
});

afterEach(() => {
  delete process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT;
});

describe("GoatCounter", () => {
  it("sends nothing without an endpoint", () => {
    render(<GoatCounter />);
    expect(count).not.toHaveBeenCalled();
  });

  it("sends one page view with the pathname alone", () => {
    process.env.NEXT_PUBLIC_GOATCOUNTER_ENDPOINT =
      "https://example.goatcounter.com/count";
    render(<GoatCounter />);
    expect(count).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith({ path: "/" });
  });
});
