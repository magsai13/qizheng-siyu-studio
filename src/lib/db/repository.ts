import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AppDatabaseSnapshot } from "@/types/domain";
import { createInitialSnapshot } from "@/lib/seed/sampleData";

const STORAGE_KEY = "qzsy_studio_db_v1";

export type StorageBackendMode = "demo-local" | "supabase-cloud";

export interface AppRepository {
  readonly mode: StorageBackendMode;
  loadSnapshot(): Promise<AppDatabaseSnapshot>;
  saveSnapshot(snapshot: AppDatabaseSnapshot): Promise<void>;
  resetToSamples(): Promise<AppDatabaseSnapshot>;
}

class LocalStorageRepository implements AppRepository {
  readonly mode: StorageBackendMode = "demo-local";

  async loadSnapshot(): Promise<AppDatabaseSnapshot> {
    if (typeof window === "undefined") {
      return createInitialSnapshot();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = createInitialSnapshot();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
        return initial;
      }
      const parsed = JSON.parse(raw) as Partial<AppDatabaseSnapshot>;
      const fallback = createInitialSnapshot();
      return {
        version: parsed.version ?? 1,
        exportedAt: parsed.exportedAt ?? new Date().toISOString(),
        teachers: parsed.teachers ?? fallback.teachers,
        categories: parsed.categories ?? fallback.categories,
        knowledgePoints: parsed.knowledgePoints ?? fallback.knowledgePoints,
        notes: parsed.notes ?? fallback.notes,
        charts: parsed.charts ?? fallback.charts,
        practiceSessions: parsed.practiceSessions ?? fallback.practiceSessions,
        caseFeedbacks: parsed.caseFeedbacks ?? fallback.caseFeedbacks,
        driveSyncJobs: parsed.driveSyncJobs ?? [],
      };
    } catch {
      return createInitialSnapshot();
    }
  }

  async saveSnapshot(snapshot: AppDatabaseSnapshot): Promise<void> {
    if (typeof window === "undefined") return;
    const payload: AppDatabaseSnapshot = {
      ...snapshot,
      exportedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }

  async resetToSamples(): Promise<AppDatabaseSnapshot> {
    const initial = createInitialSnapshot();
    await this.saveSnapshot(initial);
    return initial;
  }
}

class SupabaseRepository implements AppRepository {
  readonly mode: StorageBackendMode = "supabase-cloud";
  private client: SupabaseClient;
  private localCache = new LocalStorageRepository();

  constructor(url: string, anonKey: string) {
    this.client = createClient(url, anonKey);
  }

