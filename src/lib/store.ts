import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CapturedLead, ReceptionistBuild } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const BUILDS_FILE = path.join(DATA_DIR, "builds.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

export async function saveBuild(build: ReceptionistBuild): Promise<ReceptionistBuild> {
  const builds = await listBuilds();
  const next = [build, ...builds.filter((item) => item.id !== build.id)];
  await writeJson(BUILDS_FILE, next);
  return build;
}

export async function listBuilds(): Promise<ReceptionistBuild[]> {
  return readJson<ReceptionistBuild[]>(BUILDS_FILE, []);
}

export async function getBuild(id: string): Promise<ReceptionistBuild | null> {
  const builds = await listBuilds();
  return builds.find((item) => item.id === id) ?? null;
}

export async function getLatestBuild(): Promise<ReceptionistBuild | null> {
  const builds = await listBuilds();
  return builds[0] ?? null;
}

export async function saveLead(lead: CapturedLead): Promise<CapturedLead> {
  const leads = await listLeads();
  const next = [lead, ...leads.filter((item) => item.id !== lead.id)];
  await writeJson(LEADS_FILE, next);
  return lead;
}

export async function listLeads(): Promise<CapturedLead[]> {
  return readJson<CapturedLead[]>(LEADS_FILE, []);
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2), "utf8");
}
