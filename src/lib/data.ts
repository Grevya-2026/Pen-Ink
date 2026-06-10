import "server-only";
import { supabaseAdmin } from "./supabase";

// ---- Types (camelCase, used throughout the UI) ----------------------------

export type Question = {
  id: string;
  position: number;
  prompt: string;
  maxMarks: number;
  imagePaths: string[];
  audioPath: string | null;
};

export type TestSummary = {
  id: string;
  slug: string;
  title: string;
  subject: string;
  grade: string;
  published: boolean;
  createdAt: string;
  questionCount: number;
  submissionCount: number;
  ungradedCount: number;
};

export type TestDetail = {
  id: string;
  slug: string;
  title: string;
  subject: string;
  grade: string;
  description: string | null;
  published: boolean;
  questions: Question[];
  submissions: {
    id: string;
    studentName: string;
    status: string;
    totalAwarded: number | null;
    submittedAt: string;
  }[];
};

export type AnswerForGrading = {
  id: string;
  prompt: string;
  maxMarks: number;
  textAnswer: string | null;
  imagePaths: string[];
  awardedMarks: number | null;
  comment: string | null;
};

// ---- Helpers ---------------------------------------------------------------

function sortByPosition<T extends { position: number }>(arr: T[]): T[] {
  return [...arr].sort((a, b) => a.position - b.position);
}

function mapQuestion(q: any): Question {
  return {
    id: q.id,
    position: q.position,
    prompt: q.prompt,
    maxMarks: q.max_marks,
    imagePaths: Array.isArray(q.image_paths) ? q.image_paths : [],
    audioPath: q.audio_path ?? null,
  };
}

const QUESTION_COLS = "id,position,prompt,max_marks,image_paths,audio_path";

// ---- Queries ---------------------------------------------------------------

export async function listTests(): Promise<TestSummary[]> {
  const { data, error } = await supabaseAdmin()
    .from("tests")
    .select("id,slug,title,subject,grade,published,created_at,questions(id),submissions(status)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  return (data ?? []).map((t: any) => {
    const submissions = t.submissions ?? [];
    return {
      id: t.id,
      slug: t.slug,
      title: t.title,
      subject: t.subject,
      grade: t.grade,
      published: t.published,
      createdAt: t.created_at,
      questionCount: (t.questions ?? []).length,
      submissionCount: submissions.length,
      ungradedCount: submissions.filter((s: any) => s.status !== "graded").length,
    };
  });
}

export async function getTestById(id: string): Promise<TestDetail | null> {
  const { data, error } = await supabaseAdmin()
    .from("tests")
    .select(
      `id,slug,title,subject,grade,description,published,questions(${QUESTION_COLS}),submissions(id,student_name,status,total_awarded,submitted_at)`
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const questions = sortByPosition((data.questions ?? []).map(mapQuestion));

  const submissions = (data.submissions ?? [])
    .map((s: any) => ({
      id: s.id,
      studentName: s.student_name,
      status: s.status,
      totalAwarded: s.total_awarded,
      submittedAt: s.submitted_at,
    }))
    .sort((a: any, b: any) => (a.submittedAt < b.submittedAt ? 1 : -1));

  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    subject: data.subject,
    grade: data.grade,
    description: data.description,
    published: data.published,
    questions,
    submissions,
  };
}

export async function getTestBySlug(slug: string) {
  const { data, error } = await supabaseAdmin()
    .from("tests")
    .select(`id,slug,title,subject,grade,description,published,questions(${QUESTION_COLS})`)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id as string,
    slug: data.slug as string,
    title: data.title as string,
    subject: data.subject as string,
    grade: data.grade as string,
    description: data.description as string | null,
    published: data.published as boolean,
    questions: sortByPosition((data.questions ?? []).map(mapQuestion)),
  };
}

