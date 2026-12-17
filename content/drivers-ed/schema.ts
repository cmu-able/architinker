import * as z from "zod";

const id = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
const text = z.string().min(1).regex(/\S/);
const version = z.int().positive();
const category = z.enum(["TC", "BC", "FR", "QA"]);

const feedback = z.strictObject({
  rationale: text,
  misconceptions: z.array(id),
});

const stage = z.strictObject({
  id,
  statement: text,
  additional_context: text.optional(),
  assumption_explanations: z.partialRecord(category, text).optional(),
  accepted: z.tuple([category], category),
  defensible: z.array(category),
  feedback: z.record(category, feedback),
  takeaway: text,
  architectural_significance: text.optional(),
  contrasting_example: text.optional(),
  improved_specification: text.optional(),
  related_questions: z.array(id),
});

export const bankSchema = z.strictObject({
  bank_version: id,
  questions: z.array(
    z.strictObject({
      id,
      revision: version,
      evidence_version: version,
      status: z.enum(["draft", "reviewed", "approved", "retired"]),
      change_kind: z.enum(["initial", "editorial", "substantive"]),
      review: z.strictObject({ reviewer: text, date: z.iso.date() }).optional(),
      difficulty: z.enum([
        "recognition",
        "discrimination",
        "interpretation",
        "contextual-reasoning",
      ]),
      domain: id,
      concepts: z.array(id).min(1),
      qa_subtypes: z.array(id),
      stages: z.tuple([stage], stage),
    }),
  ),
});

const example = z.strictObject({ statement: text, category });

export const taxonomySchema = z.strictObject({
  version,
  categories: z.record(category, text),
  qa_subtypes: z.record(id, text),
  misconceptions: z.record(id, text),
  concepts: z.record(
    id,
    z.strictObject({
      definition: text,
      misconceptions: z.array(id).min(1),
      contrast: z.tuple([example, example]),
    }),
  ),
});
