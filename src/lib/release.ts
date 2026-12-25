import {useEffect, useState} from 'react';
import {
  DEFAULT_RELEASE,
  LATEST_RELEASE_API,
  RELEASES_URL,
  type InstallerAsset,
  type PlatformKey,
  type ReleaseData,
} from '@/src/data/resonance';

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

type Installer = Omit<InstallerAsset, 'filename' | 'url'> & {suffix: string};

/** What to look for among the files of a release, best choice first. */
const INSTALLERS: Record<PlatformKey, Installer[]> = {
  macos: [
    {suffix: '.dmg', label: 'macOS (Apple Silicon)', format: '.dmg', architecture: 'aarch64', primary: true},
    {suffix: '.app.tar.gz', label: 'macOS App Archive', format: '.app.tar.gz', architecture: 'aarch64'},
  ],
  windows: [
    {suffix: '.exe', label: 'Windows Installer', format: '.exe', architecture: 'x64', primary: true},
    {suffix: '.msi', label: 'Windows MSI Package', format: '.msi', architecture: 'x64'},
  ],
  linux: [
    {suffix: '.AppImage', label: 'Universal AppImage', format: '.AppImage', architecture: 'amd64', primary: true},
    {suffix: '.deb', label: 'Debian / Ubuntu', format: '.deb', architecture: 'amd64'},
    {suffix: '.rpm', label: 'Fedora / RHEL', format: '.rpm', architecture: 'x86_64'},
  ],
};

function parseRelease(payload: GitHubRelease): ReleaseData | null {
  const files = payload.assets ?? [];
  if (!payload.tag_name || files.length === 0) return null;

  const find = (platform: PlatformKey): InstallerAsset[] => {
    const found = INSTALLERS[platform].flatMap(({suffix, ...installer}) => {
      const asset = files.find(({name}) => name.endsWith(suffix));
      return asset ? [{...installer, filename: asset.name, url: asset.browser_download_url}] : [];
    });
    return found.length > 0 ? found : DEFAULT_RELEASE.platforms[platform];
  };

  return {
    version: payload.tag_name,
    publishedDate: payload.published_at
      ? new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric', year: 'numeric'}).format(
          new Date(payload.published_at),
        )
      : DEFAULT_RELEASE.publishedDate,
    releaseUrl: payload.html_url ?? RELEASES_URL,
    platforms: {macos: find('macos'), windows: find('windows'), linux: find('linux')},
  };
}

/** The latest release on GitHub, or the known one while (or if) that cannot be read. */
export function useLatestRelease() {
  const [release, setRelease] = useState<ReleaseData>(DEFAULT_RELEASE);

  useEffect(() => {
    const controller = new AbortController();
    fetch(LATEST_RELEASE_API, {
      signal: controller.signal,
      headers: {Accept: 'application/vnd.github+json'},
    })
      .then((response) => (response.ok ? (response.json() as Promise<GitHubRelease>) : null))
      .then((payload) => {
        const parsed = payload && parseRelease(payload);
        if (parsed) setRelease(parsed);
      })
      .catch(() => {
        // offline or rate limited: the default links stay
      });
    return () => controller.abort();
  }, []);

  return release;
}