export async function createTest(input: {
  slug: string;
  title: string;
  subject: string;
  grade: string;
  description: string | null;
  questions: {
    prompt: string;
    maxMarks: number;
    imagePaths?: string[];
    audioPath?: string | null;
  }[];
}): Promise<string> {
  const sb = supabaseAdmin();
  const { data: test, error } = await sb
    .from("tests")
    .insert({
      slug: input.slug,
      title: input.title,
      subject: input.subject,
      grade: input.grade,
      description: input.description,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const rows = input.questions.map((q, i) => ({
    test_id: test.id,
    position: i,
    prompt: q.prompt,
    max_marks: q.maxMarks,
    image_paths: q.imagePaths && q.imagePaths.length ? q.imagePaths : null,
    audio_path: q.audioPath || null,
  }));
  const { error: qErr } = await sb.from("questions").insert(rows);
  if (qErr) throw new Error(qErr.message);

  return test.id;
}

export async function deleteTest(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from("tests").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteTests(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const { error } = await supabaseAdmin().from("tests").delete().in("id", ids);
  if (error) throw new Error(error.message);
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  const { error } = await supabaseAdmin()
    .from("tests")
    .update({ published })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function createSubmission(input: {
  testId: string;
  studentName: string;
  studentEmail: string | null;
}): Promise<string> {
  const { data, error } = await supabaseAdmin()
    .from("submissions")
    .insert({
      test_id: input.testId,
      student_name: input.studentName,
      student_email: input.studentEmail,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id;
}

export async function insertAnswers(
  rows: {
    submissionId: string;
    questionId: string;
    textAnswer: string | null;
    imagePaths: string[] | null;
  }[]
): Promise<void> {
  const { error } = await supabaseAdmin().from("answers").insert(
    rows.map((r) => ({
      submission_id: r.submissionId,
      question_id: r.questionId,
      text_answer: r.textAnswer,
      image_paths: r.imagePaths,
    }))
  );
  if (error) throw new Error(error.message);
}

export async function getSubmissionForGrading(subId: string) {
  const { data, error } = await supabaseAdmin()
    .from("submissions")
    .select(
      "id,test_id,student_name,student_email,status,total_awarded,feedback,submitted_at," +
        "tests(id,title),answers(id,text_answer,image_paths,awarded_marks,comment,questions(id,position,prompt,max_marks))"
    )
    .eq("id", subId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as any;

  const answers: AnswerForGrading[] = (row.answers ?? [])
    .map((a: any) => ({
      id: a.id,
      prompt: a.questions?.prompt ?? "",
      maxMarks: a.questions?.max_marks ?? 0,
      position: a.questions?.position ?? 0,
      textAnswer: a.text_answer,
      imagePaths: Array.isArray(a.image_paths) ? a.image_paths : [],
      awardedMarks: a.awarded_marks,
      comment: a.comment,
    }))
    .sort((a: any, b: any) => a.position - b.position)
    .map(({ position: _p, ...rest }: any) => rest);

  return {
    id: row.id as string,
    testId: row.test_id as string,
    testTitle: row.tests?.title ?? "Test",
    studentName: row.student_name as string,
    studentEmail: row.student_email as string | null,
    status: row.status as string,
    totalAwarded: row.total_awarded as number | null,
    feedback: row.feedback as string | null,
    submittedAt: row.submitted_at as string,
    answers,
  };
}

export async function getAnswerForAi(answerId: string) {
  const { data, error } = await supabaseAdmin()
    .from("answers")
    .select("id,text_answer,questions(prompt,max_marks)")
    .eq("id", answerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as any;
  return {
    textAnswer: row.text_answer as string | null,
    prompt: row.questions?.prompt as string,
    maxMarks: row.questions?.max_marks as number,
  };
}

export async function saveGrade(input: {
  submissionId: string;
  perAnswer: { id: string; marks: number | null; comment: string | null }[];
  total: number;
  feedback: string | null;
}): Promise<void> {
  const sb = supabaseAdmin();
  for (const a of input.perAnswer) {
    const { error } = await sb
      .from("answers")
      .update({ awarded_marks: a.marks, comment: a.comment })
      .eq("id", a.id);
    if (error) throw new Error(error.message);
  }
  const { error } = await sb
    .from("submissions")
    .update({
      status: "graded",
      total_awarded: input.total,
      feedback: input.feedback,
      graded_at: new Date().toISOString(),
    })
    .eq("id", input.submissionId);
  if (error) throw new Error(error.message);
}
