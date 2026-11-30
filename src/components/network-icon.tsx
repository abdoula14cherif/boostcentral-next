import {
  siAudiomack,
  siDeezer,
  siDiscord,
  siFacebook,
  siInstagram,
  siKick,
  siPinterest,
  siSnapchat,
  siSoundcloud,
  siSpotify,
  siTelegram,
  siThreads,
  siTiktok,
  siWhatsapp,
  siX,
  siYoutube,
  type SimpleIcon,
} from "simple-icons";

type NetworkEntry = { icon: SimpleIcon; label: string };

const NETWORKS: Record<string, NetworkEntry> = {
  audiomack: { icon: siAudiomack, label: "Audiomack" },
  deezer: { icon: siDeezer, label: "Deezer" },
  discord: { icon: siDiscord, label: "Discord" },
  facebook: { icon: siFacebook, label: "Facebook" },
  instagram: { icon: siInstagram, label: "Instagram" },
  kick: { icon: siKick, label: "Kick" },
  pinterest: { icon: siPinterest, label: "Pinterest" },
  snapchat: { icon: siSnapchat, label: "Snapchat" },
  soundcloud: { icon: siSoundcloud, label: "SoundCloud" },
  spotify: { icon: siSpotify, label: "Spotify" },
  telegram: { icon: siTelegram, label: "Telegram" },
  threads: { icon: siThreads, label: "Threads" },
  tiktok: { icon: siTiktok, label: "TikTok" },
  whatsapp: { icon: siWhatsapp, label: "WhatsApp" },
  youtube: { icon: siYoutube, label: "YouTube" },
  twitter: { icon: siX, label: "X" },
  twitterx: { icon: siX, label: "X" },
  x: { icon: siX, label: "X" },
};

function normalize(key: string) {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function glyphColor(hex: string) {
  const channel = (offset: number) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.35 ? "#0e1a33" : "#ffffff";
}

export function networkLabel(key: string) {
  return NETWORKS[normalize(key)]?.label ?? key.charAt(0).toUpperCase() + key.slice(1);
}

export function NetworkIcon({ network, className = "" }: { network: string; className?: string }) {
  const entry = NETWORKS[normalize(network)];

  if (!entry) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-[5px] border border-current text-[10px] font-bold leading-none ${className}`}
      >
        {network.charAt(0).toUpperCase()}
      </span>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={entry.icon.path} />
    </svg>
  );
}

export function NetworkBadge({ network, className = "size-11" }: { network: string; className?: string }) {
  const entry = NETWORKS[normalize(network)];

  if (!entry) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center rounded-xl bg-nuit text-sm font-bold text-white ${className}`}
      >
        {network.charAt(0).toUpperCase() || "?"}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-xl ${className}`}
      style={{ backgroundColor: `#${entry.icon.hex}`, color: glyphColor(entry.icon.hex) }}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-1/2">
        <path d={entry.icon.path} />
      </svg>
    </span>
  );
}
