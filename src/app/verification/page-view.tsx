import type { Metadata } from "next";

import { FourteenMobileShell } from "@/components/site/mobile-shell";
import { LoaderLink } from "@/components/site/loader-link";
import { SiteSnapshotRefresh } from "@/components/site/site-snapshot-refresh";
import { FourteenTopbar } from "@/components/site/topbar";
import {
  officialContractsRepoUrl,
  officialWalletRepoUrl,
} from "@/content/official-links";
import { getVerificationPageContent } from "@/content/verification-content";
import { getServerSiteSnapshot } from "@/lib/server-site-snapshot";
import { formatUtcDate } from "@/lib/site-intl";
import {
  defaultSiteLocale,
  type SupportedSiteLocale,
} from "@/lib/site-locale";
import { buildPageMetadata } from "@/lib/site-metadata";
import { formatCompactMetric, shortenAddress } from "@/lib/site-format";
import {
  type LiveVerificationSnapshot,
  verificationLinks,
} from "@/lib/site-snapshot-types";

export function getVerificationPageMetadata(
  locale: SupportedSiteLocale = defaultSiteLocale,
): Metadata {
  const metadata = getVerificationPageContent(locale).metadata;
  return buildPageMetadata({ ...metadata, locale, pathname: "/verification" });
}

export const metadata: Metadata = getVerificationPageMetadata();

