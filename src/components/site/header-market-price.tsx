"use client";

import { useEffect, useState } from "react";
import { getChromeContent } from "@/content/chrome-content";
import { readMarketPrice, type MarketPricePayload } from "@/lib/client-market-price";
import { parseNumberish } from "@/lib/site-format";
import { useCurrentSiteLocale } from "@/lib/use-current-site-locale";

function formatHeaderPrice(value: string | number | null | undefined) {
  const numeric = parseNumberish(value);

  if (numeric === null) {
    return typeof value === "string" && value.trim() ? value.trim() : "—";
  }

  return numeric.toFixed(numeric > 0 && numeric < 1 ? 6 : 2);
}

function MarketPriceLoading({ compact = false }: { compact?: boolean }) {
  const chrome = getChromeContent(useCurrentSiteLocale());
  return (
    <div className={`ft-header-market ${compact ? "is-compact" : ""} is-loading`}>
      <span className="ft-header-market__status">{chrome.market.loading}</span>
    </div>
  );
}

export function HeaderMarketPrice({ compact = false }: { compact?: boolean }) {
  const chrome = getChromeContent(useCurrentSiteLocale());
  const [payload, setPayload] = useState<MarketPricePayload | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;

    async function readViaSnapshotProxy() {
      try {
        const json = await readMarketPrice();
        const snapshot = json.snapshot;

        if (!active || !json.ok || !snapshot?.base || !snapshot.quotes?.length) {
          throw new Error("Price fetch returned an empty snapshot");
        }

        setPayload({
          ok: true,
          snapshot,
        });
        setHasError(false);
      } catch {
        if (!active) return;
        setHasError(true);
      }
    }

    void readViaSnapshotProxy();
    const refreshId = window.setInterval(() => {
      void readViaSnapshotProxy();
    }, 300000);

    return () => {
      active = false;
      window.clearInterval(refreshId);
    };
  }, []);

  useEffect(() => {
    const quotes = payload?.snapshot?.quotes ?? [];
    if (quotes.length < 2) return;

    const rotateId = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % quotes.length);
    }, 2400);

    return () => {
      window.clearInterval(rotateId);
    };
  }, [payload]);

  if (!payload && hasError) {
    return (
      <div className={`ft-header-market ${compact ? "is-compact" : ""} is-error`}>
        <span className="ft-header-market__status">{chrome.market.unavailable}</span>
      </div>
    );
  }

  if (!payload) {
    return <MarketPriceLoading compact={compact} />;
  }

  const quote = payload.snapshot?.quotes?.[quoteIndex] ?? payload.snapshot?.quotes?.[0];
  const base = payload.snapshot?.base;

  if (!quote || !base) {
    return <MarketPriceLoading compact={compact} />;
  }

  return (
    <div
      aria-label={chrome.market.liveAria}
      className={`ft-header-market ${compact ? "is-compact" : ""}`}
    >
      <span className="ft-header-market__group">
        <span className="ft-header-market__value">{formatHeaderPrice(base.value)}</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          className="ft-header-market__icon"
          height={18}
          loading="eager"
          referrerPolicy="no-referrer"
          src={base.icon}
          width={18}
        />
      </span>

      <span className="ft-header-market__eq">=</span>

      <span className="ft-header-market__group ft-header-market__group--quote">
        <span className="ft-header-market__value">{formatHeaderPrice(quote.value)}</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          className="ft-header-market__icon"
          height={18}
          loading="eager"
          referrerPolicy="no-referrer"
          src={quote.icon}
          width={18}
        />
      </span>
    </div>
  );
}
