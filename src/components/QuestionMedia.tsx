// Presentational — renders resolved (signed) image URLs and an audio player.
// Works in both server and client components; URLs are resolved by the caller.
export default function QuestionMedia({
  images,
  audio,
  className = "",
}: {
  images: string[];
  audio: string | null;
  className?: string;
}) {
  if (!images.length && !audio) return null;
  return (
    <div className={`space-y-3 ${className}`}>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url, i) => (
            <a key={i} href={url} target="_blank" rel="noreferrer" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="Question attachment"
                className="max-h-56 rounded-xl border border-line object-contain bg-surface"
              />
            </a>
          ))}
        </div>
      )}
      {audio && (
        <audio controls src={audio} className="w-full max-w-sm">
          Your browser can&apos;t play this audio.
        </audio>
      )}
    </div>
  );
}
