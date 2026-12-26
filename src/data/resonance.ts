import type {ShotName} from '@/src/components/AppShot';
import type {IconName} from '@/src/components/Icon';

export const REPO_URL = 'https://github.com/obsoletehq/resonance';
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_RELEASE_API =
  'https://api.github.com/repos/obsoletehq/resonance/releases/latest';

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
    title: 'Sources & Playback',
    summary: 'YouTube Music, SoundCloud, and local audio folders in one sidebar.',
    shot: 'playlist',
    shotAlt:
      'Resonance playlist view with a 20-track mix, the sidebar, and the player bar',
    items: [
      {
        icon: 'music',
        tile: 'likes',
        name: 'YouTube Music & SoundCloud',
        detail: 'Search, browse your library, and sign in through the built-in sign-in window.',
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
        name: 'Offline Cache',
        detail: 'Tracks you play are cached for offline listening, with a configurable size limit.',
      },
    ],
  },
  {
    id: 'lyrics',
    title: 'Lyrics & Transcription',
    summary: 'Synced lyrics from lyric providers, plus on-device Whisper transcription.',
    shot: 'lyrics',
    shotAlt:
      'Resonance fullscreen playback with the album cover and highlighted lyrics',
    items: [
      {
        icon: 'mic',
        tile: 'likes',
        name: 'Synced Lyrics',
        detail: 'Synced lyrics shown alongside the music in the player.',
      },
      {
        icon: 'fileMusic',
        tile: 'recent',
        name: 'On-Device Transcription',
        detail: 'Transcribe any track locally with Whisper, with models downloaded on demand.',
      },
      {
        icon: 'expand',
        tile: 'files',
        name: 'Fullscreen Player',
        detail: 'Fullscreen playback with animated cover art.',
      },
    ],
  },
  {
    id: 'customization',
    title: 'Sound & Integrations',
    summary: 'A 10-band equalizer, playback effects, global shortcuts, Discord, and multiple languages.',
    shot: 'home',
    shotAlt:
      'Resonance home screen with My Wave and mixes built from cover art',
    items: [
      {
        icon: 'sparkles',
        tile: 'accent',
        name: 'Equalizer & Effects',
        detail: '10-band equalizer, playback speed, pitch, and reverb.',
      },
      {
        icon: 'keyboard',
        tile: 'likes',
        name: 'Global Shortcuts & Languages',
        detail: 'Global shortcuts, media keys, and multiple UI languages.',
      },
      {
        icon: 'headphone',
        tile: 'files',
        name: 'Discord Presence',
        detail: 'Automatic Discord Rich Presence showing the track you are playing.',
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
      'Written in Rust on GPUI, the UI framework behind Zed, with no web view or Electron runtime. Streaming, caching, and stream resolution run in Rust without bundled yt-dlp or ffmpeg.',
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
  version: 'v1.0.0',
  publishedDate: 'Dec 25, 2026',
  releaseUrl: `${RELEASES_URL}/tag/resonance-v1.0.0`,
  platforms: {
    macos: [
      {
        label: 'macOS (Apple Silicon)',
        format: '.dmg',
        architecture: 'arm64',
        filename: 'Resonance_1.0.0_macos-arm64.dmg',
        url: `${RELEASES_URL}/download/resonance-v1.0.0/Resonance_1.0.0_macos-arm64.dmg`,
        primary: true,
      },
    ],
    windows: [
      {
        label: 'Windows Installer',
        format: '.exe',
        architecture: 'x64',
        filename: 'Resonance_1.0.0_x64.exe',
        url: `${RELEASES_URL}/download/resonance-v1.0.0/Resonance_1.0.0_x64.exe`,
        primary: true,
      },
    ],
    linux: [
      {
        label: 'Linux AppImage',
        format: '.AppImage',
        architecture: 'x64',
        filename: 'Resonance_1.0.0_linux_x64.AppImage',
        url: `${RELEASES_URL}/download/resonance-v1.0.0/Resonance_1.0.0_linux_x64.AppImage`,
        primary: true,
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
