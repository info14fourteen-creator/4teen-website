import { getSearchContent } from "@/content/search-content";
import { getGenesisDeckContent } from "@/content/genesis-content";
import { getOnePagerContent } from "@/content/one-pager-content";
import { getPublicPagesContent } from "@/content/public-pages-content";
import { getAllSiteNav } from "@/lib/site-config";
import { verificationLinks } from "@/lib/site-snapshot-types";
import {
  defaultSiteLocale,
  localizeSiteHref,
  stripSiteLocaleSegment,
  type SupportedSiteLocale,
} from "@/lib/site-locale";

export type SiteSearchEntry = {
  title: string;
  href: string;
  meta: string;
  kind: "internal" | "external";
  keywords: string[];
};

function navLabel(href: string, locale: SupportedSiteLocale) {
  return getAllSiteNav(locale).find((link) => link.href === href)?.label ?? href;
}

export function getSiteSearchEntries(
  locale: SupportedSiteLocale = defaultSiteLocale,
): SiteSearchEntry[] {
  const copy = getSearchContent(locale);
  const publicPages = getPublicPagesContent(locale);
  const genesisPage = getGenesisDeckContent(locale);
  const onePagerPage = getOnePagerContent(locale);

  return [
    {
      title: navLabel("/", locale),
      href: localizeSiteHref("/", locale),
      meta: copy.meta.mainRoute,
      kind: "internal",
      keywords: ["home", "main", "overview", "protocol"],
    },
    {
      title: navLabel("/buy", locale),
      href: localizeSiteHref("/buy", locale),
      meta: copy.meta.protocolSurface,
      kind: "internal",
      keywords: ["buy", "direct buy", "mint", "purchase", "entry", "fourteentoken"],
    },
    {
      title: navLabel("/unlock", locale),
      href: localizeSiteHref("/unlock", locale),
      meta: copy.meta.protocolSurface,
      kind: "internal",
      keywords: ["unlock", "timeline", "lock", "14 days", "locked balance"],
    },
    {
      title: navLabel("/liquidity", locale),
      href: localizeSiteHref("/liquidity", locale),
      meta: copy.meta.protocolSurface,
      kind: "internal",
      keywords: ["liquidity", "controller", "bootstrapper", "execution", "release"],
    },
    {
      title: navLabel("/swap", locale),
      href: localizeSiteHref("/swap", locale),
      meta: copy.meta.protocolSurface,
      kind: "internal",
      keywords: ["swap", "market", "dex", "pair", "quote"],
    },
    {
      title: navLabel("/airdrop", locale),
      href: localizeSiteHref("/airdrop", locale),
      meta: copy.meta.growthSurface,
      kind: "internal",
      keywords: ["airdrop", "telegram", "instagram", "x", "claim", "vault"],
    },
    {
      title: navLabel("/ambassadors", locale),
      href: localizeSiteHref("/ambassadors", locale),
      meta: copy.meta.growthSurface,
      kind: "internal",
      keywords: ["ambassador", "earn", "referral", "buyers", "rewards", "cabinet", "dashboard"],
    },
    {
      title: navLabel("/whitepaper", locale),
      href: localizeSiteHref("/whitepaper", locale),
      meta: copy.meta.proofSurface,
      kind: "internal",
      keywords: ["whitepaper", "docs", "mechanics", "architecture", "documentation"],
    },
    {
      title: navLabel("/verification", locale),
      href: localizeSiteHref("/verification", locale),
      meta: copy.meta.proofSurface,
      kind: "internal",
      keywords: ["verification", "contracts", "explorer", "repo", "trust", "proof"],
    },
    {
      title: navLabel("/blog", locale),
      href: localizeSiteHref("/blog", locale),
      meta: copy.meta.proofSurface,
      kind: "internal",
      keywords: ["blog", "updates", "articles", "posts", "news"],
    },
    {
      title: navLabel("/app", locale),
      href: localizeSiteHref("/app", locale),
      meta: copy.meta.downloadRoute,
      kind: "internal",
      keywords: ["app", "mobile app", "wallet", "download", "app store", "google play"],
    },
    {
      title: publicPages.privacy.metadata.title,
      href: localizeSiteHref("/privacy", locale),
      meta: copy.meta.publicPolicy,
      kind: "internal",
      keywords: ["privacy", "data", "wallet addresses", "external links", "policy"],
    },
    {
      title: publicPages.terms.metadata.title,
      href: localizeSiteHref("/terms", locale),
      meta: copy.meta.publicPolicy,
      kind: "internal",
      keywords: ["terms", "risk", "non-custodial", "responsibility", "policy"],
    },
    {
      title: publicPages.support.metadata.title,
      href: localizeSiteHref("/support", locale),
      meta: copy.meta.supportRoute,
      kind: "internal",
      keywords: ["support", "contact", "telegram", "discord", "help", "official channels"],
    },
    {
      title: genesisPage.metadata.title,
      href: localizeSiteHref("/deck", locale),
      meta: copy.meta.proofSurface,
      kind: "internal",
      keywords: [
        "genesis",
        "deck",
        "investor",
        "investor deck",
        "funding",
        "capital",
        "investment",
        "pitch",
      ],
    },
    {
      title: onePagerPage.metadata.title,
      href: localizeSiteHref("/one-pager", locale),
      meta: copy.meta.proofSurface,
      kind: "internal",
      keywords: [
        "one-pager",
        "one pager",
        "brief",
        "investor brief",
        "summary",
        "overview",
        "funding",
        "pitch",
      ],
    },
    {
      title: "FourteenToken",
      href: "https://tronscan.org/#/token20/TMLXiCW2ZAkvjmn79ZXa4vdHX5BE3n9x4A",
      meta: copy.meta.coreContract,
      kind: "external",
      keywords: ["fourteentoken", "token", "contract", "buytokens", "getcurrentprice"],
    },
    {
      title: "FourteenController",
      href: "https://tronscan.org/#/contract/TF8yhohRfMxsdVRr7fFrYLh5fxK8sAFkeZ",
      meta: copy.meta.coreContract,
      kind: "external",
      keywords: ["controller", "ambassador", "dashboard", "withdraw rewards", "register"],
    },
    {
      title: "FourteenLiquidityReserve",
      href: verificationLinks.liquidityController,
      meta: copy.meta.coreContract,
      kind: "external",
      keywords: ["liquidity controller", "execute liquidity", "release", "router"],
    },
    {
      title: "FourteenLiquidityBootstrapperV2",
      href: verificationLinks.bootstrapper,
      meta: copy.meta.liquidityContract,
      kind: "external",
      keywords: ["bootstrapper", "liquidity", "executor", "sun", "justmoney"],
    },
    {
      title: "FourteenJustMoneyExecutor",
      href: verificationLinks.justMoneyExecutor,
      meta: copy.meta.liquidityContract,
      kind: "external",
      keywords: ["justmoney", "liquidity", "executor", "lp"],
    },
    {
      title: "SunV4LiquidityExecutor",
      href: verificationLinks.sunV4Executor,
      meta: copy.meta.liquidityContract,
      kind: "external",
      keywords: ["sunswap v4", "sun.io", "liquidity", "executor", "position nft"],
    },
    {
      title: "AirdropVault",
      href: "https://tronscan.org/#/contract/TV6eXKWCsZ15c3Svz39mRQWtBsqvNNBwpQ",
      meta: copy.meta.growthContract,
      kind: "external",
      keywords: ["airdrop vault", "claims", "waves", "platform bit", "distribution"],
    },
    {
      title: "Wallet App Repo",
      href: "https://github.com/info14fourteen-creator/4teen-wallet-app",
      meta: copy.meta.githubSource,
      kind: "external",
      keywords: ["wallet repo", "mobile app", "github", "wallet app"],
    },
    {
      title: "Smart Contracts Repo",
      href: "https://github.com/info14fourteen-creator/4teen-smart-contracts",
      meta: copy.meta.githubSource,
      kind: "external",
      keywords: ["contracts repo", "smart contracts", "github", "solidity"],
    },
  ];
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function isCurrentRoute(currentPath: string, href: string) {
  const normalizedCurrentPath = stripSiteLocaleSegment(currentPath);
  const normalizedHref = stripSiteLocaleSegment(href);

  if (normalizedHref === "/") {
    return normalizedCurrentPath === "/";
  }

  return (
    normalizedCurrentPath === normalizedHref ||
    normalizedCurrentPath.startsWith(`${normalizedHref}/`)
  );
}

export function searchSiteEntries(
  query: string,
  currentPath?: string,
  locale: SupportedSiteLocale = defaultSiteLocale,
) {
  const resultLimit = 14;
  const siteSearchEntries = getSiteSearchEntries(locale);
  const normalized = normalize(query);
  if (!normalized) {
    const entries = siteSearchEntries.slice();

    if (!currentPath) {
      return entries.slice(0, resultLimit);
    }

    const activeIndex = entries.findIndex(
      (entry) => entry.kind === "internal" && isCurrentRoute(currentPath, entry.href),
    );

    if (activeIndex > 0) {
      const [activeEntry] = entries.splice(activeIndex, 1);
      entries.unshift(activeEntry);
    }

    return entries.slice(0, resultLimit);
  }

  const tokens = normalized.split(/\s+/).filter(Boolean);

  return siteSearchEntries
    .map((entry) => {
      const haystack = normalize(
        [entry.title, entry.meta, ...entry.keywords].join(" "),
      );

      let score = 0;
      if (normalize(entry.title).startsWith(normalized)) score += 14;
      if (haystack.includes(normalized)) score += 8;

      for (const token of tokens) {
        if (normalize(entry.title).includes(token)) score += 5;
        if (haystack.includes(token)) score += 2;
      }

      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, resultLimit)
    .map((item) => item.entry);
}
