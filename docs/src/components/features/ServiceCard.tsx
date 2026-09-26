/**
 * ServiceCard Component
 *
 * Displays a service card with score, rank, badges, and metadata.
 * Supports click to open service detail modal.
 */

import { memo } from 'react';
import type { ServiceData, DisplayMode } from '../../types/index.js';
import { RankBadge, ServiceBadges, ScoreBadge, type RankType } from '../ui/Badge.js';

// Icons as components for cleaner JSX
function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function PRIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M1.705 8.005a.75.75 0 0 1 .834.656 5.5 5.5 0 0 0 9.592 2.97l-1.204-1.204a.25.25 0 0 1 .177-.427h3.646a.25.25 0 0 1 .25.25v3.646a.25.25 0 0 1-.427.177l-1.38-1.38A7.002 7.002 0 0 1 1.05 8.84a.75.75 0 0 1 .656-.834ZM8 2.5a5.487 5.487 0 0 0-4.131 1.869l1.204 1.204A.25.25 0 0 1 4.896 6H1.25A.25.25 0 0 1 1 5.75V2.104a.25.25 0 0 1 .427-.177l1.38 1.38A7.002 7.002 0 0 1 14.95 7.16a.75.75 0 0 1-1.49.178A5.5 5.5 0 0 0 8 2.5Z" />
    </svg>
  );
}

function TeamIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 5.5a3.5 3.5 0 1 1 5.898 2.549 5.508 5.508 0 0 1 3.034 4.084.75.75 0 1 1-1.482.235 4 4 0 0 0-7.9 0 .75.75 0 0 1-1.482-.236A5.507 5.507 0 0 1 3.102 8.05 3.493 3.493 0 0 1 2 5.5ZM11 4a3.001 3.001 0 0 1 2.22 5.018 5.01 5.01 0 0 1 2.56 3.012.749.749 0 0 1-.885.954.752.752 0 0 1-.549-.514 3.507 3.507 0 0 0-2.522-2.372.75.75 0 0 1-.574-.73v-.352a.75.75 0 0 1 .416-.672A1.5 1.5 0 0 0 11 5.5.75.75 0 0 1 11 4Zm-5.5-.5a2 2 0 1 0-.001 3.999A2 2 0 0 0 5.5 3.5Z" />
    </svg>
  );
}

// Utility functions
function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  return date.toLocaleDateString();
}

function formatRelativeTime(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) {
    return 'just now';
  }
  if (diffMins < 60) {
    return `${diffMins}m ago`;
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  return `${diffDays}d ago`;
}

interface ServiceCardProps {
  service: ServiceData;
  isStale?: boolean;
  variant?: DisplayMode;
  onCardClick?: (org: string, repo: string) => void;
  onTeamClick?: (teamName: string) => void;
  onTriggerWorkflow?: (org: string, repo: string) => Promise<boolean | undefined> | void;
}