  async loadSnapshot(): Promise<AppDatabaseSnapshot> {
    try {
      const [teachersRes, categoriesRes, kpRes, notesRes, chartsRes, practiceRes, fbRes, jobsRes] =
        await Promise.all([
          this.client.from("teachers").select("*"),
          this.client.from("learning_categories").select("*").order("order_index"),
          this.client.from("knowledge_points").select("*"),
          this.client.from("notes").select("*"),
          this.client.from("charts").select("*"),
          this.client.from("practice_sessions").select("*"),
          this.client.from("case_feedbacks").select("*"),
          this.client.from("drive_sync_jobs").select("*"),
        ]);

      if (teachersRes.error || categoriesRes.error || kpRes.error) {
        return this.localCache.loadSnapshot();
      }

      const fallback = createInitialSnapshot();
      if ((categoriesRes.data?.length ?? 0) === 0) {
        return fallback;
      }

      return {
        version: 1,
        exportedAt: new Date().toISOString(),
        teachers:
          teachersRes.data?.map((r) => ({
            id: r.id,
            name: r.name,
            englishName: r.english_name,
            bio: r.bio ?? "",
            colorAccent: r.color_accent ?? "#C9A45C",
            isDefault: Boolean(r.is_default),
            createdAt: r.created_at,
          })) ?? fallback.teachers,
        categories:
          categoriesRes.data?.map((r) => ({
            id: r.id,
            slug: r.slug,
            orderIndex: r.order_index,
            titleZh: r.title_zh,
            titleEn: r.title_en,
            descriptionZh: r.description_zh ?? "",
            descriptionEn: r.description_en ?? "",
          })) ?? fallback.categories,
        knowledgePoints:
          kpRes.data?.map((r) => ({
            id: r.id,
            categoryId: r.category_id,
            canonicalTag: r.canonical_tag,
            titleZh: r.title_zh,
            titleEn: r.title_en,
            summaryZh: r.summary_zh ?? "",
            summaryEn: r.summary_en ?? "",
            mySynthesis: r.my_synthesis ?? "",
            updatedAt: r.updated_at,
          })) ?? fallback.knowledgePoints,
        notes:
          notesRes.data?.map((r) => ({
            id: r.id,
            teacherId: r.teacher_id,
            categoryId: r.category_id,
            knowledgePointId: r.knowledge_point_id,
            title: r.title,
            sourceFile: r.source_file ?? "",
            videoTimestamps: r.video_timestamps_json ?? [],
            mnemonicKoujue: r.mnemonic_koujue ?? "",
            explanationMd: r.explanation_md ?? "",
            caveatsMd: r.caveats_md ?? "",
            tags: r.tags ?? [],
            isSample: Boolean(r.is_sample),
            createdAt: r.created_at,
            updatedAt: r.updated_at,
          })) ?? [],
        charts:
          chartsRes.data?.map((r) => ({
            id: r.id,
            label: r.label,
            gender: r.gender ?? "unknown",
            birthInfo: r.birth_info_json,
            ephemerisSource: r.ephemeris_source,
            rawImportText: r.raw_import_text ?? "",
            palaces: r.parsed_palaces_json ?? [],
            autoTags: r.auto_tags ?? [],
            notes: r.notes ?? "",
            isSample: Boolean(r.is_sample),
            createdAt: r.created_at,
            updatedAt: r.updated_at,
          })) ?? [],
        practiceSessions:
          practiceRes.data?.map((r) => ({
            id: r.id,
            chartId: r.chart_id,
            linkedKnowledgePointId: r.linked_knowledge_point_id,
            targetYear: r.target_year ?? 2026,
            sopChecklist: r.sop_checklist_json,
            learnerReasoning: r.learner_reasoning ?? "",
            revealedFeedback: Boolean(r.revealed_feedback),
            masteryStatus: r.mastery_status ?? "unpracticed",
            completedAt: r.completed_at,
            updatedAt: r.updated_at,
          })) ?? [],
        caseFeedbacks:
          fbRes.data?.map((r) => ({
            id: r.id,
            chartId: r.chart_id,
            personalityTraits: r.personality_traits ?? "",
            appearanceTraits: r.appearance_traits ?? "",
            education: r.education ?? "",
            careerIndustry: r.career_industry ?? "",
            wealthLevel: r.wealth_level ?? "",
            relationshipsMarriage: r.relationships_marriage ?? "",
            majorEvents: r.major_events_json ?? [],
            validationNotes: r.validation_notes ?? "",
            linkedTags: r.linked_tags ?? [],
            scenarioPacks: r.scenario_packs ?? [],
            isSample: Boolean(r.is_sample),
            updatedAt: r.updated_at,
          })) ?? [],
        driveSyncJobs:
          jobsRes.data?.map((r) => ({
            id: r.id,
            driveFileId: r.drive_file_id,
            fileName: r.file_name,
            mimeType: r.mime_type,
            status: r.status,
            processedAt: r.processed_at,
            errorMessage: r.error_message ?? "",
          })) ?? [],
      };
    } catch {
      return this.localCache.loadSnapshot();
    }
  }

