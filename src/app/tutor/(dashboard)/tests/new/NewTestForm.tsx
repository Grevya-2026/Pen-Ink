"use client";

import { useRef, useState } from "react";
import { uploadMedia } from "./upload-action";

type Media = { path: string; url: string }; // url = local preview object URL
type Q = {
  prompt: string;
  maxMarks: number;
  images: Media[];
  audio: Media | null;
};

const SUBJECTS = ["Math", "Physics", "Chemistry", "Biology", "English", "Computer Science", "Other"];
const GRADES = [
  ...Array.from({ length: 12 }, (_, i) => `${i + 1}`),
  "College",
  "University",
  "Other",
];

export default function NewTestForm({
  action,
}: {
  action: (formData: FormData) => void;
}) {
  const [subject, setSubject] = useState("Math");
  const [grade, setGrade] = useState("10");
  const [questions, setQuestions] = useState<Q[]>([
    { prompt: "", maxMarks: 10, images: [], audio: null },
  ]);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");

  // Recording state
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const total = questions.reduce((s, q) => s + (Number(q.maxMarks) || 0), 0);

  const update = (i: number, patch: Partial<Q>) =>
    setQuestions((qs) => qs.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  const add = () =>
    setQuestions((qs) => [...qs, { prompt: "", maxMarks: 10, images: [], audio: null }]);
  const remove = (i: number) =>
    setQuestions((qs) => qs.filter((_, idx) => idx !== i));

  async function upload(file: File, kind: "image" | "audio"): Promise<string | null> {
    const fd = new FormData();
    fd.set("file", file);
    fd.set("kind", kind);
    const res = await uploadMedia(fd);
    if (res.ok) return res.path;
    setError(res.error);
    return null;
  }

  async function onPickImages(i: number, files: FileList | null) {
    if (!files?.length) return;
    setError("");
    setBusy((b) => ({ ...b, [`img${i}`]: true }));
    for (const file of Array.from(files)) {
      const path = await upload(file, "image");
      if (path) {
        const url = URL.createObjectURL(file);
        setQuestions((qs) =>
          qs.map((q, idx) =>
            idx === i ? { ...q, images: [...q.images, { path, url }] } : q
          )
        );
      }
    }
    setBusy((b) => ({ ...b, [`img${i}`]: false }));
  }

  function removeImage(i: number, path: string) {
    setQuestions((qs) =>
      qs.map((q, idx) =>
        idx === i ? { ...q, images: q.images.filter((m) => m.path !== path) } : q
      )
    );
  }

  async function onPickAudio(i: number, file: File | null) {
    if (!file) return;
    setError("");
    setBusy((b) => ({ ...b, [`aud${i}`]: true }));
    const path = await upload(file, "audio");
    if (path) update(i, { audio: { path, url: URL.createObjectURL(file) } });
    setBusy((b) => ({ ...b, [`aud${i}`]: false }));
  }

  async function startRecording(i: number) {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const baseType = (mr.mimeType || "audio/webm").split(";")[0];
        const blob = new Blob(chunksRef.current, { type: baseType });
        const ext = baseType.includes("mp4") ? "m4a" : baseType.split("/")[1] || "webm";
        const file = new File([blob], `voice-note.${ext}`, { type: baseType });
        setBusy((b) => ({ ...b, [`aud${i}`]: true }));
        const path = await upload(file, "audio");
        if (path) update(i, { audio: { path, url: URL.createObjectURL(blob) } });
        setBusy((b) => ({ ...b, [`aud${i}`]: false }));
        setRecordingIdx(null);
      };
      recorderRef.current = mr;
      mr.start();
      setRecordingIdx(i);
    } catch {
      setError("Couldn't access the microphone. Check browser permissions.");
    }
  }

  function stopRecording() {
    recorderRef.current?.stop();
    recorderRef.current = null;
  }

  // Serialize only the data the server needs (paths, not preview URLs).
  const serialized = JSON.stringify(
    questions.map((q) => ({
      prompt: q.prompt,
      maxMarks: q.maxMarks,
      imagePaths: q.images.map((m) => m.path),
      audioPath: q.audio?.path ?? null,
    }))
  );

  return (
    <form action={action} className="space-y-6">
      {/* Details */}
      <div className="panel p-6 space-y-5">
        <div>
          <label className="label" htmlFor="title">
            Test title
          </label>
          <input
            id="title"
            name="title"
            className="input"
            placeholder="e.g. Grade 10 Physics — Kinematics Quiz"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="subject">
              Subject
            </label>
            <select
              id="subject"
              name="subject"
              className="input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            >
              {SUBJECTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {subject === "Other" && (
              <input
                name="subjectOther"
                className="input mt-2"
                placeholder="Type the subject"
                required
              />
            )}
          </div>
          <div>
            <label className="label" htmlFor="grade">
              Class / Grade
            </label>
            <select
              id="grade"
              name="grade"
              className="input"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              required
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g === "College" || g === "University" || g === "Other"
                    ? g
                    : `Grade ${g}`}
                </option>
              ))}
            </select>
            {grade === "Other" && (
              <input
                name="gradeOther"
                className="input mt-2"
                placeholder="Type the class"
                required
              />
            )}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">
            Instructions for students{" "}
            <span className="normal-case font-normal text-ink-faint">— optional</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={2}
            className="input"
            placeholder="e.g. Show all your working. You may upload photos of handwritten answers."
          />
        </div>
      </div>

      {/* Questions */}
      <div className="panel p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="display text-xl text-ink">
            Questions
            <span className="ml-2 text-sm font-sans text-ink-faint align-middle">
              {total} marks total
            </span>
          </h2>
          <button type="button" onClick={add} className="btn-secondary">
            + Add question
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="space-y-4">
          {questions.map((q, i) => (
            <div key={i} className="rounded-xl border border-line bg-paper/40 p-4">
              <div className="flex gap-3 items-start">
                <span className="display mt-2 text-lg text-ink-faint w-6 text-center">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <textarea
                    className="input"
                    rows={2}
                    placeholder="Type the question…"
                    value={q.prompt}
                    onChange={(e) => update(i, { prompt: e.target.value })}
                    required
                  />
                </div>
                <div className="w-20">
                  <input
                    type="number"
                    min={0}
                    className="input text-center"
                    value={q.maxMarks}
                    onChange={(e) => update(i, { maxMarks: Number(e.target.value) })}
                    aria-label="Max marks"
                  />
                  <p className="text-[11px] text-ink-faint mt-1 text-center uppercase tracking-wider">
                    marks
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  disabled={questions.length === 1}
                  className="mt-2 text-ink-faint hover:text-red-600 disabled:opacity-20 transition"
                  aria-label="Remove question"
                >
                  ✕
                </button>
              </div>

              {/* Image thumbnails */}
              {q.images.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 ml-9">
                  {q.images.map((m) => (
                    <div key={m.path} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.url}
                        alt="Question attachment"
                        className="h-20 w-20 object-cover rounded-lg border border-line"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i, m.path)}
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-ink text-paper text-xs flex items-center justify-center shadow"
                        aria-label="Remove image"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Voice note player */}
              {q.audio && (
                <div className="flex items-center gap-3 mt-3 ml-9">
                  <audio controls src={q.audio.url} className="h-9" />
                  <button
                    type="button"
                    onClick={() => update(i, { audio: null })}
                    className="text-xs text-ink-faint hover:text-red-600"
                  >
                    Remove voice note
                  </button>
                </div>
              )}

              {/* Media toolbar */}
              <div className="flex flex-wrap items-center gap-2 mt-3 ml-9">
                <label className="btn-ghost cursor-pointer text-xs">
                  {busy[`img${i}`] ? "Uploading…" : "🖼 Add image"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => onPickImages(i, e.target.files)}
                  />
                </label>

                {recordingIdx === i ? (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="btn-ghost text-xs text-red-600"
                  >
                    ⏹ Stop recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startRecording(i)}
                    disabled={recordingIdx !== null || busy[`aud${i}`]}
                    className="btn-ghost text-xs"
                  >
                    {busy[`aud${i}`] ? "Saving…" : "🎙 Record voice"}
                  </button>
                )}

                <label className="btn-ghost cursor-pointer text-xs">
                  ⬆ Upload audio
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => onPickAudio(i, e.target.files?.[0] ?? null)}
                  />
                </label>

                {recordingIdx === i && (
                  <span className="text-xs text-red-600 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    recording…
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <input type="hidden" name="questions" value={serialized} />

      <div className="flex justify-end gap-3">
        <a href="/tutor" className="btn-ghost">
          Cancel
        </a>
        <button type="submit" className="btn-primary" disabled={recordingIdx !== null}>
          Save &amp; get link
        </button>
      </div>
    </form>
  );
}
