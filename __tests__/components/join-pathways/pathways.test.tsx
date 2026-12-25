import { CioPathway } from "@/components/join-pathways/CioPathway";
import { CryptoPathway } from "@/components/join-pathways/CryptoPathway";
import { ExecutivePathway } from "@/components/join-pathways/ExecutivePathway";
import { useNftPurchasingVisibility } from "@/hooks/useNftPurchasingVisibility";
import { GUIDED_ONBOARDING_URL } from "@/lib/join-pathways/contact";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("@/contexts/TitleContext", () => ({ useSetTitle: jest.fn() }));
jest.mock("@/hooks/useNftPurchasingVisibility", () => ({
  useNftPurchasingVisibility: jest.fn(),
}));
jest.mock("@/components/about/AboutSubscriptionsProfileButton", () => ({
  __esModule: true,
  default: () => <button type="button">Subscribe</button>,
}));

const purchasing = jest.mocked(useNftPurchasingVisibility);
const fetchMock = jest.fn();

beforeEach(() => {
  purchasing.mockReturnValue({
    hideNftPurchasing: false,
    shouldRedirect: false,
    reservesNftPurchasingSpace: false,
  });
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

describe("CryptoPathway", () => {
  it("shows the cost, the time and the name for each stack", async () => {
    const user = userEvent.setup();
    render(<CryptoPathway />);
    expect(screen.getByText("0.6529 ETH")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "1 Meme" }));
    expect(screen.getByText("0.06529 ETH")).toBeInTheDocument();
    expect(screen.getByText("About 79 days")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "100 Memes" }));
    expect(screen.getByText("6.529 ETH")).toBeInTheDocument();
    expect(screen.getByText("About 8 months")).toBeInTheDocument();
    expect(screen.getByText(/Top-ups are not refundable/)).toBeInTheDocument();
  });

  it("offers no purchase where purchasing is hidden", () => {
    purchasing.mockReturnValue({
      hideNftPurchasing: true,
      shouldRedirect: true,
      reservesNftPurchasingSpace: false,
    });
    render(<CryptoPathway />);
    expect(screen.queryByText(/ETH/)).not.toBeInTheDocument();
    expect(screen.queryByText("Subscribe")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse Waves" })).toHaveAttribute(
      "href",
      "/waves"
    );
  });
});

async function answerSurvey() {
  const user = userEvent.setup();
  render(<CioPathway />);
  for (const answer of [
    "One public cloud",
    "2 to 5",
    "Hours",
    "Internal",
    "Our own hardware",
    "Audit trails and records",
    "Customer database",
    "See my map",
  ]) {
    await user.click(screen.getByRole("button", { name: answer }));
  }
  return user;
}

describe("CioPathway", () => {
  it("turns six answers into a map, and says the network is in testing", async () => {
    await answerSurvey();
    expect(
      screen.getByRole("heading", { name: "Your first map" })
    ).toHaveFocus();
    const column = (name: string) =>
      within(screen.getByRole("heading", { name }).parentElement!);
    expect(
      column("Pilot first").getByText("Audit trails and records")
    ).toBeInTheDocument();
    expect(
      column("Keep where it is").getByText("Customer database")
    ).toBeInTheDocument();
    expect(screen.getByText(/Don't move live systems yet/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the answers only when the visitor ticks the box", async () => {
    fetchMock.mockResolvedValue({ ok: true });
    const user = await answerSurvey();
    await user.type(screen.getByLabelText("Work email"), "cio@example.com");
    await user.click(screen.getByLabelText("Send my answers too"));
    await user.click(screen.getByRole("button", { name: "Get my guide" }));
    expect(
      await screen.findByText(/CheckID will email you/)
    ).toBeInTheDocument();
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe(GUIDED_ONBOARDING_URL);
    expect(JSON.parse(request.body)).toMatchObject({
      email: "cio@example.com",
      path: "cio",
      answers: expect.stringContaining("One public cloud"),
    });
  });
});

describe("ExecutivePathway", () => {
  it("walks through five lessons to where the network is today", async () => {
    const user = userEvent.setup();
    render(<ExecutivePathway />);
    for (let lesson = 1; lesson < 5; lesson += 1) {
      await user.click(screen.getByRole("button", { name: "Next" }));
    }
    expect(
      screen.getByRole("heading", { name: "Where it is today" })
    ).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("checks the email, and keeps it when sending fails", async () => {
    const user = userEvent.setup();
    const consoleError = jest.spyOn(console, "error").mockImplementation();
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    render(<ExecutivePathway />);
    const send = screen.getByRole("button", { name: "Get my guide" });

    await user.click(send);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter an email");
    expect(fetchMock).not.toHaveBeenCalled();

    const email = screen.getByLabelText("Work email");
    await user.type(email, "ceo@example.com");
    await user.click(send);
    expect(await screen.findByText(/That didn't send/)).toBeInTheDocument();
    expect(email).toHaveValue("ceo@example.com");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      email: "ceo@example.com",
      path: "executive",
    });
    consoleError.mockRestore();
  });
});
