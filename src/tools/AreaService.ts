import logger from '../logging/logger';

class AreaService {
  async getAreas(): Promise<string[]> {
    const command = `tell application "Things3"
            set areaNames to name of areas
            set jsonList to {}
            repeat with aName in areaNames
                set end of jsonList to "\\"" & aName & "\\""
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

  async addArea({ name, tags }: { name: string; tags?: string[] }) {
    const props =
      `name:"${name}"` +
      (tags && tags.length > 0 ? `, tag names:"${tags.join(',')}"` : '');

    const command = `tell application "Things3"
            set newArea to make new area with properties {${props}}
        end tell`;

    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();
    return text;
  }
}

export default new AreaService();
