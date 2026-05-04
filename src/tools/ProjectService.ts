import logger from '../logging/logger';

interface AddProjectInput {
  name: string;
  notes?: string;
  deadline?: string;
  tags?: string[];
  area?: string;
}

class ProjectService {
  async getProjects({ name }: { name?: string }): Promise<string[]> {
    const command = `tell application "Things3"
            set projectList to projects
            if "${name ?? ''}" is not "" then
                set projectList to projects whose name is "${name ?? ''}"
            end if

            set jsonList to {}
        repeat with pProject in projectList
          set end of jsonList to "\\"" & (name of pProject) & "\\""
            end repeat
            set oldDelims to AppleScript's text item delimiters
            set AppleScript's text item delimiters to ","
            set finalJSON to "[" & (jsonList as string) & "]"
            set AppleScript's text item delimiters to oldDelims
            return finalJSON
        end tell`;

    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();

    try {
      return JSON.parse(text.trim());
    } catch (e: any) {
      logger.error('Failed to parse Things data:', e);
      return [];
    }
  }

  async addProject({ name, notes, deadline, tags, area }: AddProjectInput) {
    let props = `name:"${name}"`;
    if (notes) props += `, notes:"${notes}"`;
    if (deadline) props += `, due date: date "${deadline}"`;
    if (tags && tags.length > 0) {
      props += `, tag names:"${tags.join(',')}"`;
    }

    const command = `tell application "Things3"
            set newProject to make new project with properties {${props}}
            ${area ? `set area of newProject to area "${area}"` : ''}
        end tell`;


    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();
    return text;
  }
}

export default new ProjectService();
