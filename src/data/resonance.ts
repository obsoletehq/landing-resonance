import type {ShotName} from '@/src/components/AppShot';
import type {IconName} from '@/src/components/Icon';

export const REPO_URL = 'https://github.com/BohdanKrakoviatskyi/Resonance';
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_RELEASE_API =
  'https://api.github.com/repos/BohdanKrakoviatskyi/Resonance/releases/latest';

/** The gradients behind the sidebar tiles of the app. */
export type Tile = 'likes' | 'recent' | 'files' | 'accent';

export type FeatureId = 'sources' | 'lyrics' | 'customization';

export interface FeatureItem {
  icon: IconName;
  tile: Tile;
  name: string;
  detail: string;
}

export interface FeatureGroup {
  id: FeatureId;
  title: string;
  summary: string;
  shot: ShotName;
  shotAlt: string;
  items: FeatureItem[];
}

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'sources',
    title: 'Sources & Playlist Import',
    summary: 'YouTube Music, SoundCloud, and local audio folders in one sidebar.',
    shot: 'playlist',
    shotAlt:
      'Resonance playlist view with a 20-track mix, the sidebar, and the player bar',
    items: [
      {
        icon: 'music',
        tile: 'likes',
        name: 'YouTube Music & SoundCloud',
        detail: 'Sign in for your likes, playlists, and mixes. Tokens stay in the OS keychain.',
      },
      {
        icon: 'folder',
        tile: 'files',
        name: 'Local Audio Folders',
        detail: 'MP3, FLAC, WAV, OGG/Opus, and M4A/AAC with tags and embedded covers.',
      },
      {
        icon: 'refresh',
        tile: 'recent',
        name: 'Import & Update from Source',
        detail:
          'Import from Spotify, Apple Music, Deezer, or Yandex Music, and pull new tracks later.',
      },
    ],
  },
  {
    id: 'lyrics',
    title: 'Synced Lyrics & Karaoke',
    summary: 'Word-by-word highlighting, custom .lrc files, and per-track timing shift.',
    shot: 'lyrics',
    shotAlt:
      'Resonance fullscreen playback with the album cover and word-by-word highlighted lyrics',
    items: [
      {
        icon: 'mic',
        tile: 'likes',
        name: 'Word-by-Word Karaoke',
        detail: 'Synchronized word-level lyric highlighting when timing data is available.',
      },
      {
        icon: 'fileMusic',
        tile: 'recent',
        name: 'Custom & Enhanced LRC',
        detail: 'Load your own .lrc files (Enhanced LRC word tags supported) or swap matches.',
      },
      {
        icon: 'time',
        tile: 'files',
        name: 'Per-Track Timing Offset',
        detail: 'Shift lyric timing forward or backward for individual tracks.',
      },
    ],
  },
  {
    id: 'customization',
    title: 'Look, Feel & Integrations',
    summary: 'Cover-art themes, custom CSS, global shortcuts, Discord, and Last.fm.',
    shot: 'home',
    shotAlt:
      'Resonance home screen with My Wave and mixes built from cover art',
    items: [
      {
        icon: 'sparkles',
        tile: 'accent',
        name: 'Dynamic Themes & Custom CSS',
        detail:
          'Cover-sampled colors, glass and metallic styles, mini player, and CSS editor with snippets.',
      },
      {
        icon: 'keyboard',
        tile: 'likes',
        name: 'Global Shortcuts & Languages',
        detail: 'Global mute shortcut, media keys, and English or Russian UI.',
      },
      {
        icon: 'headphone',
        tile: 'files',
        name: 'Discord & Last.fm',
        detail:
          'Automatic Discord Rich Presence with cover art and official Last.fm scrobbling with an offline queue.',
      },
    ],
  },
];

export interface ArchitecturePillar {
  /** The big word on the cover. */
  label: string;
  scene: 'gear' | 'computer' | 'heart';
  title: string;
  description: string;
}

export const ARCHITECTURE_PILLARS: ArchitecturePillar[] = [
  {
    label: 'RUST',
    scene: 'gear',
    title: 'Native, not Electron',
    description:
      'Built on Tauri 2 with a Rust core, so the installer stays small and memory use stays low. Streaming, caching, and stream resolution run in Rust without bundled yt-dlp or ffmpeg.',
  },
  {
    label: 'LOCAL',
    scene: 'computer',
    title: 'No middleman server',
    description:
      'Everything runs on your machine. There is no Resonance account, no telemetry, and no paid tier.',
  },
  {
    label: 'YOURS',
    scene: 'heart',
    title: 'Your real libraries',
    description:
      'Sign in to YouTube Music and SoundCloud for your own likes, playlists, and mixes. Tokens stay in your OS keychain.',
  },
];

