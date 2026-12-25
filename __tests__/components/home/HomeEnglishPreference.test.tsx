import HeroHeader from "@/components/home/hero/HeroHeader";
import HomePageTextSection from "@/components/home/HomePageTextSection";
import { setLanguagePreference } from "@/hooks/useLanguagePreference";
import { getLanguagePreference } from "@/i18n/locales";
import { t } from "@/i18n/messages";
import { act, render, screen } from "@testing-library/react";

const TITLE =
  "A human-protected network for information-intensive organizations";

// New lines have no UK dictionary entry until 6529-translate is synced, so UK
// readers see the US wording, never an empty heading.
it("keeps the homepage readable when switching between US and UK English", () => {
  const previous = getLanguagePreference();
  try {
    setLanguagePreference("en-US");
    render(
      <>
        <HeroHeader />
        <HomePageTextSection />
      </>
    );
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveAccessibleName(TITLE);
    act(() => setLanguagePreference("en-GB"));
    expect(heading).toHaveAccessibleName(t("en-GB", "home.enterprise.title"));
    expect(heading).not.toBeEmptyDOMElement();
    expect(
      screen.getByText(t("en-GB", "home.trust.body"), { exact: true })
    ).toBeVisible();
  } finally {
    act(() => setLanguagePreference(previous));
  }
});

it("starts the page description with the headline", () => {
  expect(t("en-US", "home.enterprise.meta")).toMatch(new RegExp(`^${TITLE}`));
});
