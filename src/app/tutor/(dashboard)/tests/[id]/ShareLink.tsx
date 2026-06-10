"use client";

import { useEffect, useState } from "react";

export default function ShareLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  // Render the relative path on the server and first client paint (so markup
  // matches), then upgrade to the absolute URL after mount.
  const [url, setUrl] = useState(`/t/${slug}`);

  useEffect(() => {
    setUrl(`${window.location.origin}/t/${slug}`);
  }, [slug]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        readOnly
        value={url}
        aria-label="Share link"
        className="input font-mono text-xs"
        onFocus={(e) => e.currentTarget.select()}
      />
      <button type="button" onClick={copy} className="btn-secondary whitespace-nowrap">
        {copied ? "Copied!" : "Copy link"}
      </button>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="btn-secondary whitespace-nowrap"
      >
        Open
      </a>
    </div>
  );
}
