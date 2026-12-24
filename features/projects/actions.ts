"use server";

import { createServer } from "@/lib/supabase/server";
import { requireAdmin } from "@/features/auth/requireAdmin";
import { Project, ProjectInputData } from "@/features/projects/types";
import { mapProjectRowToProject, mapUpdateProjectInputToRow } from "@/features/projects/mappers";
import { checkProjectInput } from "@/features/projects/projectInput";

type ProjectFilter = { visibleOnly: boolean };

async function selectProjects(filter?: ProjectFilter): Promise<Project[]> {
  const supabase = await createServer();

  let query = supabase.from("projects").select("*");

  if (filter?.visibleOnly) {
    query = query.eq("is_visible", true);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error);
    return [];
  }

  return data.map(mapProjectRowToProject);
}

export async function getAllProjects(): Promise<Project[]> {
  return selectProjects();
}

export async function getVisibleProjects(): Promise<Project[]> {
  return selectProjects({ visibleOnly: true });
}

export async function updateProjectVisibility(id: number, isVisible: boolean) {
  await requireAdmin();
  const supabase = await createServer();
  const { error } = await supabase
    .from("projects")
    .update({ is_visible: isVisible, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) {
    console.error("Error updating project is_visible:", error);
    throw new Error(`failed to update is_visible ${error.message}`);
  }
}
export async function updateProject(id: number, input: ProjectInputData): Promise<Project> {
  await requireAdmin();
  const checkedInput = checkProjectInput(input);
  const supabase = await createServer();

  const { data, error } = await supabase
    .from("projects")
    .update(mapUpdateProjectInputToRow(checkedInput))
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Update error:", error);
    throw new Error(`Failed to update project: ${error.message}`);
  }
  return mapProjectRowToProject(data);
}
export async function createProject(input: ProjectInputData): Promise<Project> {
  await requireAdmin();
  const checkedInput = checkProjectInput(input);
  const supabase = await createServer();
  const { data, error } = await supabase
    .from("projects")
    .insert(mapUpdateProjectInputToRow(checkedInput))
    .select()
    .single();

  if (error) {
    console.error("Create error:", error);
    throw new Error(`Failed to create project: ${error.message}`);
  }

  return mapProjectRowToProject(data);
}
export async function deleteProject(id: number) {
  await requireAdmin();
  const supabase = await createServer();
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) {
    console.error("Delete error:", error);
    throw new Error(`Failed to delete project: ${error.message}`);
  }
}