export type PlatformKey = 'macos' | 'windows' | 'linux';

export const PLATFORMS: {key: PlatformKey; label: string; icon: IconName}[] = [
  {key: 'macos', label: 'macOS', icon: 'apple'},
  {key: 'windows', label: 'Windows', icon: 'windows'},
  {key: 'linux', label: 'Linux', icon: 'linux'},
];

export const platformLabel = (key: PlatformKey) =>
  PLATFORMS.find((platform) => platform.key === key)!.label;

export interface InstallerAsset {
  label: string;
  format: string;
  architecture: string;
  filename: string;
  url: string;
  primary?: boolean;
}

export interface ReleaseData {
  version: string;
  publishedDate: string;
  releaseUrl: string;
  platforms: Record<PlatformKey, InstallerAsset[]>;
}

export const DEFAULT_RELEASE: ReleaseData = {
  version: 'v0.17.1',
  publishedDate: 'Nov 21, 2026',
  releaseUrl: `${RELEASES_URL}/tag/v0.17.1`,
  platforms: {
    macos: [
      {
        label: 'macOS (Apple Silicon)',
        format: '.dmg',
        architecture: 'aarch64',
        filename: 'Resonance_0.17.1_aarch64.dmg',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_0.17.1_aarch64.dmg`,
        primary: true,
      },
      {
        label: 'macOS App Archive',
        format: '.app.tar.gz',
        architecture: 'aarch64',
        filename: 'Resonance_aarch64.app.tar.gz',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_aarch64.app.tar.gz`,
      },
    ],
    windows: [
      {
        label: 'Windows Installer',
        format: '.exe',
        architecture: 'x64',
        filename: 'Resonance_0.17.1_x64-setup.exe',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_0.17.1_x64-setup.exe`,
        primary: true,
      },
      {
        label: 'Windows MSI Package',
        format: '.msi',
        architecture: 'x64',
        filename: 'Resonance_0.17.1_x64_en-US.msi',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_0.17.1_x64_en-US.msi`,
      },
    ],
    linux: [
      {
        label: 'Universal AppImage',
        format: '.AppImage',
        architecture: 'amd64',
        filename: 'Resonance_0.17.1_amd64.AppImage',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_0.17.1_amd64.AppImage`,
        primary: true,
      },
      {
        label: 'Debian / Ubuntu',
        format: '.deb',
        architecture: 'amd64',
        filename: 'Resonance_0.17.1_amd64.deb',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance_0.17.1_amd64.deb`,
      },
      {
        label: 'Fedora / RHEL',
        format: '.rpm',
        architecture: 'x86_64',
        filename: 'Resonance-0.17.1-1.x86_64.rpm',
        url: `${RELEASES_URL}/download/v0.17.1/Resonance-0.17.1-1.x86_64.rpm`,
      },
    ],
  },
};

export function detectClientPlatform(): PlatformKey {
  if (typeof navigator === 'undefined') return 'macos';
  const nav = navigator as Navigator & {userAgentData?: {platform?: string}};
  const hint = `${nav.userAgentData?.platform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent}`.toLowerCase();
  if (hint.includes('win')) return 'windows';
  if (hint.includes('linux') && !hint.includes('android')) return 'linux';
  return 'macos';
}

export interface Chapter {
  /** The id of the section on the page. */
  id: string;
  title: string;
  icon: IconName;
  tile: Tile;
}

/** The page as the bottom player shows it: one chapter per section. */
export const CHAPTERS: Chapter[] = [
  {id: 'top', title: 'This is Resonance', icon: 'home', tile: 'accent'},
  {id: 'sources', title: 'Sources & Playlist Import', icon: 'library', tile: 'likes'},
  {id: 'lyrics', title: 'Synced Lyrics & Karaoke', icon: 'mic', tile: 'files'},
  {id: 'customization', title: 'Look, Feel & Integrations', icon: 'sparkles', tile: 'accent'},
  {id: 'architecture', title: 'Why Resonance', icon: 'heart', tile: 'likes'},
  {id: 'download', title: 'Download', icon: 'download', tile: 'files'},
];
