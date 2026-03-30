/**
 * Read and parse JSON input from stdin (shared by stop hooks)
 */
export async function readStdinJson(): Promise<{ transcript_path: string } | null> {
  let input = '';
  const decoder = new TextDecoder();
  const reader = Bun.stdin.stream().getReader();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      input += decoder.decode(value, { stream: true });
    }
  } catch (e) {
    console.error(`❌ Error reading stdin: ${e}`);
    return null;
  }

  if (!input) {
    console.error('❌ No input received');
    return null;
  }

  try {
    return JSON.parse(input);
  } catch (e) {
    console.error(`❌ Error parsing input JSON: ${e}`);
    return null;
  }
}