export async function VerificationPageView({
  locale = defaultSiteLocale,
}: {
  locale?: SupportedSiteLocale;
}) {
  const content = getVerificationPageContent(locale);
  const snapshot =
    await getServerSiteSnapshot<LiveVerificationSnapshot>("verification");

  return (
    <main className="ft-theme ft-page-main ft-page-main--chrome ft-verification-page">
      <FourteenMobileShell />
      <FourteenTopbar />

      <section className="ft-section ft-section--hero ft-placeholder-route">
        <div className="ft-container--wide ft-stack ft-stack--xl">
          <article className="ft-card ft-card--strong ft-placeholder-hero">
            <div className="ft-stack ft-stack--lg">
              <div className="ft-cluster ft-cluster--sm">
                <span className="ft-eyebrow">{content.hero.eyebrow}</span>
                <span className="ft-status-pill live">{content.hero.status}</span>
                <SiteSnapshotRefresh snapshotKeys={["verification"]} />
              </div>

              <div className="ft-stack ft-stack--md">
                <h1 className="ft-title-lg">{content.hero.title}</h1>
                <p className="ft-lead">{content.hero.lead}</p>
              </div>

              {snapshot ? (
                <div className="ft-grid ft-grid--4 ft-verification-page__hero-stats">
                  <article className="ft-price-card">
                    <p className="ft-price-label">{content.hero.stats.totalSupply}</p>
                    <p className="ft-price-main">{formatCompactMetric(snapshot.totalSupplyDisplay)}</p>
                    <p className="ft-price-sub">{content.hero.stats.totalSupplyMeta}</p>
                  </article>
                  <article className="ft-price-card">
                    <p className="ft-price-label">{content.hero.stats.currentPrice}</p>
                    <p className="ft-price-main">{formatCompactMetric(snapshot.currentPriceDisplay)} TRX</p>
                    <p className="ft-price-sub">{content.hero.stats.currentPriceMeta}</p>
                  </article>
                  <article className="ft-price-card">
                    <p className="ft-price-label">{content.hero.stats.vaultCustody}</p>
                    <p className="ft-price-main">{formatCompactMetric(snapshot.vaultCustodyDisplay)}</p>
                    <p className="ft-price-sub">{content.hero.stats.vaultCustodyMeta}</p>
                  </article>
                  <article className="ft-price-card">
                    <p className="ft-price-label">{content.hero.stats.controllerBalance}</p>
                    <p className="ft-price-main">{formatCompactMetric(snapshot.controllerBalanceDisplay)} TRX</p>
                    <p className="ft-price-sub">{content.hero.stats.controllerBalanceMeta}</p>
                  </article>
                </div>
              ) : (
                <div className="ft-note">
                  <strong>{content.hero.stats.readFailed}</strong>{" "}
                  {content.hero.stats.readRetry}
                </div>
              )}
            </div>
          </article>

          <article className="ft-card ft-verification-page__panel">
            <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
              <div className="ft-stack ft-stack--xs">
                <p className="ft-overline">{content.sections.orientation.eyebrow}</p>
                <h2 className="ft-subtitle">{content.sections.orientation.title}</h2>
              </div>

              <p className="ft-text">{content.sections.orientation.body}</p>

              <ul className="ft-list">
                {content.sections.orientation.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>

              <div className="ft-actions ft-actions--stack-mobile">
                <LoaderLink className="ft-btn ft-btn--primary" href="/whitepaper">
                  {content.sections.orientation.openWhitepaper}
                </LoaderLink>
                <LoaderLink className="ft-btn ft-btn--secondary" href="/app">
                  {content.sections.orientation.openApp}
                </LoaderLink>
              </div>
            </div>
          </article>

          {snapshot ? (
            <>
              <div className="ft-grid ft-grid--2-even ft-verification-page__section-grid">
                <article className="ft-card ft-verification-page__panel">
                  <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                    <div className="ft-stack ft-stack--xs">
                      <p className="ft-overline">{content.sections.tokenMap.eyebrow}</p>
                      <h2 className="ft-subtitle">{content.sections.tokenMap.title}</h2>
                    </div>

                    <table className="ft-mini-table ft-verification-page__mini-table">
                      <tbody>
                        <tr>
                          <th>{content.sections.tokenMap.rows.tokenOwner}</th>
                          <td className="ft-right" title={snapshot.tokenOwnerAddress}>
                            {shortenAddress(snapshot.tokenOwnerAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.liquidityRoute}</th>
                          <td className="ft-right" title={snapshot.liquidityPoolAddress}>
                            {shortenAddress(snapshot.liquidityPoolAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.airdropRoute}</th>
                          <td className="ft-right" title={snapshot.airdropAddress}>
                            {shortenAddress(snapshot.airdropAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.directPrice}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.currentPriceDisplay)} TRX</td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.growthRule}</th>
                          <td className="ft-right">{snapshot.annualGrowthRateLabel}</td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.lastPriceUpdate}</th>
                          <td className="ft-right">
                            {formatUtcDate(snapshot.lastPriceUpdateAt, locale)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.tokenMap.rows.snapshotUpdated}</th>
                          <td className="ft-right">{formatUtcDate(snapshot.loadedAt, locale)}</td>
                        </tr>
                      </tbody>
                    </table>

                    <p className="ft-note">{content.sections.tokenMap.note}</p>
                  </div>
                </article>

                <article className="ft-card ft-verification-page__panel">
                  <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                    <div className="ft-stack ft-stack--xs">
                      <p className="ft-overline">{content.sections.controllerState.eyebrow}</p>
                      <h2 className="ft-subtitle">{content.sections.controllerState.title}</h2>
                    </div>

                    <table className="ft-mini-table ft-verification-page__mini-table">
                      <tbody>
                        <tr>
                          <th>{content.sections.controllerState.rows.controllerOwner}</th>
                          <td className="ft-right" title={snapshot.controllerOwnerAddress}>
                            {shortenAddress(snapshot.controllerOwnerAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.contractBalance}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.controllerBalanceDisplay)} TRX</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.ownerAvailable}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.ownerAvailableDisplay)} TRX</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.reservedRewards}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.reservedRewardsDisplay)} TRX</td>
                        </tr>
                        <tr>
                          <th>
                            {content.sections.controllerState.rows.unallocatedPurchaseFunds}
                          </th>
                          <td className="ft-right">
                            {formatCompactMetric(snapshot.unallocatedPurchaseFundsDisplay)} TRX
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.ambassadors}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.ambassadorsCount)}</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.activeAmbassadors}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.activeAmbassadorsCount)}</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.boundBuyers}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.boundBuyersCount)}</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.trackedVolume}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.trackedVolumeDisplay)} TRX</td>
                        </tr>
                        <tr>
                          <th>{content.sections.controllerState.rows.rewardsClaimed}</th>
                          <td className="ft-right">{formatCompactMetric(snapshot.rewardsClaimedDisplay)} TRX</td>
                        </tr>
                      </tbody>
                    </table>

                    <p className="ft-note">{content.sections.controllerState.note}</p>
                  </div>
                </article>
              </div>

              <div className="ft-grid ft-grid--2-even ft-verification-page__section-grid">
                <article className="ft-card ft-verification-page__panel">
                  <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                    <div className="ft-stack ft-stack--xs">
                      <p className="ft-overline">{content.sections.liquidityState.eyebrow}</p>
                      <h2 className="ft-subtitle">{content.sections.liquidityState.title}</h2>
                    </div>

                    <table className="ft-mini-table ft-verification-page__mini-table">
                      <tbody>
                        <tr>
                          <th>{content.sections.liquidityState.rows.controllerBalance}</th>
                          <td className="ft-right">
                            {formatCompactMetric(snapshot.liquidityControllerBalanceDisplay)} TRX
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.liquidityState.rows.controllerOwner}</th>
                          <td
                            className="ft-right"
                            title={snapshot.liquidityControllerOwnerAddress}
                          >
                            {shortenAddress(snapshot.liquidityControllerOwnerAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.liquidityState.rows.minBalance}</th>
                          <td className="ft-right">
                            {formatCompactMetric(snapshot.liquidityMinBalanceDisplay)} TRX
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.liquidityState.rows.dailyRelease}</th>
                          <td className="ft-right">{snapshot.liquidityDailyReleaseLabel}</td>
                        </tr>
                        <tr>
                          <th>{content.sections.liquidityState.rows.justMoneyExecutor}</th>
                          <td className="ft-right" title={snapshot.justMoneyExecutorAddress}>
                            {shortenAddress(snapshot.justMoneyExecutorAddress)}
                          </td>
                        </tr>
                        <tr>
                          <th>{content.sections.liquidityState.rows.sunExecutor}</th>
                          <td className="ft-right" title={snapshot.sunV4ExecutorAddress || "TVMRkwNwYw7mPgyeb5kJih3WrnQ2Bo6jgr"}>
                            {shortenAddress(snapshot.sunV4ExecutorAddress || "TVMRkwNwYw7mPgyeb5kJih3WrnQ2Bo6jgr")}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <p className="ft-note">{content.sections.liquidityState.note}</p>
                  </div>
                </article>

                <article className="ft-card ft-verification-page__panel">
                  <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                    <div className="ft-stack ft-stack--xs">
                      <p className="ft-overline">{content.sections.reserveLayer.eyebrow}</p>
                      <h2 className="ft-subtitle">{content.sections.reserveLayer.title}</h2>
                    </div>

                    <p className="ft-text">{content.sections.reserveLayer.body}</p>

                    <div className="ft-grid ft-grid--2 ft-verification-page__asset-grid">
                      {snapshot.assets.map((asset) => (
                        <article
                          key={asset.address}
                          className="ft-card ft-card--plain ft-verification-page__asset-card"
                        >
                          <p className="ft-card-title-top">{asset.title}</p>
                          <h3 className="ft-card-title">
                            {formatCompactMetric(asset.balanceDisplay)} 4TEEN
                          </h3>
                          <p className="ft-text">{asset.role}</p>
                          <p className="ft-text" title={asset.address}>
                            {shortenAddress(asset.address)}
                          </p>
                          <LoaderLink
                            className="ft-link ft-verification-page__address"
                            href={asset.href}
                            showLinkIcon
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {content.sections.reserveLayer.labels.verify}
                          </LoaderLink>
                        </article>
                      ))}
                    </div>

                    <p className="ft-note">{content.sections.reserveLayer.note}</p>
                  </div>
                </article>
              </div>
            </>
          ) : null}

          <article className="ft-card ft-verification-page__panel">
            <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
              <div className="ft-stack ft-stack--xs">
                <p className="ft-overline">{content.sections.architecture.eyebrow}</p>
                <h2 className="ft-subtitle">{content.sections.architecture.title}</h2>
              </div>

              <div className="ft-grid ft-grid--4 ft-verification-page__detail-grid">
                {content.sections.architecture.cards.map((card) => (
                  <article
                    key={card.title}
                    className="ft-card ft-card--plain ft-verification-page__detail-card"
                  >
                    <p className="ft-card-title-top">{card.eyebrow}</p>
                    <h3 className="ft-card-title">{card.title}</h3>
                    <p className="ft-text">{card.text}</p>
                  </article>
                ))}
              </div>

              <p className="ft-note">{content.sections.architecture.note}</p>
            </div>
          </article>

          <div className="ft-grid ft-grid--2-even ft-verification-page__section-grid">
            <article className="ft-card ft-verification-page__panel">
              <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                <div className="ft-stack ft-stack--xs">
                  <p className="ft-overline">{content.sections.verification.eyebrow}</p>
                  <h2 className="ft-subtitle">{content.sections.verification.title}</h2>
                </div>

                <p className="ft-text">{content.sections.verification.body}</p>

                <div className="ft-grid ft-grid--2 ft-verification-page__proof-grid">
                  <div className="ft-stack ft-stack--xs">
                    <p className="ft-price-label">{content.sections.verification.groups.core}</p>
                    <div className="ft-links ft-links--stack">
                      <LoaderLink className="ft-link" href={verificationLinks.token} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.token}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.controller} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.controller}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.liquidityController} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.liquidityController}
                      </LoaderLink>
                    </div>
                  </div>

                  <div className="ft-stack ft-stack--xs">
                    <p className="ft-price-label">{content.sections.verification.groups.vaults}</p>
                    <div className="ft-links ft-links--stack">
                      <LoaderLink className="ft-link" href={verificationLinks.fourteenVault} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.fourteenVault}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.teamLockVault} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.teamLockVault}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.airdropVault} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.airdropVault}
                      </LoaderLink>
                    </div>
                  </div>

                  <div className="ft-stack ft-stack--xs">
                    <p className="ft-price-label">
                      {content.sections.verification.groups.execution}
                    </p>
                    <div className="ft-links ft-links--stack">
                      <LoaderLink className="ft-link" href={verificationLinks.bootstrapper} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.bootstrapper}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.justMoneyExecutor} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.justMoneyExecutor}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.sunV4Executor} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.sunV4Executor}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.justMoneyPair} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.justMoneyPair}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.sunV4PoolManager} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.sunV4PoolManager}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={verificationLinks.legacyLiquidityController} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.legacyLiquidityController}
                      </LoaderLink>
                    </div>
                  </div>

                  <div className="ft-stack ft-stack--xs">
                    <p className="ft-price-label">{content.sections.verification.groups.source}</p>
                    <div className="ft-links ft-links--stack">
                      <LoaderLink className="ft-link" href={officialContractsRepoUrl} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.contractsRepo}
                      </LoaderLink>
                      <LoaderLink className="ft-link" href={officialWalletRepoUrl} rel="noopener noreferrer" showLinkIcon target="_blank">
                        {content.sections.verification.labels.walletRepo}
                      </LoaderLink>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            <article className="ft-card ft-verification-page__cta-panel">
              <div className="ft-stack ft-stack--md ft-verification-page__panel-stack">
                <div className="ft-stack ft-stack--xs">
                  <p className="ft-overline">{content.sections.cta.eyebrow}</p>
                  <h2 className="ft-subtitle">{content.sections.cta.title}</h2>
                </div>

                <p className="ft-text">{content.sections.cta.body}</p>

                <div className="ft-actions ft-actions--stack-mobile">
                  <LoaderLink className="ft-btn ft-btn--primary" href="/app">
                    {content.sections.cta.openApp}
                  </LoaderLink>
                  <LoaderLink className="ft-btn ft-btn--secondary" href="/buy">
                    {content.sections.cta.openBuy}
                  </LoaderLink>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function VerificationPage() {
  return <VerificationPageView />;
}
