'use client';

import { useEffect, useState } from 'react';
import {
  DOWNLOAD_CONFIG,
  GITHUB_RELEASE_API_URL,
  GITHUB_RELEASE_FALLBACK_URL,
  type LatestReleaseInfo,
} from '@/types/landlord';

interface GitHubAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
}

interface GitHubReleaseResponse {
  tag_name?: string;
  name?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return DOWNLOAD_CONFIG.fileSize;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function normalizeReleaseVersion(tagName?: string, releaseName?: string): string {
  const candidates = [tagName, releaseName];
  for (const raw of candidates) {
    if (!raw) continue;
    const match = raw.match(/v?(\d+\.\d+(?:\.\d+)?)/i);
    if (match?.[1]) {
      return `v${match[1]}`;
    }
  }
  return DOWNLOAD_CONFIG.version;
}

const DEFAULT_RELEASE_INFO: LatestReleaseInfo = {
  version: DOWNLOAD_CONFIG.version,
  tagName: DOWNLOAD_CONFIG.version,
  downloadUrl: GITHUB_RELEASE_FALLBACK_URL,
  releasePageUrl: GITHUB_RELEASE_FALLBACK_URL,
  fileSizeLabel: DOWNLOAD_CONFIG.fileSize,
  assetName: null,
  isLoading: true,
  fromApi: false,
};

export function useLatestRelease(): LatestReleaseInfo {
  const [release, setRelease] = useState<LatestReleaseInfo>(DEFAULT_RELEASE_INFO);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchLatestRelease() {
      try {
        const res = await fetch(GITHUB_RELEASE_API_URL, {
          headers: {
            Accept: 'application/vnd.github+json',
          },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`GitHub API responded with ${res.status}`);
        }

        const data = (await res.json()) as GitHubReleaseResponse;
        const assets = Array.isArray(data.assets) ? data.assets : [];

        const windowsAsset =
          assets.find(
            (a) =>
              typeof a.name === 'string' &&
              /\.(exe|msi)$/i.test(a.name) &&
              Boolean(a.browser_download_url)
          ) ??
          assets.find((a) => Boolean(a.browser_download_url));

        const version = normalizeReleaseVersion(data.tag_name, data.name);
        const releasePageUrl =
          typeof data.html_url === 'string' && data.html_url.startsWith('https://')
            ? data.html_url
            : GITHUB_RELEASE_FALLBACK_URL;

        const downloadUrl =
          windowsAsset?.browser_download_url &&
          windowsAsset.browser_download_url.startsWith('https://')
            ? windowsAsset.browser_download_url
            : releasePageUrl;

        setRelease({
          version,
          tagName: data.tag_name ?? version,
          downloadUrl,
          releasePageUrl,
          fileSizeLabel: formatFileSize(windowsAsset?.size),
          assetName: windowsAsset?.name ?? null,
          isLoading: false,
          fromApi: true,
        });
      } catch {
        if (controller.signal.aborted) return;
        setRelease({
          ...DEFAULT_RELEASE_INFO,
          isLoading: false,
          fromApi: false,
        });
      }
    }

    fetchLatestRelease();

    return () => {
      controller.abort();
    };
  }, []);

  return release;
}
