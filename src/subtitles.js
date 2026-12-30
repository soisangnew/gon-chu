/* Editing and analysis for parsed subtitle cues. Times are integer milliseconds. */
(function (root, build) {
  if (typeof module !== "undefined" && module.exports) module.exports = build(require("./formats.js"));
  else root.GonChuSubtitles = build(root.GonChuFormats);
})(globalThis, function (fmt) {
  "use strict";

  function shift(text, ms) {
    const cues = fmt.readSubs(text);
    const invalid = cues.findIndex(c => c.start + ms < 0);
    if (invalid !== -1)
      throw new Error("Câu " + (invalid + 1) + " sẽ bắt đầu trước giây 0. Hãy giảm số mili giây dịch sớm.");
    return fmt.writeSubs(cues, false, ms);
  }

  function scale(text, percent) {
    const at = ms => Math.round(ms * 100 / percent);
    return fmt.writeSubs(fmt.readSubs(text).map(c => {
      const start = at(c.start);
      return {start, end: Math.max(start + 1, at(c.end)), text: c.text};
    }));
  }

  function trimOverlaps(text, limit) {
    const cues = fmt.readSubs(text);
    // Compare on the timeline, but retain input order in the output.
    const ordered = [...cues].sort((a, b) => a.start - b.start);
    for (let i = 0; i + 1 < ordered.length; i++) {
      const a = ordered[i], b = ordered[i + 1];
      const overlap = a.end - b.start;
      // Preserve simultaneous dialogue, contained intervals and larger overlaps.
      if (ordered[i - 1]?.start !== a.start && a.start !== b.start &&
          a.end < b.end && overlap > 0 && overlap <= limit)
        a.end = b.start;
    }
    return fmt.writeSubs(cues);
  }

  function gaps(text, minimum) {
    const cues = fmt.readSubs(text).sort((a, b) => a.start - b.start);
    const lines = [];
    let end = cues[0].end;
    for (let i = 1; i < cues.length; i++) {
      const cue = cues[i];
      if (cue.start - end >= minimum)
        lines.push(fmt.stamp(end, true) + " → " + fmt.stamp(cue.start, true) +
          "  ·  " + (cue.start - end) + " ms");
      end = Math.max(end, cue.end);
    }
    return ["Khoảng trống từ " + minimum + " ms  " + lines.length, ...lines].join("\n");
  }

  const segmenter = new Intl.Segmenter("vi", {granularity: "grapheme"});
  function length(s) {
    let n = 0;
    for (const _ of segmenter.segment(s)) n++;
    return n;
  }

  function readingSpeed(text, threshold) {
    const lines = [];
    const cues = fmt.readSubs(text);
    for (const [index, cue] of cues.entries()) {
      const chars = length(fmt.plainText(cue.text).replace(/\s+/gu, " ").trim());
      const cps = chars * 1000 / (cue.end - cue.start);
      if (cps > threshold)
        lines.push("Câu " + (index + 1) + " (" + fmt.stamp(cue.start, true) + ")  ·  " +
          cps.toFixed(2).replace(".", ",") + " ký tự/giây");
    }
    return ["Câu vượt " + threshold + " ký tự/giây  " + lines.length + " / " + cues.length, ...lines].join("\n");
  }

  function wrap(text, width) {
    function wrapLine(line) {
      // A cue tag such as <v Bảo Anh> is a single unit even with spaces.
      const words = line.match(/(?:<[^<>\n]+>|[^\s])+/gu) || [];
      const lines = [];
      let current = [], used = 0;
      for (const word of words) {
        const size = length(fmt.plainText(word));
        const speakerDash = current.length === 1 && /^[-–—]$/.test(current[0]);
        if (!speakerDash && used && size && used + 1 + size > width) {
          lines.push(current);
          current = [];
          used = 0;
        }
        used += (used ? 1 : 0) + size;
        current.push(word);
      }
      // Move one trailing word down when the last line would otherwise stand alone.
      const previous = lines.at(-1);
      if (current.length === 1 && previous?.length >= 3) {
        const word = previous.at(-1);
        const size = length(fmt.plainText(word));
        if (size && size + 1 + used <= width) current.unshift(previous.pop());
      }
      lines.push(current);
      return lines.map(words => words.join(" ")).join("\n");
    }
    const cues = fmt.readSubs(text);
    for (const c of cues) c.text = c.text.split("\n").map(wrapLine).join("\n");
    return fmt.writeSubs(cues);
  }

  function unique(text) {
    const seen = new Set();
    return fmt.writeSubs(fmt.readSubs(text).filter(c => {
      const key = c.start + ":" + c.end + ":" + c.text;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }));
  }

  function stripTags(text) {
    const cues = fmt.readSubs(text);
    for (const cue of cues) cue.text = fmt.plainText(cue.text).split("\n").filter(l => l.trim()).join("\n");
    return fmt.writeSubs(cues);
  }

  return {shift, scale, trimOverlaps, gaps, readingSpeed, wrap, unique, stripTags};
});