export const ServiceCard = memo(function ServiceCard({
  service,
  isStale = false,
  variant = 'grid',
  onCardClick,
  onTeamClick,
  onTriggerWorkflow,
}: ServiceCardProps) {
  const canTrigger = isStale && service.installed;
  const teamName = service.team?.primary;

  const handleTriggerClick = async () => {
    await onTriggerWorkflow?.(service.org, service.repo);
  };

  return (
    <article
      className={`service-card rank-${service.rank}${variant === 'list' ? ' service-card--list' : ''}`}
      data-rank={service.rank}
    >
      <div className="service-info" data-label="Service">
        <span className="sr-only">Service</span>
        <button
          type="button"
          className="service-detail-button"
          aria-label={`Open ${service.name} details`}
          onClick={() => onCardClick?.(service.org, service.repo)}
        >
          <span className="service-name">{service.name}</span>
          <span className="service-org">{service.org}/{service.repo}</span>
        </button>
      </div>

      <div className="service-rank-cell" data-label="Rank">
        <span className="sr-only">Rank</span>
        <RankBadge rank={service.rank as RankType} />
      </div>

      <div className="service-badges-cell" data-label="Status">
        <span className="sr-only">Status</span>
        <ServiceBadges
          hasApi={service.has_api}
          isStale={isStale}
          isInstalled={service.installed}
        />
      </div>

      <div className="service-icons" data-label="Actions">
        <span className="sr-only">Actions</span>
        {canTrigger && (
          <button
            type="button"
            className="trigger-btn trigger-btn-icon"
            onClick={handleTriggerClick}
            title="Re-run scorecard workflow"
            aria-label="Re-run scorecard workflow"
          >
            <RefreshIcon />
          </button>
        )}
        <a
          href={`https://github.com/${service.org}/${service.repo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="github-icon-link"
          title="View on GitHub"
          aria-label="View on GitHub"
        >
          <GitHubIcon />
        </a>
        {!service.installed && service.installation_pr && (
          <a
            href={service.installation_pr.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`pr-icon-link pr-icon-${service.installation_pr.state.toLowerCase()}`}
            title={`${service.installation_pr.state === 'OPEN' ? 'Open' : 'Closed'} installation PR #${service.installation_pr.number}`}
            aria-label={`${service.installation_pr.state === 'OPEN' ? 'Open' : 'Closed'} installation PR #${service.installation_pr.number}`}
          >
            <PRIcon />
          </a>
        )}
      </div>

      <div className="service-metric-cell" data-label="Score">
        <span className="sr-only">Score</span>
        <ScoreBadge score={service.score} />
      </div>

      <div className="service-team-cell" data-label="Team">
        <span className="sr-only">Team</span>
        {teamName ? (
          <button
            type="button"
            className="service-team-link"
            onClick={() => onTeamClick?.(teamName)}
          >
            <TeamIcon />
            {teamName}
          </button>
        ) : (
          <span className="service-value-empty">—</span>
        )}
      </div>

      <div className="service-meta" data-label="Last updated">
        <span className="sr-only">Last updated</span>
        <span>{formatDate(service.last_updated)}</span>
        {service.installation_pr?.updated_at && (
          <span
            className="pr-status-timestamp"
            title={`PR status last fetched at ${new Date(service.installation_pr.updated_at).toLocaleString()}`}
          >
            PR {formatRelativeTime(service.installation_pr.updated_at)}
          </span>
        )}
      </div>
    </article>
  );
});

/**
 * ServiceGrid - Container for service cards
 */
interface ServiceGridProps {
  services: ServiceData[];
  totalCount?: number;
  loading?: boolean;
  error?: string | null;
  checksHash?: string | null;
  variant?: DisplayMode;
  isServiceStale?: (service: ServiceData, checksHash: string | null) => boolean;
  onCardClick?: (org: string, repo: string) => void;
  onTeamClick?: (teamName: string) => void;
  onTriggerWorkflow?: (org: string, repo: string) => Promise<boolean | undefined> | void;
  onClearFilters?: () => void;
}

export function ServiceGrid({
  services,
  totalCount = services.length,
  loading = false,
  error = null,
  checksHash = null,
  variant = 'grid',
  isServiceStale,
  onCardClick,
  onTeamClick,
  onTriggerWorkflow,
  onClearFilters,
}: ServiceGridProps) {
  if (loading) {
    return (
      <div className="catalog-state catalog-state--loading" role="status">
        <h3>Loading services</h3>
        <p>Reading the latest catalog data…</p>
      </div>
    );
  }

  const errorState = error && (
    <div className="catalog-state catalog-state--error" role="alert">
      <h3>{totalCount === 0 ? 'Could not load services' : 'Could not refresh services'}</h3>
      <p>{error}</p>
    </div>
  );

  if (error && totalCount === 0) {
    return errorState;
  }

  if (services.length === 0) {
    const isEmptyCatalog = totalCount === 0;
    return (
      <>
        {errorState}
        <div className="catalog-state empty-state">
          <h3>
            {isEmptyCatalog
              ? 'No services in this catalog yet'
              : 'No services match your filters'}
          </h3>
          <p>
            {isEmptyCatalog
              ? 'Add services to start monitoring quality across your catalog.'
              : 'Adjust your search or clear filters to see the full catalog.'}
          </p>
          {!isEmptyCatalog && onClearFilters && (
            <button type="button" className="btn-secondary" onClick={onClearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      {errorState}
      <p className="matrix-adaptation-note">
        On smaller screens, each matrix row becomes a labeled card while keeping every comparison field.
      </p>
      <div className="service-comparison-header" aria-hidden="true">
        <span>Service</span>
        <span>Rank</span>
        <span>Status</span>
        <span>Actions</span>
        <span>Score</span>
        <span>Team</span>
        <span>Updated</span>
      </div>
      {services.map((service) => {
        const isStale = isServiceStale?.(service, checksHash) ?? false;
        return (
          <ServiceCard
            key={`${service.org}/${service.repo}`}
            service={service}
            isStale={isStale}
            variant={variant}
            onCardClick={onCardClick}
            onTeamClick={onTeamClick}
            onTriggerWorkflow={onTriggerWorkflow}
          />
        );
      })}
    </>
  );
}