  async saveSnapshot(snapshot: AppDatabaseSnapshot): Promise<void> {
    await this.localCache.saveSnapshot(snapshot);
    try {
      if (snapshot.teachers.length > 0) {
        await this.client.from("teachers").upsert(
          snapshot.teachers.map((t) => ({
            id: t.id,
            name: t.name,
            english_name: t.englishName,
            bio: t.bio,
            color_accent: t.colorAccent,
            is_default: t.isDefault,
            created_at: t.createdAt,
          }))
        );
      }
      if (snapshot.categories.length > 0) {
        await this.client.from("learning_categories").upsert(
          snapshot.categories.map((c) => ({
            id: c.id,
            slug: c.slug,
            order_index: c.orderIndex,
            title_zh: c.titleZh,
            title_en: c.titleEn,
            description_zh: c.descriptionZh,
            description_en: c.descriptionEn,
          }))
        );
      }
      if (snapshot.knowledgePoints.length > 0) {
        await this.client.from("knowledge_points").upsert(
          snapshot.knowledgePoints.map((kp) => ({
            id: kp.id,
            category_id: kp.categoryId,
            canonical_tag: kp.canonicalTag,
            title_zh: kp.titleZh,
            title_en: kp.titleEn,
            summary_zh: kp.summaryZh,
            summary_en: kp.summaryEn,
            my_synthesis: kp.mySynthesis,
            updated_at: kp.updatedAt,
          }))
        );
      }
      if (snapshot.notes.length > 0) {
        await this.client.from("notes").upsert(
          snapshot.notes.map((n) => ({
            id: n.id,
            teacher_id: n.teacherId,
            category_id: n.categoryId,
            knowledge_point_id: n.knowledgePointId,
            title: n.title,
            source_file: n.sourceFile,
            video_timestamps_json: n.videoTimestamps,
            mnemonic_koujue: n.mnemonicKoujue,
            explanation_md: n.explanationMd,
            caveats_md: n.caveatsMd,
            tags: n.tags,
            is_sample: n.isSample,
            created_at: n.createdAt,
            updated_at: n.updatedAt,
          }))
        );
      }
      if (snapshot.charts.length > 0) {
        await this.client.from("charts").upsert(
          snapshot.charts.map((c) => ({
            id: c.id,
            label: c.label,
            gender: c.gender,
            birth_info_json: c.birthInfo,
            ephemeris_source: c.ephemerisSource,
            raw_import_text: c.rawImportText ?? "",
            parsed_palaces_json: c.palaces,
            auto_tags: c.autoTags,
            notes: c.notes,
            is_sample: c.isSample,
            created_at: c.createdAt,
            updated_at: c.updatedAt,
          }))
        );
      }
      if (snapshot.practiceSessions.length > 0) {
        await this.client.from("practice_sessions").upsert(
          snapshot.practiceSessions.map((p) => ({
            id: p.id,
            chart_id: p.chartId,
            linked_knowledge_point_id: p.linkedKnowledgePointId,
            target_year: p.targetYear,
            sop_checklist_json: p.sopChecklist,
            learner_reasoning: p.learnerReasoning,
            revealed_feedback: p.revealedFeedback,
            mastery_status: p.masteryStatus,
            completed_at: p.completedAt,
            updated_at: p.updatedAt,
          }))
        );
      }
      if (snapshot.caseFeedbacks.length > 0) {
        await this.client.from("case_feedbacks").upsert(
          snapshot.caseFeedbacks.map((f) => ({
            id: f.id,
            chart_id: f.chartId,
            personality_traits: f.personalityTraits,
            appearance_traits: f.appearanceTraits,
            education: f.education,
            career_industry: f.careerIndustry,
            wealth_level: f.wealthLevel,
            relationships_marriage: f.relationshipsMarriage,
            major_events_json: f.majorEvents,
            validation_notes: f.validationNotes,
            linked_tags: f.linkedTags,
            scenario_packs: f.scenarioPacks,
            is_sample: f.isSample,
            updated_at: f.updatedAt,
          }))
        );
      }
    } catch {
      // Local cache already persisted cleanly
    }
  }

  async resetToSamples(): Promise<AppDatabaseSnapshot> {
    const initial = createInitialSnapshot();
    await this.saveSnapshot(initial);
    return initial;
  }
}

let cachedRepo: AppRepository | null = null;

export function getAppRepository(): AppRepository {
  if (cachedRepo) return cachedRepo;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && supabaseKey) {
    cachedRepo = new SupabaseRepository(supabaseUrl, supabaseKey);
  } else {
    cachedRepo = new LocalStorageRepository();
  }
  return cachedRepo;
}
