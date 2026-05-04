import logger from '../logging/logger';

class TagService {
  async getTags(): Promise<string[]> {
    const command = `tell application "Things3"
        set tagNames to name of tags
        set jsonList to {}
        repeat with tName in tagNames
            set end of jsonList to "\\\"" & tName & "\\\""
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
      logger.error('Failed to parse Things tag data:', e);
      return [];
    }
  }

  async addTags({ names }: { names: string[] }) {
    const command = `tell application "Things3"
        repeat with tName in {${names}}
            make new tag with properties {name:tName}
        end repeat
    end tell`;

    const proc = Bun.spawn(['osascript', '-e', command]);
    const text = await new Response(proc.stdout).text();
    return text;
  }
}

export default new TagService();
