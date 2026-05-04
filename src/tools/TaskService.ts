import logger from '../logging/logger';
import type { Task } from '../model/task';

type ListType = 'Inbox' | 'Today' | 'Upcoming' | 'Anytime' | 'Someday' | 'Logbook' | 'Trash';

interface GetTasksOptions {
  area?: string;
  project?: string;
  list?: ListType;
}

class TaskService {
  async getTasks({ area, project, list }: GetTasksOptions): Promise<Task[]> {
    let extraParam = '';
    if (area) {
      extraParam += ` of area "${area}"`;
    } else if (project) {
      extraParam += ` of project "${project}"`;
    } else if (list) {
      extraParam += ` of list "${list}"`;
    }
    const command = `tell application "Things3"
    set taskList to {}
    repeat with t in to dos ${extraParam}
        set tID to id of t
        set tName to name of t
        set tNotes to notes of t
        set tStatus to status of t as string
        set tCreated to creation date of t as string
        set tModified to modification date of t as string

        set tDeadline to ""
        if due date of t is not missing value then set tDeadline to due date of t as string

        set tActivation to ""
        if activation date of t is not missing value then set tActivation to activation date of t as string

        set tCompleted to ""
        if completion date of t is not missing value then set tCompleted to completion date of t as string

        set tCancelled to ""
        if cancellation date of t is not missing value then set tCancelled to cancellation date of t as string

        set tTags to tag names of t

        set end of taskList to "{\\\"id\\\":\\\"" & tID & "\\\",\\\"title\\\":\\\"" & tName & "\\\",\\\"notes\\\":\\\"" & tNotes & "\\\",\\\"status\\\":\\\"" & tStatus & "\\\",\\\"created\\\":\\\"" & tCreated & "\\\",\\\"modified\\\":\\\"" & tModified & "\\\",\\\"deadline\\\":\\\"" & tDeadline & "\\\",\\\"activation\\\":\\\"" & tActivation & "\\\",\\\"completedAt\\\":\\\"" & tCompleted & "\\\",\\\"cancelledAt\\\":\\\"" & tCancelled & "\\\",\\\"tags\\\":\\\"" & tTags & "\\\"}"
    end repeat

    set oldDelims to AppleScript's text item delimiters
    set AppleScript's text item delimiters to ","
    set finalJSON to "[" & (taskList as string) & "]"
    set AppleScript's text item delimiters to oldDelims

    return finalJSON
end tell
`;

    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();

    try {
      return JSON.parse(text.trim());
    } catch (e: any) {
      logger.error('Failed to parse Things data:', e);
      return [];
    }
  }

  async addTask({
    title,
    notes,
    reminder,
    deadline,
    tags,
    area,
    project,
    list,
  }: {
    title: string;
    notes?: string;
    reminder?: string;
    deadline?: string;
    tags?: string[];
    area?: string;
    project?: string;
    list?: ListType;
  }) {
    let dest = ' of list "Inbox"';
    if (project) {
      dest = ` of project "${project}"`;
    } else if (list) {
      dest = ` of list "${list}"`;
    } else if (area) {
      dest = ` of area "${area}"`;
    }

    let props = `name:"${title}"`;
    if (notes) props += `, notes:"${notes}"`;
    if (deadline) props += `, due date: date "${deadline}"`;
    if (tags && tags.length > 0) {
      props += `, tag names:"${tags.join(',')}"`;
    }

    let command = `tell application "Things3"
    set newTodo to make new to do with properties {${props}} at beginning${dest}`;

    if (reminder) {
      command += `\n   schedule newTodo for date "${reminder}"`;
    }

    command += `\nend tell`;

    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();
    return text;
  }
}

export default new TaskService();
